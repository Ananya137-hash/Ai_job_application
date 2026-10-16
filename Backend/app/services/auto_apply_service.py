"""
Auto-Apply Service
==================
Orchestrates background asynchronous execution of AI job applications using
native FastAPI BackgroundTasks (fully replacing Inngest):
- Concurrency Control: Strictly 1 browser task at a time per user via ConcurrencyManager.
- Rate Limiting: 3 AI auto-applications per hour per user.
- Step 1: Detect form fields via Browserbase + Stagehand / Playwright.
- Step 2: Compare required fields against user's saved profile data and primary resume.
- Step 3: If required information is missing, update status to 'missing_info' (Missing Profile Info)
          and halt so candidate can complete fields in their Profile section.
- Step 4: Once all required fields are present (or on Resume), auto-fill form,
          attach primary resume PDF, submit application, and update status to 'applied'.
"""

import os
import json
import logging
import tempfile
import asyncio
from datetime import datetime, timezone
from typing import Dict, Any, Optional, List

from app.database import supabase
from app.services.platform_detector import detect_job_platform
from app.services.automation.browserbase_client import browserbase_manager, create_stealth_browser_context
from app.services.automation.form_scanner import scan_job_application_form, compare_fields_with_profile
from app.services.automation.adapters.greenhouse_adapter import apply_greenhouse
from app.services.automation.adapters.generic_adapter import apply_generic_platform
from app.services.concurrency import concurrency_manager

logger = logging.getLogger("applibot-backend.auto-apply-service")


def _safe_update_application(
    application_id: str,
    status: str,
    session_id: Optional[str] = None,
    platform: Optional[str] = None,
    missing_fields: Optional[list] = None,
    field_mapping_used: Optional[dict] = None,
    error_message: Optional[str] = None,
    applied_at: Optional[str] = None
) -> None:
    """
    Safely updates an application record in Supabase.
    Persists status and metadata. Gracefully falls back to updating
    the 'notes' JSON column if dedicated migration columns are not yet present.
    """
    now_iso = datetime.now(timezone.utc).isoformat()
    update_data: Dict[str, Any] = {
        "status": status,
        "updated_at": now_iso
    }
    if applied_at:
        update_data["applied_at"] = applied_at

    # Build metadata block for notes fallback
    notes_meta = {
        "status": status,
        "session_id": session_id,
        "platform": platform,
        "missing_fields": missing_fields or [],
        "field_mapping": field_mapping_used or {},
        "error_message": error_message,
        "last_updated": now_iso
    }
    update_data["notes"] = json.dumps(notes_meta)

    # Attempt to update dedicated schema columns if they exist
    full_update = dict(update_data)
    if session_id:
        full_update["browserbase_session_id"] = session_id
    if platform:
        full_update["platform"] = platform
    if missing_fields is not None:
        full_update["missing_fields"] = missing_fields
    if field_mapping_used is not None:
        full_update["field_mapping_used"] = field_mapping_used
    if error_message is not None:
        full_update["error_message"] = error_message

    try:
        supabase.table("applications").update(full_update).eq("id", application_id).execute()
        logger.info(f"Updated application {application_id} (status: {status})")
    except Exception as e:
        logger.warning(f"Full column update failed, falling back to base columns: {e}")
        try:
            supabase.table("applications").update(update_data).eq("id", application_id).execute()
        except Exception as err2:
            logger.error(f"Base update also failed for application {application_id}: {err2}")


