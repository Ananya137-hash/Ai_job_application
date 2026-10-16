"""
Applications Router
===================
Provides endpoints for Job Application Automation, Dual Apply tracking,
FastAPI BackgroundTasks queue dispatch, rate limiting (3 jobs/hour for AI agent),
and missing profile information resolution.
"""

import os
import json
import uuid
import logging
from datetime import datetime, timedelta, timezone
from typing import Optional, List, Dict, Any

from fastapi import APIRouter, HTTPException, Depends, Header, BackgroundTasks
from pydantic import BaseModel

from app.database import supabase
from app.services.platform_detector import detect_job_platform
from app.services.auto_apply_service import (
    _safe_update_application,
    run_auto_apply_workflow
)
from app.services.automation.form_scanner import (
    scan_job_application_form,
    compare_fields_with_profile
)

logger = logging.getLogger("applibot-backend.applications-router")
router = APIRouter(prefix="/api/applications", tags=["Applications"])

HOURLY_AUTO_APPLY_LIMIT = 3


# ──────────────────────────────────────────────────────────────────────────────
# Auth dependency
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
# Request Models
# ──────────────────────────────────────────────────────────────────────────────
class QueueApplicationRequest(BaseModel):
    job_id: str
    apply_method: Optional[str] = "auto"  # 'auto' or 'manual'


class ManualApplyRequest(BaseModel):
    job_id: str


class UpdateStatusRequest(BaseModel):
    status: str
    notes: Optional[str] = None


class CompleteMissingInfoRequest(BaseModel):
    fields_data: Dict[str, Any]


# ──────────────────────────────────────────────────────────────────────────────
# Rate Limiting Helper (3 AI Auto-Applications per Hour)
# ──────────────────────────────────────────────────────────────────────────────
def check_hourly_rate_limit(user_id: str) -> Dict[str, Any]:
    """
    Checks if candidate has exceeded the 3 AI auto-applications per hour limit.
    Calculates remaining quota and reset minutes based on a sliding 1-hour window.
    """
    now_utc = datetime.now(timezone.utc)
    one_hour_ago = (now_utc - timedelta(hours=1)).isoformat()
    try:
        res = (
            supabase.table("applications")
            .select("id, created_at")
            .eq("user_id", user_id)
            .eq("apply_method", "auto")
            .gte("created_at", one_hour_ago)
            .order("created_at", desc=False)
            .execute()
        )
        apps = res.data or []
        count = len(apps)
        remaining = max(0, HOURLY_AUTO_APPLY_LIMIT - count)

        reset_minutes = 0
        if count >= HOURLY_AUTO_APPLY_LIMIT and apps:
            oldest_dt_str = apps[0].get("created_at")
            if oldest_dt_str:
                try:
                    oldest_dt = datetime.fromisoformat(oldest_dt_str.replace("Z", "+00:00"))
                    reset_time = oldest_dt + timedelta(hours=1)
                    diff = (reset_time - now_utc).total_seconds()
                    reset_minutes = max(1, int(diff / 60))
                except Exception:
                    reset_minutes = 60

        return {
            "allowed": count < HOURLY_AUTO_APPLY_LIMIT,
            "limit": HOURLY_AUTO_APPLY_LIMIT,
            "used": count,
            "remaining": remaining,
            "reset_minutes": reset_minutes
        }
    except Exception as e:
        logger.warning(f"Error checking rate limit for {user_id}: {e}")
        return {
            "allowed": True,
            "limit": HOURLY_AUTO_APPLY_LIMIT,
            "used": 0,
            "remaining": HOURLY_AUTO_APPLY_LIMIT,
            "reset_minutes": 0
        }


# ──────────────────────────────────────────────────────────────────────────────
# Endpoints
# ──────────────────────────────────────────────────────────────────────────────

@router.get("/rate-limit")
async def get_rate_limit(user_id: str = Depends(_get_user_id)):
    """
    Get current AI auto-apply rate limit quota for the logged-in candidate.
    """
    info = check_hourly_rate_limit(user_id)
    return {
        "status": "success",
        "data": info
    }


