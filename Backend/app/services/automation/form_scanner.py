"""
Form Scanner & Field Comparator Service
=======================================
Detects form fields from job application pages using Browserbase & Stagehand / Playwright.
Compares required form fields against candidate profile data and primary resume
to detect any missing applicant information.
"""

import os
import re
import logging
from typing import Dict, Any, List, Optional
from app.services.platform_detector import detect_job_platform

logger = logging.getLogger("applibot-backend.form-scanner")

# Standard ATS field definitions & mapping rules
STANDARD_FIELD_RULES = {
    "full_name": {
        "profile_key": "full_name",
        "labels": ["full name", "your name", "name", "candidate name"],
        "required_by_default": True
    },
    "first_name": {
        "profile_key": "full_name",
        "labels": ["first name", "given name"],
        "required_by_default": True
    },
    "last_name": {
        "profile_key": "full_name",
        "labels": ["last name", "family name", "surname"],
        "required_by_default": True
    },
    "email": {
        "profile_key": "email",
        "labels": ["email", "email address", "e-mail"],
        "required_by_default": True
    },
    "phone": {
        "profile_key": "phone",
        "labels": ["phone", "phone number", "mobile", "cell phone", "contact number"],
        "required_by_default": True
    },
    "resume": {
        "profile_key": "primary_resume_id",
        "labels": ["resume", "cv", "curriculum vitae", "attach resume"],
        "required_by_default": True
    },
    "linkedin_url": {
        "profile_key": "linkedin_url",
        "labels": ["linkedin", "linkedin profile", "linkedin url"],
        "required_by_default": False
    },
    "portfolio_url": {
        "profile_key": "website",
        "labels": ["website", "portfolio", "personal website", "github"],
        "required_by_default": False
    },
    "location": {
        "profile_key": "location",
        "labels": ["location", "city", "address", "residence"],
        "required_by_default": False
    }
}


def compare_fields_with_profile(
    required_fields: List[str],
    user_profile: Dict[str, Any],
    primary_resume: Optional[Dict[str, Any]] = None
) -> List[str]:
    """
    Compares required fields against candidate's profile data and primary resume.
    Returns list of field names that are MISSING or empty in candidate profile.
    """
    missing = []
    
    for field in required_fields:
        field_lower = field.lower().strip()
        
        # Check resume specifically
        if any(r in field_lower for r in ["resume", "cv"]):
            has_resume_file = bool(primary_resume and primary_resume.get("file_path"))
            has_profile_resume = bool(user_profile.get("primary_resume_id") or user_profile.get("resume_url"))
            if not has_resume_file and not has_profile_resume:
                missing.append("Resume / CV (Primary Resume)")
            continue

        # Check phone
        if any(p in field_lower for p in ["phone", "mobile", "contact"]):
            phone_val = str(user_profile.get("phone") or "").strip()
            if not phone_val:
                missing.append("Phone Number")
            continue

        # Check full name / first name / last name
        if any(n in field_lower for n in ["name", "first_name", "last_name", "full_name"]):
            name_val = str(user_profile.get("full_name") or "").strip()
            if not name_val:
                missing.append("Full Name")
            continue

        # Check email
        if "email" in field_lower:
            email_val = str(user_profile.get("email") or "").strip()
            if not email_val:
                missing.append("Email Address")
            continue

        # Check LinkedIn if required
        if "linkedin" in field_lower:
            linkedin_val = str(user_profile.get("linkedin_url") or "").strip()
            if not linkedin_val:
                missing.append("LinkedIn Profile URL")
            continue

        # Check portfolio / website if required
        if any(p in field_lower for p in ["portfolio", "website", "github"]):
            web_val = str(user_profile.get("website") or user_profile.get("github_url") or "").strip()
            if not web_val:
                missing.append("Portfolio / Website URL")
            continue

        # Check location if required
        if any(loc in field_lower for loc in ["location", "city", "address"]):
            loc_val = str(user_profile.get("location") or "").strip()
            if not loc_val:
                missing.append("Location")
            continue

    # Deduplicate while preserving order
    deduped_missing = []
    for m in missing:
        if m not in deduped_missing:
            deduped_missing.append(m)

    return deduped_missing