async def execute_field_detection(
    application_id: str,
    user_id: str,
    job_id: str,
    job_url: str,
    platform_hint: Optional[str] = None
) -> Dict[str, Any]:
    """
    Step 1: Detect Form Fields & Compare with User Profile.
    - Opens job application URL in Browserbase cloud session
    - Detects all required form fields using Browserbase + Stagehand / Playwright
    - Saves detected schema to database
    - Compares with user profile & primary resume
    - If required fields are missing: updates status to 'missing_info' (Missing Profile Info)
      and halts execution so user can complete those fields in profile section.
    """
    logger.info(f"[AutoApply] Starting field detection for application {application_id} (user {user_id})")

    # 1. Update status to 'scanning'
    _safe_update_application(application_id, status="scanning")

    # 2. Detect platform from URL and optional hint
    platform = detect_job_platform(job_url, platform_hint)

    # 3. Initialize Browserbase session
    bb_session = browserbase_manager.create_session()
    session_id = bb_session.get("session_id", "")
    connect_url = bb_session.get("connect_url", "")
    logger.info(f"[AutoApply] Browserbase Session ID: {session_id} for app {application_id}")

    # Immediately save session_id and platform to database so UI displays live link
    _safe_update_application(
        application_id,
        status="scanning",
        session_id=session_id,
        platform=platform
    )

    # 4. Scan form fields via Browserbase + Playwright
    scan_result = await scan_job_application_form(
        job_url=job_url,
        platform=platform,
        connect_url=connect_url
    )

    if scan_result.get("status") == "needs_review" or scan_result.get("is_native_apply"):
        reason = scan_result.get("reason") or "May be requests are blocked or portal requires personal login — preferred to apply manually."
        logger.info(f"[AutoApply] Field detection identified manual review needed: {reason}")
        _safe_update_application(
            application_id,
            status="needs_review",
            session_id=session_id,
            platform=platform,
            error_message=reason
        )
        return {
            "status": "needs_review",
            "reason": reason,
            "session_id": session_id,
            "platform": platform
        }

    detected_fields = scan_result.get("detected_fields", [])
    required_fields = scan_result.get("required_fields", [])

    # Cache schema in platform_schemas table if available
    try:
        supabase.table("platform_schemas").insert({
            "platform": platform,
            "job_url_pattern": job_url.split("?")[0],
            "detected_fields_json": detected_fields,
            "required_fields": required_fields
        }).execute()
    except Exception as pe:
        logger.debug(f"platform_schemas caching notice: {pe}")

    # 5. Fetch candidate profile and primary resume
    user_profile = {}
    try:
        prof_res = supabase.table("profiles").select("*").eq("id", user_id).maybe_single().execute()
        if prof_res.data:
            user_profile = prof_res.data
    except Exception as e:
        logger.error(f"Error fetching profile for user {user_id}: {e}")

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
        logger.error(f"Error fetching resume for user {user_id}: {e}")

    # 6. Compare required fields against user's saved profile data
    missing_fields = compare_fields_with_profile(
        required_fields=required_fields,
        user_profile=user_profile,
        primary_resume=primary_resume
    )

    if missing_fields:
        logger.info(
            f"[AutoApply] Application {application_id} missing required profile info: {missing_fields}. "
            "Updating status to 'missing_info' and halting."
        )
        _safe_update_application(
            application_id,
            status="missing_info",
            session_id=session_id,
            platform=platform,
            missing_fields=missing_fields,
            field_mapping_used={"detected": detected_fields, "required": required_fields}
        )
        return {
            "status": "missing_info",
            "missing_fields": missing_fields,
            "session_id": session_id,
            "platform": platform,
            "detected_fields": detected_fields,
            "required_fields": required_fields
        }

    # 7. All required information is present!
    logger.info(f"[AutoApply] All required fields present for application {application_id}!")
    _safe_update_application(
        application_id,
        status="in_queue",
        session_id=session_id,
        platform=platform,
        missing_fields=[],
        field_mapping_used={"detected": detected_fields, "required": required_fields}
    )

    return {
        "status": "ready_to_submit",
        "session_id": session_id,
        "platform": platform,
        "detected_fields": detected_fields,
        "required_fields": required_fields
    }