@router.post("/queue")
async def queue_application(
    payload: QueueApplicationRequest,
    background_tasks: BackgroundTasks,
    user_id: str = Depends(_get_user_id)
):
    """
    Enqueues a job application for automated execution via AI Agent.
    - Enforces hourly rate limit of 3 AI applications per hour.
    - Launches background execution using FastAPI BackgroundTasks.
    - Concurrency control ensures 1 browser task active at a time per candidate.
    """
    # 1. Enforce Rate Limit for AI auto-apply
    if payload.apply_method == "auto":
        rate_info = check_hourly_rate_limit(user_id)
        if not rate_info["allowed"]:
            reset_mins = rate_info.get("reset_minutes", 60)
            raise HTTPException(
                status_code=429,
                detail=(
                    f"Rate limit reached: You can apply to a maximum of {HOURLY_AUTO_APPLY_LIMIT} jobs per hour "
                    f"using AI Agent to avoid platform flagging. Try again in {reset_mins} minutes or apply manually."
                )
            )

    # 2. Fetch Job Details
    try:
        job_res = supabase.table("jobs").select("*").eq("id", payload.job_id).maybe_single().execute()
        if not job_res.data:
            raise HTTPException(status_code=404, detail="Job not found.")
        job = job_res.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error fetching job: {e}")

    job_url = job.get("job_url") or job.get("source_url") or ""
    platform = detect_job_platform(job_url, job.get("platform") or job.get("source_platform"))
    now_iso = datetime.now(timezone.utc).isoformat()

    # 3. Check for missing required profile info before launching background execution
    application_id = str(uuid.uuid4())

    if payload.apply_method == "auto":
        user_profile = {}
        try:
            prof_res = supabase.table("profiles").select("*").eq("id", user_id).maybe_single().execute()
            if prof_res.data:
                user_profile = prof_res.data
        except Exception as e:
            logger.warning(f"Error fetching profile for validation: {e}")

        primary_resume = None
        try:
            res_res = (
                supabase.table("resumes")
                .select("*")
                .eq("user_id", user_id)
                .eq("is_primary", True)
                .maybe_single()
                .execute()
            )
            if res_res.data:
                primary_resume = res_res.data
            else:
                any_res = (
                    supabase.table("resumes")
                    .select("*")
                    .eq("user_id", user_id)
                    .order("created_at", desc=True)
                    .limit(1)
                    .execute()
                )
                if any_res.data and len(any_res.data) > 0:
                    primary_resume = any_res.data[0]
        except Exception as e:
            logger.warning(f"Error fetching resume for validation: {e}")

        # Inspect required fields for this platform / job URL
        scan_res = await scan_job_application_form(job_url=job_url, platform=platform)

        # Check if portal requires personal login wall
        if scan_res.get("status") == "needs_review" or scan_res.get("is_native_apply"):
            reason = scan_res.get("reason") or "May be requests are blocked or portal requires personal login — preferred to apply manually."
            logger.info(f"[Applications] Job requires manual review / login for user {user_id}: {reason}")
            insert_payload = {
                "id": application_id,
                "user_id": user_id,
                "job_id": payload.job_id,
                "status": "needs_review",
                "apply_method": payload.apply_method,
                "created_at": now_iso,
                "updated_at": now_iso,
                "platform": platform,
                "error_message": reason,
                "notes": json.dumps({
                    "platform": platform,
                    "status": "needs_review",
                    "error_message": reason,
                    "reason": reason
                })
            }
            try:
                supabase.table("applications").insert(insert_payload).execute()
            except Exception as e:
                logger.warning(f"Extended needs_review insert fallback: {e}")
                base_insert = {
                    "id": application_id,
                    "user_id": user_id,
                    "job_id": payload.job_id,
                    "status": "needs_review",
                    "apply_method": payload.apply_method,
                    "created_at": now_iso,
                    "updated_at": now_iso,
                    "notes": insert_payload.get("notes") or ""
                }
                supabase.table("applications").insert(base_insert).execute()

            rate_info = check_hourly_rate_limit(user_id)
            return {
                "status": "needs_review",
                "message": reason,
                "data": {
                    "application_id": application_id,
                    "status": "needs_review",
                    "reason": reason,
                    "platform": platform,
                    "rate_limit": rate_info
                }
            }

        required_fields = scan_res.get("required_fields", [])
        missing_fields = compare_fields_with_profile(
            required_fields=required_fields,
            user_profile=user_profile,
            primary_resume=primary_resume
        )

        if missing_fields:
            logger.info(
                f"[Applications] Required info missing for user {user_id} on job {payload.job_id}: {missing_fields}"
            )
            insert_payload = {
                "id": application_id,
                "user_id": user_id,
                "job_id": payload.job_id,
                "status": "missing_info",
                "apply_method": payload.apply_method,
                "created_at": now_iso,
                "updated_at": now_iso,
                "platform": platform,
                "missing_fields": missing_fields,
                "notes": json.dumps({
                    "platform": platform,
                    "status": "missing_info",
                    "missing_fields": missing_fields,
                    "field_mapping": {
                        "detected": scan_res.get("detected_fields", []),
                        "required": required_fields
                    }
                })
            }
            try:
                supabase.table("applications").insert(insert_payload).execute()
            except Exception as e:
                logger.warning(f"Extended missing_info insert fallback: {e}")
                base_insert = {
                    "id": application_id,
                    "user_id": user_id,
                    "job_id": payload.job_id,
                    "status": "missing_info",
                    "apply_method": payload.apply_method,
                    "created_at": now_iso,
                    "updated_at": now_iso,
                    "notes": insert_payload.get("notes") or ""
                }
                try:
                    supabase.table("applications").insert(base_insert).execute()
                except Exception as base_err:
                    logger.error(f"Failed to insert missing_info application: {base_err}")
                    raise HTTPException(status_code=500, detail=f"Database error queueing application: {base_err}")

            rate_info = check_hourly_rate_limit(user_id)
            return {
                "status": "missing_info",
                "message": f"Missing required applicant information: {', '.join(missing_fields)}",
                "data": {
                    "application_id": application_id,
                    "status": "missing_info",
                    "missing_fields": missing_fields,
                    "platform": platform,
                    "rate_limit": rate_info
                }
            }

    # 4. Insert record into applications table (ready to run)
    insert_payload = {
        "id": application_id,
        "user_id": user_id,
        "job_id": payload.job_id,
        "status": "in_queue",
        "apply_method": payload.apply_method,
        "created_at": now_iso,
        "updated_at": now_iso
    }

    try:
        extended_payload = dict(insert_payload)
        extended_payload["platform"] = platform
        extended_payload["notes"] = json.dumps({"platform": platform, "status": "in_queue"})
        supabase.table("applications").insert(extended_payload).execute()
    except Exception as e:
        logger.warning(f"Extended application insert failed, falling back to base columns: {e}")
        insert_payload["notes"] = json.dumps({"platform": platform, "status": "in_queue"})
        try:
            supabase.table("applications").insert(insert_payload).execute()
        except Exception as base_err:
            logger.error(f"Failed to insert in_queue application: {base_err}")
            raise HTTPException(status_code=500, detail=f"Database error queueing application: {base_err}")

    # 5. Schedule Long-Running Background Execution using FastAPI BackgroundTasks
    if payload.apply_method == "auto":
        background_tasks.add_task(
            run_auto_apply_workflow,
            application_id=application_id,
            user_id=user_id,
            job_id=payload.job_id,
            job_url=job_url,
            platform_hint=platform,
            is_resume=False
        )
        logger.info(f"[Applications] Added auto-apply background task for application {application_id}")

    updated_rate = check_hourly_rate_limit(user_id)

    return {
        "status": "success",
        "message": "Application added to queue successfully.",
        "data": {
            "application_id": application_id,
            "status": "in_queue",
            "platform": platform,
            "rate_limit": updated_rate
        }
    }


