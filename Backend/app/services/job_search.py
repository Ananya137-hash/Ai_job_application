"""
Job Search Service
==================
Calls the RapidAPI jobs-search-api, normalizes results, computes
AI match scores, and persists them to the Supabase `jobs` table.

Cache logic:
- If user already has jobs fetched within the last 6 hours → return cached rows.
- If cache is expired (>6 h) or empty → call API, delete rows older than 24 h,
  insert new unique rows, then return all rows within the 24-h window.
"""

import os
import logging
import re
import json
import asyncio
from datetime import datetime, timezone, timedelta
from typing import Optional

import httpx
from supabase import Client

logger = logging.getLogger("applibot-jobs")

# ──────────────────────────────────────────────────────────────────────────────
# Constants
# ──────────────────────────────────────────────────────────────────────────────
CACHE_HOURS = 6
RETENTION_HOURS = 24
RAPIDAPI_HOST = "jobs-search-api.p.rapidapi.com"

from dotenv import load_dotenv
load_dotenv()

# Supported listing platforms for job discovery in AppliBot AI
LISTING_PLATFORMS = [
    "greenhouse",
    "indeed",
    "naukri",
    "glassdoor",
]

# RapidAPI aggregator site names (RapidAPI supports indeed, naukri, glassdoor)
RAPIDAPI_SITE_NAMES = [
    "indeed",
    "naukri",
    "glassdoor",
]

PLATFORM_SITE_NAMES = RAPIDAPI_SITE_NAMES

# Job-type keyword → API job_type value
JOB_TYPE_MAP = {
    "fulltime": "fulltime",
    "full-time": "fulltime",
    "full_time": "fulltime",
    "parttime": "parttime",
    "part-time": "parttime",
    "part_time": "parttime",
    "remote": "remote",
    "internship": "internship",
    "contract": "contract",
}


# ──────────────────────────────────────────────────────────────────────────────
# Helper: experience_years → year_experience label used by the API
# ──────────────────────────────────────────────────────────────────────────────
def _years_to_range(years: int) -> str:
    if years <= 1:
        return "0-1"
    if years <= 3:
        return "0-3"
    if years <= 5:
        return "2-5"
    if years <= 8:
        return "5-8"
    return "8+"


INDIAN_STATES = {
    "KA": "Karnataka", "MH": "Maharashtra", "TS": "Telangana", "TN": "Tamil Nadu",
    "DL": "Delhi NCR", "WB": "West Bengal", "UP": "Uttar Pradesh", "GJ": "Gujarat",
    "HR": "Haryana", "KL": "Kerala", "RJ": "Rajasthan", "MP": "Madhya Pradesh",
    "AP": "Andhra Pradesh", "PB": "Punjab", "OR": "Odisha", "BR": "Bihar", "GA": "Goa"
}

INDIAN_CITIES = [
    "Bengaluru", "Bangalore", "Hyderabad", "Pune", "Mumbai", "Chennai",
    "Delhi", "Gurugram", "Noida", "Kolkata", "Ahmedabad", "Jaipur",
    "Chandigarh", "Indore", "Kochi", "Coimbatore", "Thiruvananthapuram"
]


def _format_location(loc_str: str, desc: str = "", is_remote: bool = False) -> str:
    """Format location string to readable City, State or State, India."""
    if is_remote:
        return "Remote"

    clean = (loc_str or "").strip()
    desc_sample = (desc or "")[:1500].lower()

    # Try finding city in description
    city_found = None
    if desc_sample:
        for c in INDIAN_CITIES:
            if c.lower() in desc_sample:
                city_found = "Bengaluru" if c == "Bangalore" else c
                break

    if not clean:
        if city_found:
            return f"{city_found}, India"
        return "India"

    parts = [p.strip() for p in clean.split(",") if p.strip()]

    # If state abbreviation code like 'KA, IN' or 'TN, IN' or 'KA'
    if parts and parts[0].upper() in INDIAN_STATES:
        state_name = INDIAN_STATES[parts[0].upper()]
        if city_found:
            return f"{city_found}, {state_name}"
        return f"{state_name}, India"

    # Already has city name (e.g. 'Bengaluru, India' or 'Pune, Chennai, Bengaluru, India')
    return clean