async def execute_job_submission(
    application_id: str,
    user_id: str,
    job_id: str,
    job_url: str,
    platform: str,
    session_id: str = "",
    field_mapping_used: Optional[dict] = None
) -> Dict[str, Any]:
    """
    Step 2: Auto-Fill Form & Submit Application.
    - Updates application status to 'filling'
    - Fetches user profile and primary resume
    - Downloads primary resume from Supabase Storage
    - Launches browser automation (targeted adapter: Greenhouse or generic ATS)
    - Auto-fills candidate details, attaches resume, and submits form
    - Updates status to 'applied' or 'failed' / 'needs_review'
    """
    logger.info(f"[AutoApply] Starting form submission for application {application_id}")

    # 1. Update status to 'filling'
    _safe_update_application(
        application_id,
        status="filling",
        session_id=session_id,
        platform=platform,
        field_mapping_used=field_mapping_used
    )

    # 2. Fetch user profile and primary resume
    user_profile = {}
    try:
        prof_res = supabase.table("profiles").select("*").eq("id", user_id).maybe_single().execute()
        if prof_res.data:
            user_profile = prof_res.data
    except Exception as e:
        logger.error(f"Error fetching profile: {e}")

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
        logger.error(f"Error fetching resume: {e}")

    # 3. Download primary resume file from Supabase Storage to a temporary file
    temp_resume_path = None
    if primary_resume and primary_resume.get("file_path"):
        try:
            storage_path = primary_resume["file_path"]
            logger.info(f"[AutoApply] Downloading primary resume from storage: {storage_path}")
            file_bytes = supabase.storage.from_("resumes").download(storage_path)

            suffix = ".pdf" if "pdf" in primary_resume.get("file_name", "").lower() else ".docx"
            tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
            tmp.write(file_bytes)
            tmp.close()
            temp_resume_path = tmp.name
        except Exception as e:
            logger.warning(f"Error downloading resume file from storage: {e}")

    # 4. Initialize / Connect to Browserbase session
    bb_connect_url = None
    if not session_id or session_id.startswith("mock-"):
        bb_session = browserbase_manager.create_session()
        session_id = bb_session.get("session_id", "")
        bb_connect_url = bb_session.get("connect_url", "")
    else:
        bb_session = browserbase_manager.create_session()
        session_id = bb_session.get("session_id", session_id)
        bb_connect_url = bb_session.get("connect_url", "")

    submission_success = False
    submission_needs_review = False
    submission_error = None

    try:
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            if bb_connect_url:
                logger.info(f"[AutoApply] Connecting to Browserbase cloud session {session_id} for submission...")
                browser = await p.chromium.connect_over_cdp(bb_connect_url)
                page = await browser.new_page()
            else:
                logger.info(f"[AutoApply] Launching stealth local chromium for submission...")
                browser, context, page = await create_stealth_browser_context(p, headless=True)

            if platform == "greenhouse":
                result = await apply_greenhouse(
                    page=page,
                    job_url=job_url,
                    user_profile=user_profile,
                    resume_file_path=temp_resume_path
                )
            else:
                result = await apply_generic_platform(
                    page=page,
                    job_url=job_url,
                    user_profile=user_profile,
                    resume_file_path=temp_resume_path
                )

            submission_success = result.get("success", False)
            if result.get("needs_review"):
                submission_needs_review = True
                submission_error = result.get("reason") or "Portal requires personal login or verification. Preferred to apply manually."
            elif not submission_success:
                submission_error = result.get("error", "Application form submission was not completed.")
            await browser.close()
    except Exception as e:
        logger.error(f"[AutoApply] Browser automation submission exception: {e}")
        submission_error = str(e)
        submission_success = False
    finally:
        # Cleanup temporary resume file
        if temp_resume_path and os.path.exists(temp_resume_path):
            try:
                os.remove(temp_resume_path)
            except Exception:
                pass

    now_iso = datetime.now(timezone.utc).isoformat()

    # 5. Update Database with final outcome
    if submission_success:
        logger.info(f"[AutoApply] Application {application_id} successfully submitted!")
        _safe_update_application(
            application_id,
            status="applied",
            session_id=session_id,
            platform=platform,
            applied_at=now_iso,
            field_mapping_used=field_mapping_used
        )
        try:
            supabase.table("jobs").update({"applied_status": True}).eq("id", job_id).execute()
        except Exception as je:
            logger.warning(f"Jobs table applied_status update warning: {je}")

        return {
            "status": "applied",
            "application_id": application_id,
            "session_id": session_id
        }
    elif submission_needs_review or any(kw in (submission_error or "").lower() for kw in ["login", "captcha", "security check", "blocked", "402", "minutes limit", "review", "manual"]):
        user_friendly_error = submission_error or "May be requests are blocked or portal requires personal login — preferred to apply manually."
        logger.warning(f"[AutoApply] Application {application_id} needs candidate review: {user_friendly_error}")
        _safe_update_application(
            application_id,
            status="needs_review",
            session_id=session_id,
            platform=platform,
            error_message=user_friendly_error,
            field_mapping_used=field_mapping_used
        )
        return {
            "status": "needs_review",
            "application_id": application_id,
            "error": user_friendly_error
        }
    else:
        logger.warning(f"[AutoApply] Application {application_id} submission failed: {submission_error}")
        _safe_update_application(
            application_id,
            status="failed",
            session_id=session_id,
            platform=platform,
            error_message=submission_error or "Submission could not be completed.",
            field_mapping_used=field_mapping_used
        )
        return {
            "status": "failed",
            "application_id": application_id,
            "error": submission_error
        }