@router.post("/manual")
async def record_manual_application(
    payload: ManualApplyRequest,
    user_id: str = Depends(_get_user_id)
):
    """
    Records a manual job application when user opens the external job URL in a new tab.
    """
    now_iso = datetime.now(timezone.utc).isoformat()
    application_id = str(uuid.uuid4())

    insert_payload = {
        "id": application_id,
        "user_id": user_id,
        "job_id": payload.job_id,
        "status": "applied",
        "apply_method": "manual",
        "applied_at": now_iso,
        "created_at": now_iso,
        "updated_at": now_iso,
        "notes": json.dumps({"method": "manual", "applied_at": now_iso})
    }

    try:
        supabase.table("applications").insert(insert_payload).execute()
        # Mark job as applied in jobs table
        supabase.table("jobs").update({"applied_status": True}).eq("id", payload.job_id).execute()
    except Exception as e:
        logger.error(f"Error saving manual application: {e}")
        raise HTTPException(status_code=500, detail=str(e))

    return {
        "status": "success",
        "message": "Manual application recorded.",
        "data": {"application_id": application_id}
    }


@router.get("")
async def list_user_applications(user_id: str = Depends(_get_user_id)):
    """
    List all applications for candidate with joined job information and status.
    """
    try:
        # Fetch applications
        apps_res = (
            supabase.table("applications")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        apps = apps_res.data or []

        # Join jobs
        job_ids = list(set([a["job_id"] for a in apps if a.get("job_id")]))
        jobs_map = {}
        if job_ids:
            jobs_res = supabase.table("jobs").select("*").in_("id", job_ids).execute()
            if jobs_res.data:
                jobs_map = {j["id"]: j for j in jobs_res.data}

        # Enhance application items
        enhanced_apps = []
        for app in apps:
            item = dict(app)
            item["job"] = jobs_map.get(app.get("job_id"), {})

            # Extract notes metadata if present
            notes_str = app.get("notes") or ""
            if notes_str.startswith("{"):
                try:
                    meta = json.loads(notes_str)
                    if not item.get("browserbase_session_id"):
                        item["browserbase_session_id"] = meta.get("session_id")
                    if not item.get("missing_fields"):
                        item["missing_fields"] = meta.get("missing_fields", [])
                    if not item.get("platform"):
                        item["platform"] = meta.get("platform")
                    if not item.get("error_message"):
                        item["error_message"] = meta.get("error_message")
                except Exception:
                    pass

            enhanced_apps.append(item)

        return {
            "status": "success",
            "data": enhanced_apps
        }
    except Exception as e:
        logger.error(f"Error listing applications: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/missing-info")
async def get_missing_info_applications(user_id: str = Depends(_get_user_id)):
    """
    Returns any active applications blocked due to missing profile information.
    """
    try:
        res = (
            supabase.table("applications")
            .select("*")
            .eq("user_id", user_id)
            .eq("status", "missing_info")
            .execute()
        )
        apps = res.data or []

        parsed_apps = []
        for a in apps:
            item = dict(a)
            notes_str = a.get("notes") or ""
            if notes_str.startswith("{"):
                try:
                    meta = json.loads(notes_str)
                    if not item.get("missing_fields"):
                        item["missing_fields"] = meta.get("missing_fields", [])
                    if not item.get("session_id"):
                        item["session_id"] = meta.get("session_id")
                except Exception:
                    pass
            parsed_apps.append(item)

        return {
            "status": "success",
            "data": parsed_apps
        }
    except Exception as e:
        logger.error(f"Error getting missing info applications: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{application_id}/resume")
async def resume_application(
    application_id: str,
    background_tasks: BackgroundTasks,
    user_id: str = Depends(_get_user_id)
):
    """
    Resumes an auto-apply task after the candidate completes their missing profile info.
    Executes in the background via FastAPI BackgroundTasks.
    """
    try:
        app_res = (
            supabase.table("applications")
            .select("*")
            .eq("id", application_id)
            .eq("user_id", user_id)
            .maybe_single()
            .execute()
        )
        if not app_res.data:
            raise HTTPException(status_code=404, detail="Application not found.")
        app_data = app_res.data

        job_id = app_data.get("job_id")
        job_res = supabase.table("jobs").select("*").eq("id", job_id).maybe_single().execute()
        job = job_res.data or {}
        job_url = job.get("job_url") or ""

        # Update status back to in_queue and clear missing_fields
        _safe_update_application(application_id, status="in_queue", missing_fields=[])

        platform = app_data.get("platform") or detect_job_platform(job_url)

        # Launch resume task in background using FastAPI BackgroundTasks
        background_tasks.add_task(
            run_auto_apply_workflow,
            application_id=application_id,
            user_id=user_id,
            job_id=job_id,
            job_url=job_url,
            platform_hint=platform,
            is_resume=True
        )
        logger.info(f"[Applications] Resumed background workflow for application {application_id}")

        return {
            "status": "success",
            "message": "Application resumed! Background submission is now running."
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error resuming application {application_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{application_id}/complete-missing")
async def complete_missing_info(
    application_id: str,
    payload: CompleteMissingInfoRequest,
    background_tasks: BackgroundTasks,
    user_id: str = Depends(_get_user_id)
):
    """
    Saves missing profile data to database (profiles table) and immediately resumes
    the auto-apply submission in the background using the newly saved information.
    """
    try:
        app_res = (
            supabase.table("applications")
            .select("*")
            .eq("id", application_id)
            .eq("user_id", user_id)
            .maybe_single()
            .execute()
        )
        if not app_res.data:
            raise HTTPException(status_code=404, detail="Application not found.")
        app_data = app_res.data
        job_id = app_data.get("job_id")

        job_res = supabase.table("jobs").select("*").eq("id", job_id).maybe_single().execute()
        job = job_res.data or {}
        job_url = job.get("job_url") or ""
        platform = app_data.get("platform") or detect_job_platform(job_url)

        # 1. Map incoming fields to candidate profiles table columns
        profile_updates: Dict[str, Any] = {}
        for k, v in payload.fields_data.items():
            if v is None:
                continue
            v_str = str(v).strip()
            if not v_str:
                continue
            k_lower = k.lower().strip()
            if any(p in k_lower for p in ["phone", "mobile", "contact"]):
                profile_updates["phone"] = v_str
            elif any(n in k_lower for n in ["full_name", "full name", "first name", "last name", "name"]):
                if "first name" in k_lower or "first_name" in k_lower:
                    existing = profile_updates.get("full_name") or ""
                    profile_updates["full_name"] = f"{v_str} {existing}".strip()
                elif "last name" in k_lower or "last_name" in k_lower:
                    existing = profile_updates.get("full_name") or ""
                    profile_updates["full_name"] = f"{existing} {v_str}".strip()
                else:
                    profile_updates["full_name"] = v_str
            elif "email" in k_lower:
                profile_updates["email"] = v_str
            elif any(loc in k_lower for loc in ["location", "city", "address"]):
                profile_updates["location"] = v_str
            elif "linkedin" in k_lower:
                profile_updates["linkedin_url"] = v_str
            elif any(web in k_lower for web in ["website", "portfolio", "github"]):
                profile_updates["website"] = v_str
            elif any(exp in k_lower for exp in ["experience", "years"]):
                try:
                    profile_updates["experience_years"] = int(v_str)
                except Exception:
                    pass
            elif "headline" in k_lower:
                profile_updates["headline"] = v_str
            elif "summary" in k_lower:
                profile_updates["summary"] = v_str

        # 2. Persist updates to profiles in Supabase
        if profile_updates:
            profile_updates["updated_at"] = datetime.now(timezone.utc).isoformat()
            try:
                supabase.table("profiles").update(profile_updates).eq("id", user_id).execute()
                logger.info(f"[Applications] Updated candidate {user_id} profile with: {list(profile_updates.keys())}")
            except Exception as pe:
                logger.error(f"[Applications] Failed to update profile with missing fields: {pe}")
                raise HTTPException(status_code=500, detail=f"Database error updating profile: {pe}")

        # 3. Update application status back to in_queue and clear missing_fields
        _safe_update_application(application_id, status="in_queue", missing_fields=[])

        # 4. Schedule background submission workflow with is_resume=True
        background_tasks.add_task(
            run_auto_apply_workflow,
            application_id=application_id,
            user_id=user_id,
            job_id=job_id,
            job_url=job_url,
            platform_hint=platform,
            is_resume=True
        )
        logger.info(f"[Applications] Resumed background workflow for application {application_id}")

        return {
            "status": "success",
            "message": "Information saved to database! Application resumed and submitting in the background.",
            "data": {
                "application_id": application_id,
                "status": "in_queue",
                "saved_fields": list(profile_updates.keys())
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error completing missing info for application {application_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{application_id}/status")
async def update_application_status(
    application_id: str,
    payload: UpdateStatusRequest,
    user_id: str = Depends(_get_user_id)
):
    """
    Manual status update (e.g., moved to Interview, Offer, or Rejected).
    """
    try:
        now_iso = datetime.now(timezone.utc).isoformat()
        update_data = {
            "status": payload.status,
            "updated_at": now_iso
        }
        if payload.notes:
            update_data["notes"] = payload.notes

        supabase.table("applications").update(update_data).eq("id", application_id).eq("user_id", user_id).execute()
        return {
            "status": "success",
            "message": f"Status updated to '{payload.status}'"
        }
    except Exception as e:
        logger.error(f"Error updating status: {e}")
        raise HTTPException(status_code=500, detail=str(e))