# ──────────────────────────────────────────────────────────────────────────────
# Helper: normalise a single raw API job into our Supabase schema dict
# ──────────────────────────────────────────────────────────────────────────────
def _normalise_job(raw: dict, user_id: str, fetched_at: str) -> Optional[dict]:
    """Map jobs-search-api response fields to our jobs table columns."""
    job_url = (
        raw.get("job_url_direct")
        or raw.get("job_url")
        or raw.get("job_apply_link")
        or ""
    ).strip()
    title = (raw.get("title") or raw.get("job_title") or "").strip()

    if not job_url or not title:
        return None  # skip unusable records

    # Company name (Supabase column has NOT NULL constraint)
    company = (
        raw.get("company")
        or raw.get("employer_name")
        or raw.get("job_employer")
        or "Hiring Company"
    ).strip()

    # Platform detection
    site = (raw.get("site") or raw.get("job_publisher") or "").lower().strip()
    job_url_lower = job_url.lower()
    source_url_lower = (raw.get("company_url") or "").lower()

    if "greenhouse.io" in job_url_lower or "greenhouse.io" in source_url_lower or "greenhouse" in site:
        platform = "greenhouse"
    elif "glassdoor" in site or "glassdoor" in job_url_lower:
        platform = "glassdoor"
    elif "naukri" in site or "naukri" in job_url_lower:
        platform = "naukri"
    elif "indeed" in site or "indeed" in job_url_lower:
        platform = "indeed"
    elif site:
        platform = site
    else:
        platform = "indeed"

    # Logo
    company_logo = (
        raw.get("company_logo")
        or raw.get("employer_logo")
        or ""
    ).strip()

    # Tags / Skills
    raw_skills = raw.get("skills") or raw.get("job_required_skills") or []
    if isinstance(raw_skills, str):
        tags = [s.strip() for s in re.split(r"[;,]", raw_skills) if s.strip()]
    elif isinstance(raw_skills, list):
        tags = [str(s).strip() for s in raw_skills if str(s).strip()]
    else:
        tags = []

    if not tags:
        # Fallback: extract keywords from description
        desc = raw.get("description") or raw.get("job_description") or ""
        tags = re.findall(r"\b[A-Z][a-zA-Z0-9\+#\.]+\b", desc)[:8]

    # Salary formatting
    min_amount = raw.get("min_amount")
    max_amount = raw.get("max_amount")
    currency = raw.get("currency") or "INR"
    interval = raw.get("interval") or "yr"

    if min_amount and max_amount:
        try:
            min_val = int(float(min_amount))
            max_val = int(float(max_amount))
            # Format in LPA if INR and values are high (e.g. 500000 -> 5 LPA)
            if currency == "INR" and min_val >= 100000:
                salary_str = f"₹{min_val/100000:.1f} - ₹{max_val/100000:.1f} LPA"
            else:
                salary_str = f"{currency} {min_val:,} - {max_val:,} /{interval}"
        except Exception:
            salary_str = f"{currency} {min_amount} - {max_amount}"
    elif min_amount:
        try:
            min_val = int(float(min_amount))
            salary_str = f"{currency} {min_val:,}+"
        except Exception:
            salary_str = f"{currency} {min_amount}+"
    else:
        raw_sal = raw.get("salary") or raw.get("job_salary") or ""
        salary_str = raw_sal if raw_sal else "Best in Industry"

    # Employment type
    raw_jt = (
        raw.get("job_type")
        or raw.get("work_from_home_type")
        or ""
    ).lower()
    is_remote_flag = str(raw.get("is_remote", "")).lower() == "true"

    if is_remote_flag or "remote" in raw_jt or "home" in raw_jt:
        job_type_label = "Remote"
    elif "part" in raw_jt:
        job_type_label = "Part-time"
    elif "intern" in raw_jt:
        job_type_label = "Internship"
    elif "contract" in raw_jt:
        job_type_label = "Contract"
    else:
        job_type_label = "Full-time"

    # Experience level
    exp_range = (
        raw.get("experience_range")
        or raw.get("job_level")
        or ""
    ).strip()
    if not exp_range:
        exp_range = "0-1 yr"

    # Location formatting
    raw_loc = (raw.get("location") or raw.get("job_city") or "").strip()
    raw_desc = (raw.get("description") or raw.get("job_description") or "")
    location = _format_location(raw_loc, raw_desc, is_remote_flag)

    return {
        "user_id": user_id,
        "platform": platform,
        "title": title,
        "company": company,
        "company_logo": company_logo,
        "location": location,
        "salary": salary_str,
        "job_type": job_type_label,
        "experience_level": exp_range,
        "description": (raw.get("description") or raw.get("job_description") or "")[:1200],
        "tags": tags[:8],
        "match_score": 75,
        "job_url": job_url,
        "source_url": raw.get("company_url") or job_url,
        "applied_status": False,  # Boolean in Supabase
        "saved_status": False,    # Boolean in Supabase
        "fetched_at": fetched_at,
        "created_at": fetched_at,
    }


