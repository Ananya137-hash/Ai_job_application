"""
Jobs Router
===========
Provides:
  POST /api/jobs/search   — fetch / refresh jobs for the logged-in user
  GET  /api/jobs          — return cached jobs (no API call)
  PATCH /api/jobs/{id}/save   — toggle saved_status
  PATCH /api/jobs/{id}/apply  — mark as applied
"""

import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Header, Depends
from pydantic import BaseModel

from app.database import supabase
from app.services.job_search import fetch_and_cache_jobs

logger = logging.getLogger("applibot-jobs-router")
router = APIRouter(prefix="/api/jobs", tags=["Jobs"])


# ──────────────────────────────────────────────────────────────────────────────
# Auth helper — verify JWT and return user_id
# ──────────────────────────────────────────────────────────────────────────────
def _get_user_id(authorization: str = Header(None)) -> str:
    """Extract and verify the Bearer JWT. Returns user_id string."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    token = authorization.split(" ", 1)[1]
    try:
        resp = supabase.auth.get_user(token)
        user = resp.user
        if not user:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        return str(user.id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Auth verification failed: {e}")


# ──────────────────────────────────────────────────────────────────────────────
# Request/Response Models
# ──────────────────────────────────────────────────────────────────────────────
class JobSearchRequest(BaseModel):
    force_refresh: bool = False


class SaveJobRequest(BaseModel):
    saved_status: bool


class ApplyJobRequest(BaseModel):
    applied: bool = True


# ──────────────────────────────────────────────────────────────────────────────
# Endpoints
# ──────────────────────────────────────────────────────────────────────────────

@router.post("/search")
async def search_jobs(
    body: JobSearchRequest,
    user_id: str = Depends(_get_user_id),
):
    """
    Fetch jobs for the user using their Supabase profile as the search criteria.
    Respects 6-hour cache / 24-hour retention policy.
    """
    # Fetch user profile from Supabase
    try:
        profile_resp = (
            supabase.table("profiles")
            .select("*")
            .eq("id", user_id)
            .execute()
        )
        profile = profile_resp.data[0] if (profile_resp.data and len(profile_resp.data) > 0) else {}
    except Exception as e:
        logger.error("Failed to fetch profile for user %s: %s", user_id, e)
        profile = {}

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="User profile not found. Please complete your profile first.",
        )

    result = await fetch_and_cache_jobs(
        supabase_client=supabase,
        user_id=user_id,
        profile=profile,
        force_refresh=body.force_refresh,
    )

    if result.get("error") and not result.get("jobs"):
        err_msg = str(result.get("error") or "Job search service is temporarily busy. Please retry after some time.")
        status_code = 429 if "busy" in err_msg.lower() else 502
        raise HTTPException(status_code=status_code, detail=err_msg)

    return {
        "status": "success",
        "data": {
            "jobs": result["jobs"],
            "from_cache": result["from_cache"],
            "last_fetched_at": result["last_fetched_at"],
            "total": len(result["jobs"]),
        },
        "warning": result.get("error"),  # partial success — API worked but also errored
    }


@router.get("")
async def get_cached_jobs(
    user_id: str = Depends(_get_user_id),
):
    """
    Return jobs for the user directly from Supabase (no API call).
    Used for lightweight page-load reads.
    """
    try:
        resp = (
            supabase.table("jobs")
            .select("*")
            .eq("user_id", user_id)
            .order("match_score", desc=True)
            .execute()
        )
        jobs = resp.data or []
        return {"status": "success", "data": {"jobs": jobs, "total": len(jobs)}}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{job_id}/save")
async def save_job(
    job_id: str,
    body: SaveJobRequest,
    user_id: str = Depends(_get_user_id),
):
    """Toggle saved_status for a job."""
    try:
        resp = (
            supabase.table("jobs")
            .update({"saved_status": body.saved_status})
            .eq("id", job_id)
            .eq("user_id", user_id)
            .execute()
        )
        return {"status": "success", "data": resp.data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{job_id}/apply")
async def apply_job(
    job_id: str,
    body: ApplyJobRequest,
    user_id: str = Depends(_get_user_id),
):
    """
    Mark a job as applied and insert a record into the applications table.
    Called when the user confirms they applied after clicking Apply Now.
    """
    new_status = bool(body.applied)
    try:
        # 1. Update jobs table (applied_status is boolean in Supabase)
        supabase.table("jobs").update({"applied_status": new_status}).eq(
            "id", job_id
        ).eq("user_id", user_id).execute()

        # 2. Upsert into applications table
        if body.applied:
            from datetime import datetime, timezone
            supabase.table("applications").insert(
                {
                    "user_id": user_id,
                    "job_id": job_id,
                    "status": "applied",
                    "applied_at": datetime.now(timezone.utc).isoformat(),
                    "apply_method": "manual",
                }
            ).execute()

        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