async def extract_field_metadata(el) -> Dict[str, Any]:
    """Extracts field attributes, label, and required status from a DOM element."""
    tag_name = await el.evaluate("el => el.tagName.toLowerCase()")
    name_attr = (await el.get_attribute("name")) or (await el.get_attribute("id")) or ""
    type_attr = (await el.get_attribute("type")) or ("select" if tag_name == "select" else "text")

    # Extract label
    label_text = ""
    el_id = await el.get_attribute("id")
    if el_id:
        try:
            lbl = await el.page.query_selector(f"label[for='{el_id}']")
            if lbl:
                label_text = ((await lbl.inner_text()) or "").strip()
        except Exception:
            pass

    if not label_text:
        aria_label = await el.get_attribute("aria-label")
        if aria_label:
            label_text = aria_label.strip()

    if not label_text:
        placeholder = await el.get_attribute("placeholder")
        if placeholder:
            label_text = placeholder.strip()

    if not label_text:
        label_text = name_attr.replace("_", " ").replace("-", " ").title() or "Additional Question"

    # Clean up trailing asterisks or punctuation from label
    clean_label = re.sub(r"[\*:\s]+$", "", label_text).strip()

    # Determine if field is required
    is_required = False
    if await el.get_attribute("required") is not None:
        is_required = True
    elif (await el.get_attribute("aria-required")) == "true":
        is_required = True
    elif "*" in label_text:
        is_required = True

    return {
        "name": name_attr or clean_label.lower().replace(" ", "_"),
        "label": clean_label,
        "type": type_attr,
        "required": is_required
    }


def is_native_job_board(url: str, platform: Optional[str] = None) -> bool:
    """
    Checks whether a job posting is hosted natively on an aggregator portal (Naukri, Indeed)
    that requires candidate personal credentials or blocks automated cloud/headless sessions.
    """
    url_lower = (url or "").lower()
    p_lower = (platform or "").lower()

    # External company ATS links take precedence
    external_ats = [
        "greenhouse.io", "jobs.lever.co", "lever.co", "workable.com",
        "ashbyhq.com", "smartrecruiters.com", "myworkdayjobs.com", "bamboohr.com"
    ]
    if any(ats in url_lower for ats in external_ats):
        return False

    # Native Naukri job postings
    if p_lower == "naukri" or "naukri.com" in url_lower:
        return True

    # Native Indeed job postings
    if p_lower == "indeed" or "indeed.com" in url_lower:
        return True

    return False