# ──────────────────────────────────────────────────────────────────────────────
# Helper: compute match score based on skills overlap
# ──────────────────────────────────────────────────────────────────────────────
def _compute_match_score(raw_job: dict, user_skills: list) -> int:
    """
    Keyword-overlap based match score (60-99).
    Uses job title, description, and skills against user skill list.
    """
    if not user_skills:
        return 75

    raw_skills = raw_job.get("skills") or ""
    if isinstance(raw_skills, list):
        raw_skills = " ".join(raw_skills)

    job_text = " ".join([
        raw_job.get("title", ""),
        raw_job.get("job_title", ""),
        raw_job.get("description", ""),
        raw_job.get("job_description", ""),
        str(raw_skills),
    ]).lower()

    matched = sum(1 for skill in user_skills if skill.lower() in job_text)
    ratio = matched / max(len(user_skills), 1)
    score = int(60 + ratio * 39)
    return min(max(score, 60), 99)


# ──────────────────────────────────────────────────────────────────────────────
# Core: build API payload from user profile
# ──────────────────────────────────────────────────────────────────────────────
def _build_search_payload(profile: dict) -> dict:
    """Build the POST body for jobs-search-api.p.rapidapi.com/getjobs."""
    # 1. Parse target role from job_categories or preferred_roles
    roles = profile.get("job_categories") or profile.get("preferred_roles") or []
    if isinstance(roles, str):
        try:
            roles = json.loads(roles)
        except Exception:
            roles = [r.strip() for r in roles.replace("[", "").replace("]", "").replace('"', '').split(",") if r.strip()]

    role_str = roles[0] if (isinstance(roles, list) and len(roles) > 0) else ""

    skills = profile.get("skills") or []
    if isinstance(skills, str):
        try:
            skills = json.loads(skills)
        except Exception:
            skills = [s.strip() for s in skills.split(",") if s.strip()]

    # Pick search term: Target role is best; fallback to top skill or 'Developer'
    if role_str:
        search_term = role_str
    elif skills:
        search_term = skills[0]
    else:
        search_term = "Developer"

    # Experience years
    try:
        exp_years = int(profile.get("experience_years") or 0)
    except Exception:
        exp_years = 0
    year_range = _years_to_range(exp_years)

    # Location resolution: prefer preferred_location, then profile.location
    preferred_loc = (profile.get("preferred_location") or "").strip()
    profile_loc = (profile.get("location") or "").strip()

    all_india_keywords = {
        "all india", "india", "pan india", "any", "any city",
        "anywhere", "all", "whole india", "across india"
    }

    # If preferred_location is All India/India/Pan India/Any or left blank, search nationwide across all India
    if not preferred_loc or preferred_loc.lower() in all_india_keywords:
        location = "India"
        is_india = True
    else:
        raw_location = preferred_loc
        if "," in raw_location and "remote" not in raw_location.lower():
            location = raw_location.split(",")[0].strip()
        else:
            location = raw_location

        # Determine if likely India-based
        india_keywords = {"india", "bangalore", "bengaluru", "mumbai", "delhi",
                          "hyderabad", "chennai", "pune", "kolkata", "gurugram", "noida"}
        is_india = any(kw in raw_location.lower() for kw in india_keywords)

    # Job type
    raw_jt = (profile.get("job_type_preference") or "fulltime").lower()
    api_job_type = JOB_TYPE_MAP.get(raw_jt, "fulltime")
    is_remote = api_job_type == "remote"

    payload = {
        "search_term": search_term,
        "location": location,
        "results_wanted": 15,
        "hours_old": 168,  # last 7 days for rich results
        "site_name": PLATFORM_SITE_NAMES,
        "is_remote": is_remote,
        "distance": 50,
        "linkedin_fetch_description": False,
    }

    if is_india:
        payload["country_indeed"] = "India"

    logger.info("Built job search payload: term='%s', location='%s', site_name=%s",
                search_term, location, PLATFORM_SITE_NAMES)
    return payload