async def run_auto_apply_workflow(
    application_id: str,
    user_id: str,
    job_id: str,
    job_url: str,
    platform_hint: Optional[str] = None,
    is_resume: bool = False
) -> Dict[str, Any]:
    """
    Main entry point for FastAPI BackgroundTasks.
    Wraps the complete lifecycle in ConcurrencyManager to strictly ensure:
    - 1 browser task active at a time per user (no concurrent browsers for same candidate).
    - Global server-wide cloud browser limits are respected.
    """
    logger.info(
        f"[AutoApply Workflow] Queued task starting for application {application_id} (is_resume={is_resume})"
    )

    async with concurrency_manager.user_browser_lock(user_id):
        try:
            if is_resume:
                logger.info(f"[AutoApply Workflow] Resuming paused application {application_id}...")
                # Fetch existing application record
                app_res = (
                    supabase.table("applications")
                    .select("*")
                    .eq("id", application_id)
                    .eq("user_id", user_id)
                    .maybe_single()
                    .execute()
                )
                app_data = app_res.data or {}
                session_id = app_data.get("browserbase_session_id") or ""
                platform = app_data.get("platform") or detect_job_platform(job_url, platform_hint)

                # Extract required fields detected previously
                notes_str = app_data.get("notes") or ""
                required_fields = []
                detected_fields = []
                if notes_str.startswith("{"):
                    try:
                        notes_meta = json.loads(notes_str)
                        fm = notes_meta.get("field_mapping") or {}
                        required_fields = fm.get("required") or []
                        detected_fields = fm.get("detected") or []
                        if not session_id:
                            session_id = notes_meta.get("session_id", "")
                    except Exception:
                        pass

                # If required fields weren't saved, fall back to default platform required fields
                if not required_fields:
                    scan_res = await scan_job_application_form(job_url=job_url, platform=platform)
                    if scan_res.get("status") == "needs_review" or scan_res.get("is_native_apply"):
                        reason = scan_res.get("reason") or "May be requests are blocked or portal requires personal login — preferred to apply manually."
                        _safe_update_application(
                            application_id,
                            status="needs_review",
                            session_id=session_id,
                            platform=platform,
                            error_message=reason
                        )
                        return {
                            "status": "needs_review",
                            "reason": reason,
                            "application_id": application_id
                        }
                    required_fields = scan_res.get("required_fields", [])
                    detected_fields = scan_res.get("detected_fields", [])

                # Fetch updated candidate profile and primary resume
                prof_res = supabase.table("profiles").select("*").eq("id", user_id).maybe_single().execute()
                user_profile = prof_res.data or {}

                primary_resume = None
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
                    if any_res.data:
                        primary_resume = any_res.data[0]

                # Re-check if required fields are now completed
                missing_fields = compare_fields_with_profile(
                    required_fields=required_fields,
                    user_profile=user_profile,
                    primary_resume=primary_resume
                )

                if missing_fields:
                    logger.info(
                        f"[AutoApply Workflow] Resume check: application {application_id} still has missing fields: {missing_fields}"
                    )
                    _safe_update_application(
                        application_id,
                        status="missing_info",
                        session_id=session_id,
                        platform=platform,
                        missing_fields=missing_fields,
                        field_mapping_used={"detected": detected_fields, "required": required_fields}
                    )
                    return {
                        "status": "missing_info",
                        "missing_fields": missing_fields,
                        "session_id": session_id
                    }

                # All fields are now filled! Proceed to submit
                logger.info(f"[AutoApply Workflow] All missing fields satisfied for {application_id}! Proceeding to form filling.")
                return await execute_job_submission(
                    application_id=application_id,
                    user_id=user_id,
                    job_id=job_id,
                    job_url=job_url,
                    platform=platform,
                    session_id=session_id,
                    field_mapping_used={"detected": detected_fields, "required": required_fields}
                )

            else:
                # Normal initial application flow
                # 1. Detect fields and compare with candidate profile
                det_result = await execute_field_detection(
                    application_id=application_id,
                    user_id=user_id,
                    job_id=job_id,
                    job_url=job_url,
                    platform_hint=platform_hint
                )

                # If missing required info or manual review needed, halt here
                if det_result.get("status") in ["missing_info", "needs_review"]:
                    logger.info(
                        f"[AutoApply Workflow] Field detection completed with status '{det_result.get('status')}'. Pausing workflow."
                    )
                    return det_result

                # 2. All required fields present, proceed immediately to submission
                session_id = det_result.get("session_id", "")
                platform = det_result.get("platform", "other")
                fm = {
                    "detected": det_result.get("detected_fields", []),
                    "required": det_result.get("required_fields", [])
                }

                return await execute_job_submission(
                    application_id=application_id,
                    user_id=user_id,
                    job_id=job_id,
                    job_url=job_url,
                    platform=platform,
                    session_id=session_id,
                    field_mapping_used=fm
                )

        except Exception as e:
            logger.error(f"[AutoApply Workflow] Unhandled exception in workflow: {e}", exc_info=True)
            _safe_update_application(
                application_id=application_id,
                status="failed",
                error_message=str(e)
            )
            return {"status": "failed", "error": str(e)}