async def scan_job_application_form(
    job_url: str,
    platform: Optional[str] = None,
    connect_url: Optional[str] = None,
    page: Optional[Any] = None
) -> Dict[str, Any]:
    """
    Scans a job application URL to detect all required form fields.
    If page or connect_url is available, inspects live DOM for inputs, selects, and textareas.
    Excludes or flags native aggregator pages that require personal candidate logins.
    """
    detected_platform = platform or detect_job_platform(job_url)
    logger.info(f"Scanning job application form for platform '{detected_platform}' at {job_url}")

    # Check for native job board or login wall in URL immediately
    from app.services.automation.adapters.generic_adapter import is_login_wall
    if is_login_wall(job_url) or is_native_job_board(job_url, detected_platform):
        logger.info(f"[FormScanner] Native portal or login wall detected for {job_url} (platform={detected_platform})")
        return {
            "platform": detected_platform,
            "job_url": job_url,
            "detected_fields": [],
            "required_fields": [],
            "is_native_apply": True,
            "status": "needs_review",
            "reason": "May be requests are blocked or portal requires personal login — preferred to apply manually."
        }

    detected_fields = []
    required_fields = []

    # 1. Platform-specific known baseline requirements
    if detected_platform == "greenhouse":
        detected_fields = [
            {"name": "first_name", "label": "First Name", "type": "text", "required": True},
            {"name": "last_name", "label": "Last Name", "type": "text", "required": True},
            {"name": "email", "label": "Email", "type": "email", "required": True},
            {"name": "phone", "label": "Phone", "type": "tel", "required": True},
            {"name": "resume", "label": "Resume/CV", "type": "file", "required": True},
            {"name": "linkedin_url", "label": "LinkedIn Profile", "type": "url", "required": False},
            {"name": "website", "label": "Website", "type": "url", "required": False},
        ]
        required_fields = ["First Name", "Last Name", "Email", "Phone", "Resume / CV (Primary Resume)"]

    elif detected_platform == "indeed":
        detected_fields = [
            {"name": "full_name", "label": "Full Name", "type": "text", "required": True},
            {"name": "email", "label": "Email", "type": "email", "required": True},
            {"name": "phone", "label": "Phone Number", "type": "tel", "required": True},
            {"name": "resume", "label": "Resume", "type": "file", "required": True},
            {"name": "location", "label": "City, State", "type": "text", "required": False},
        ]
        required_fields = ["Full Name", "Email", "Phone Number", "Resume / CV (Primary Resume)"]

    elif detected_platform == "naukri":
        detected_fields = [
            {"name": "full_name", "label": "Full Name", "type": "text", "required": True},
            {"name": "email", "label": "Email ID", "type": "email", "required": True},
            {"name": "phone", "label": "Mobile Number", "type": "tel", "required": True},
            {"name": "resume", "label": "Upload Resume", "type": "file", "required": True},
            {"name": "experience", "label": "Total Experience", "type": "number", "required": False},
        ]
        required_fields = ["Full Name", "Email", "Phone Number", "Resume / CV (Primary Resume)"]

    elif detected_platform == "glassdoor":
        detected_fields = [
            {"name": "full_name", "label": "Full Name", "type": "text", "required": True},
            {"name": "email", "label": "Email Address", "type": "email", "required": True},
            {"name": "phone", "label": "Phone Number", "type": "tel", "required": True},
            {"name": "resume", "label": "Attach Resume", "type": "file", "required": True},
        ]
        required_fields = ["Full Name", "Email", "Phone Number", "Resume / CV (Primary Resume)"]

    else:
        # Generic ATS fallback
        detected_fields = [
            {"name": "full_name", "label": "Full Name", "type": "text", "required": True},
            {"name": "email", "label": "Email", "type": "email", "required": True},
            {"name": "phone", "label": "Phone", "type": "tel", "required": True},
            {"name": "resume", "label": "Resume", "type": "file", "required": True},
        ]
        required_fields = ["Full Name", "Email", "Phone Number", "Resume / CV (Primary Resume)"]

    # 2. Live DOM Scanning if an active page is provided
    if page:
        try:
            if is_login_wall(page.url) or is_native_job_board(page.url, detected_platform):
                return {
                    "platform": detected_platform,
                    "job_url": job_url,
                    "detected_fields": [],
                    "required_fields": [],
                    "is_native_apply": True,
                    "status": "needs_review",
                    "reason": "May be requests are blocked or portal requires personal login — preferred to apply manually."
                }

            elements = await page.query_selector_all("input:not([type='hidden']), select, textarea")
            for el in elements:
                try:
                    if not await el.is_visible():
                        continue
                    meta = await extract_field_metadata(el)
                    if meta["name"] and not any(f["name"] == meta["name"] for f in detected_fields):
                        detected_fields.append(meta)
                        if meta["required"] and meta["label"] not in required_fields:
                            required_fields.append(meta["label"])
                except Exception:
                    pass
        except Exception as e:
            logger.warning(f"Error during live page field scan: {e}")

    # 3. Live inspection via connect_url if provided and page was not passed
    elif connect_url:
        try:
            from playwright.async_api import async_playwright
            async with async_playwright() as p:
                logger.info(f"Connecting to Browserbase WebSocket for live inspection...")
                browser = await p.chromium.connect_over_cdp(connect_url)
                scan_page = await browser.new_page()
                await scan_page.goto(job_url, timeout=30000, wait_until="domcontentloaded")

                if is_login_wall(scan_page.url) or is_native_job_board(scan_page.url, detected_platform):
                    await browser.close()
                    return {
                        "platform": detected_platform,
                        "job_url": job_url,
                        "detected_fields": [],
                        "required_fields": [],
                        "is_native_apply": True,
                        "status": "needs_review",
                        "reason": "May be requests are blocked or portal requires personal login — preferred to apply manually."
                    }

                elements = await scan_page.query_selector_all("input:not([type='hidden']), select, textarea")
                for el in elements:
                    try:
                        if not await el.is_visible():
                            continue
                        meta = await extract_field_metadata(el)
                        if meta["name"] and not any(f["name"] == meta["name"] for f in detected_fields):
                            detected_fields.append(meta)
                            if meta["required"] and meta["label"] not in required_fields:
                                required_fields.append(meta["label"])
                    except Exception:
                        pass
                await browser.close()
        except Exception as e:
            logger.warning(f"Live Playwright/Browserbase inspection encountered warning (using schema baseline): {e}")

    return {
        "platform": detected_platform,
        "job_url": job_url,
        "detected_fields": detected_fields,
        "required_fields": required_fields,
        "is_native_apply": False,
        "status": "ready"
    }