# ──────────────────────────────────────────────────────────────────────────────
# Helper: fetch direct Greenhouse jobs from tech company boards
# ──────────────────────────────────────────────────────────────────────────────
GREENHOUSE_COMPANIES = [
    ("gitlab", "GitLab"),
    ("canonical", "Canonical"),
    ("elastic", "Elastic"),
    ("docker", "Docker"),
    ("stripe", "Stripe"),
]


async def _fetch_greenhouse_jobs(
    search_term: str,
    location: str,
    user_id: str,
    fetched_at: str,
    user_skills: list,
    max_results: int = 10,
) -> list:
    """Fetch matching jobs directly from Greenhouse public boards API."""
    keywords = [k.lower().strip() for k in re.split(r"[\s,]+", search_term or "") if len(k) > 2]
    skills_lower = [str(s).lower() for s in user_skills if s]
    target_terms = set(keywords + skills_lower[:5])

    gh_jobs = []
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            tasks = [
                client.get(f"https://boards-api.greenhouse.io/v1/boards/{slug}/jobs")
                for slug, _ in GREENHOUSE_COMPANIES
            ]
            responses = await asyncio.gather(*tasks, return_exceptions=True)

            for (slug, default_company), resp in zip(GREENHOUSE_COMPANIES, responses):
                if isinstance(resp, Exception) or resp.status_code != 200:
                    continue
                try:
                    data = resp.json()
                except Exception:
                    continue
                raw_list = data.get("jobs") or []
                for item in raw_list:
                    title = (item.get("title") or "").strip()
                    loc_info = item.get("location") or {}
                    loc_name = (loc_info.get("name") if isinstance(loc_info, dict) else str(loc_info)) or "Remote"
                    url = (item.get("absolute_url") or "").strip()
                    if not title or not url:
                        continue

                    title_lower = title.lower()
                    loc_lower = loc_name.lower()
                    matches_term = any(t in title_lower for t in target_terms) or not target_terms
                    is_loc_match = ("remote" in loc_lower or "india" in loc_lower or "any" in loc_lower or location.lower() in loc_lower)

                    if matches_term and is_loc_match:
                        company_name = item.get("company_name") or default_company
                        match_score = _compute_match_score({"title": title, "description": ""}, user_skills)
                        gh_jobs.append({
                            "user_id": user_id,
                            "platform": "greenhouse",
                            "title": title,
                            "company": company_name,
                            "company_logo": "/greenhouse.svg",
                            "location": loc_name,
                            "salary": "Best in Industry",
                            "job_type": "Full-time" if "intern" not in title_lower else "Internship",
                            "experience_level": "0-1 yr",
                            "description": f"{title} at {company_name}. Direct Greenhouse tech opening.",
                            "tags": [t for t in target_terms if t in title_lower][:5] or ["Tech", "Engineering"],
                            "match_score": match_score,
                            "job_url": url,
                            "source_url": url,
                            "applied_status": False,
                            "saved_status": False,
                            "fetched_at": fetched_at,
                            "created_at": fetched_at,
                        })
                        if len(gh_jobs) >= max_results:
                            break
                if len(gh_jobs) >= max_results:
                    break
    except Exception as e:
        logger.warning("Greenhouse boards fetch encountered error: %s", e)

    return gh_jobs


# ──────────────────────────────────────────────────────────────────────────────
# Main public function
# ──────────────────────────────────────────────────────────────────────────────
async def fetch_and_cache_jobs(
    supabase_client: Client,
    user_id: str,
    profile: dict,
    force_refresh: bool = False,
) -> dict:
    """
    Fetch jobs for a user, applying 6-hour cache / 24-hour retention logic.
    """
    now = datetime.now(timezone.utc)
    cache_cutoff = now - timedelta(hours=CACHE_HOURS)
    retention_cutoff = now - timedelta(hours=RETENTION_HOURS)

    # ── 1. Check cache ────────────────────────────────────────────────────────
    if not force_refresh:
        try:
            cached = (
                supabase_client.table("jobs")
                .select("*")
                .eq("user_id", user_id)
                .order("fetched_at", desc=True)
                .execute()
            )
            rows = cached.data or []
            if rows:
                latest_fetch_str = rows[0].get("fetched_at", "")
                if latest_fetch_str:
                    latest_fetch = datetime.fromisoformat(
                        latest_fetch_str.replace("Z", "+00:00")
                    )
                    if latest_fetch > cache_cutoff:
                        # Cache is fresh — filter out rows older than 24 h
                        valid = [
                            r for r in rows
                            if r.get("fetched_at") and
                            datetime.fromisoformat(
                                r["fetched_at"].replace("Z", "+00:00")
                            ) > retention_cutoff
                        ]
                        if valid:
                            logger.info("Returning %d cached jobs for user %s", len(valid), user_id)
                            return {
                                "jobs": valid,
                                "from_cache": True,
                                "last_fetched_at": latest_fetch_str,
                                "error": None,
                            }
        except Exception as e:
            logger.warning("Cache check failed, proceeding to API: %s", e)

    # ── 2. Validate API key ───────────────────────────────────────────────────
    api_key = os.getenv("RAPIDAPI_JOB_SEARCH_KEY", "").strip()
    if not api_key:
        return {
            "jobs": [],
            "from_cache": False,
            "last_fetched_at": now.isoformat(),
            "error": "RAPIDAPI_JOB_SEARCH_KEY is not set in Backend/.env",
        }

    payload = _build_search_payload(profile)
    user_skills = profile.get("skills") or []
    if isinstance(user_skills, str):
        try:
            user_skills = json.loads(user_skills)
        except Exception:
            user_skills = [s.strip() for s in user_skills.split(",") if s.strip()]

    # ── 3. Call RapidAPI ──────────────────────────────────────────────────────
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                f"https://{RAPIDAPI_HOST}/getjobs",
                json=payload,
                headers={
                    "x-rapidapi-host": RAPIDAPI_HOST,
                    "x-rapidapi-key": api_key,
                    "Content-Type": "application/json",
                },
            )
            resp.raise_for_status()
            api_data = resp.json()
    except httpx.HTTPStatusError as e:
        logger.error("RapidAPI HTTP error: %s — %s", e.response.status_code, e.response.text)
        friendly_error = (
            "Service is temporarily busy. Please retry after some time."
            if e.response.status_code == 429
            else "Job search service is temporarily unavailable. Please retry after some time."
        )
        return {
            "jobs": [],
            "from_cache": False,
            "last_fetched_at": now.isoformat(),
            "error": friendly_error,
        }
    except Exception as e:
        logger.error("RapidAPI call failed: %s", e)
        return {
            "jobs": [],
            "from_cache": False,
            "last_fetched_at": now.isoformat(),
            "error": "Job search service is temporarily unavailable. Please retry after some time.",
        }

    # ── 4. Normalise results ──────────────────────────────────────────────────
    fetched_at = now.isoformat()
    raw_jobs = []

    if isinstance(api_data, dict):
        raw_jobs = api_data.get("jobs") or api_data.get("data") or []
    elif isinstance(api_data, list):
        raw_jobs = api_data

    logger.info("API returned %d raw jobs for user %s", len(raw_jobs), user_id)

    normalised = []
    seen_urls = set()
    for raw in raw_jobs:
        job = _normalise_job(raw, user_id, fetched_at)
        if job and job["job_url"] not in seen_urls:
            seen_urls.add(job["job_url"])
            job["match_score"] = _compute_match_score(raw, user_skills)
            normalised.append(job)

    # ── Also fetch Greenhouse jobs directly from company boards ──────────────
    try:
        gh_jobs = await _fetch_greenhouse_jobs(
            search_term=payload.get("search_term", ""),
            location=payload.get("location", "India"),
            user_id=user_id,
            fetched_at=fetched_at,
            user_skills=user_skills,
        )
        for gh in gh_jobs:
            if gh["job_url"] not in seen_urls:
                seen_urls.add(gh["job_url"])
                normalised.append(gh)
        logger.info("Added %d Greenhouse jobs for user %s", len(gh_jobs), user_id)
    except Exception as gh_err:
        logger.warning("Could not include Greenhouse board jobs: %s", gh_err)

    if not normalised:
        logger.warning("No normalisable jobs returned from API")
        return {
            "jobs": [],
            "from_cache": False,
            "last_fetched_at": fetched_at,
            "error": "API returned 0 usable job listings. Check RapidAPI quota or search term.",
        }

    # ── 5. Delete stale rows (>24 h) for this user ───────────────────────────
    try:
        supabase_client.table("jobs").delete().eq("user_id", user_id).lt(
            "fetched_at", retention_cutoff.isoformat()
        ).execute()
    except Exception as e:
        logger.warning("Could not purge stale jobs: %s", e)

    # ── 6. Persist unique jobs & refresh fetched_at for existing rows in Supabase ─
    try:
        existing_res = (
            supabase_client.table("jobs")
            .select("id, job_url")
            .eq("user_id", user_id)
            .execute()
        )
        existing_map = {
            r["job_url"]: r["id"] for r in (existing_res.data or []) if r.get("job_url")
        }

        new_jobs = [j for j in normalised if j["job_url"] not in existing_map]
        existing_jobs = [j for j in normalised if j["job_url"] in existing_map]

        if new_jobs:
            supabase_client.table("jobs").insert(new_jobs).execute()
            logger.info("Inserted %d new jobs for user %s", len(new_jobs), user_id)

        # Refresh fetched_at and match_score for already existing jobs so they don't remain stale
        for existing in existing_jobs:
            job_id = existing_map.get(existing["job_url"])
            if job_id:
                try:
                    supabase_client.table("jobs").update({
                        "fetched_at": fetched_at,
                        "match_score": existing.get("match_score", 75),
                    }).eq("id", job_id).execute()
                except Exception as update_err:
                    logger.debug("Could not refresh fetched_at for job %s: %s", job_id, update_err)
    except Exception as e:
        logger.error("Failed to persist jobs to Supabase: %s", e)

    # ── 7. Return all valid rows within 24-h window ───────────────────────────
    try:
        all_valid = (
            supabase_client.table("jobs")
            .select("*")
            .eq("user_id", user_id)
            .gte("fetched_at", retention_cutoff.isoformat())
            .order("match_score", desc=True)
            .execute()
        )
        final_jobs = all_valid.data or normalised
    except Exception:
        final_jobs = normalised

    return {
        "jobs": final_jobs,
        "from_cache": False,
        "last_fetched_at": fetched_at,
        "error": None,
    }
