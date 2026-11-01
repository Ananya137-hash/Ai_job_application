import logging
from datetime import datetime
from typing import Optional, List, Any, Dict, Union
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import supabase
from app.services.ai_extractor import calculate_profile_score

logger = logging.getLogger("applibot-backend.profile-router")
router = APIRouter(prefix="/api/profile", tags=["Profile"])

class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    headline: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    summary: Optional[str] = None
    website: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    skills: Optional[List[str]] = None
    experience_years: Optional[int] = None
    education_json: Optional[List[Dict[str, Any]]] = None
    experience_json: Optional[List[Dict[str, Any]]] = None
    projects_json: Optional[List[Dict[str, Any]]] = None
    certifications_json: Optional[List[Dict[str, Any]]] = None
    job_categories: Optional[Union[List[str], str]] = None

@router.get("/{user_id}")
async def get_profile(user_id: str):
    """
    Fetch candidate profile from Supabase profiles table.
    """
    try:
        res = supabase.table("profiles").select("*").eq("id", user_id).maybe_single().execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Profile not found.")
        return {
            "status": "success",
            "data": res.data
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching profile for {user_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{user_id}")
async def update_profile(user_id: str, payload: ProfileUpdateRequest):
    """
    Update candidate profile details, recalculate profile score, and persist to Supabase.
    """
    try:
        update_dict = {k: v for k, v in payload.model_dump().items() if v is not None}
        
        # Limit job_categories to 5 maximum items if list
        if isinstance(update_dict.get("job_categories"), list):
            update_dict["job_categories"] = update_dict["job_categories"][:5]
        
        # Fetch existing profile data to merge fields for accurate score calculation
        existing_profile = {}
        try:
            curr_res = supabase.table("profiles").select("*").eq("id", user_id).maybe_single().execute()
            if curr_res.data:
                existing_profile = curr_res.data
        except Exception as fe:
            logger.warning(f"Note fetching existing profile: {fe}")

        merged = {**existing_profile, **update_dict}

        # Build dictionary for score calculation
        calc_data = {
            "full_name": merged.get("full_name", ""),
            "email": merged.get("email", ""),
            "phone": merged.get("phone", ""),
            "headline": merged.get("headline", ""),
            "summary": merged.get("summary", ""),
            "location": merged.get("location", ""),
            "skills": merged.get("skills", []),
            "experience_json": merged.get("experience_json", []),
            "experience_years": merged.get("experience_years", 0),
            "education_json": merged.get("education_json", []),
            "projects_json": merged.get("projects_json", []),
            "certifications_json": merged.get("certifications_json", []),
            "primary_resume_id": merged.get("primary_resume_id"),
            "resume_url": merged.get("resume_url"),
            "linkedin_url": merged.get("linkedin_url", ""),
            "github_url": merged.get("github_url", ""),
            "website": merged.get("website", ""),
            "portfolio_url": merged.get("portfolio_url", ""),
        }
        
        update_dict["profile_score"] = calculate_profile_score(calc_data)
        update_dict["updated_at"] = datetime.utcnow().isoformat() + "Z"

        res = supabase.table("profiles").update(update_dict).eq("id", user_id).execute()
        
        return {
            "status": "success",
            "message": "Profile updated successfully.",
            "data": res.data[0] if res.data else update_dict
        }
    except Exception as e:
        logger.error(f"Error updating profile for {user_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────────────────────
# Account Management & Deletion with Email Confirmation
# ─────────────────────────────────────────────────────────────────────────────
import time
import random
from app.services.email_service import send_account_deletion_email

# In-memory store for active deletion OTPs: { user_id: { "otp": "...", "email": "...", "timestamp": float } }
active_deletion_otps: Dict[str, Dict[str, Any]] = {}

class SendDeleteOtpRequest(BaseModel):
    user_id: str
    email: str

class DeleteAccountRequest(BaseModel):
    user_id: str
    email: str
    confirmation_code: str

@router.post("/account/send-delete-otp")
async def send_delete_otp(payload: SendDeleteOtpRequest):
    """
    Sends a 6-digit confirmation code to the user's registered Gmail address.
    Verifies that the user exists and the provided email matches the registered account.
    """
    try:
        user_id = payload.user_id.strip()
        target_email = payload.email.strip().lower()

        # 1. Verify user exists in Supabase Auth
        try:
            auth_user_res = supabase.auth.admin.get_user_by_id(user_id)
            if not auth_user_res or not auth_user_res.user:
                raise HTTPException(status_code=404, detail="User account not found.")
            
            registered_email = (auth_user_res.user.email or "").strip().lower()
            if registered_email != target_email:
                raise HTTPException(
                    status_code=400,
                    detail=f"The entered email does not match your registered account email ({registered_email})."
                )
        except HTTPException:
            raise
        except Exception as ue:
            logger.error(f"Error verifying user in Supabase auth: {ue}")
            raise HTTPException(status_code=400, detail="Could not verify user credentials.")

        # 2. Generate secure 6-digit OTP
        otp_code = f"{random.randint(100000, 999999)}"
        active_deletion_otps[user_id] = {
            "otp": otp_code,
            "email": target_email,
            "timestamp": time.time()
        }

        # 3. Deliver email via SMTP (or log in dev mode)
        email_result = send_account_deletion_email(target_email, otp_code)

        return {
            "status": "success",
            "message": f"Confirmation code sent to {target_email}.",
            "dev_code": email_result.get("code")  # Included if no SMTP credentials set
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error sending delete OTP: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/account/delete-account")
async def delete_account(payload: DeleteAccountRequest):
    """
    Permanently deletes user account, profile, resumes, and applications after
    validating the 6-digit confirmation code sent to their Gmail.
    """
    try:
        user_id = payload.user_id.strip()
        target_email = payload.email.strip().lower()
        code = payload.confirmation_code.strip()

        # 1. Validate OTP presence
        cached = active_deletion_otps.get(user_id)
        if not cached:
            raise HTTPException(
                status_code=400,
                detail="No active deletion confirmation code found. Please request a new code."
            )

        # 2. Check 10-minute expiry
        if time.time() - cached["timestamp"] > 600:
            del active_deletion_otps[user_id]
            raise HTTPException(
                status_code=400,
                detail="Confirmation code has expired (10 min limit). Please request a new code."
            )

        # 3. Check code match
        if cached["otp"] != code:
            raise HTTPException(
                status_code=400,
                detail="Invalid confirmation code. Please enter the exact 6-digit code sent to your Gmail."
            )

        # 4. Check email match
        if cached["email"] != target_email:
            raise HTTPException(status_code=400, detail="Email mismatch.")

        logger.info(f"Deleting all records for user: {user_id} ({target_email})")

        # 5. Clean up public tables
        try:
            supabase.table("applications").delete().eq("user_id", user_id).execute()
        except Exception as e:
            logger.warning(f"Note deleting applications for {user_id}: {e}")

        try:
            supabase.table("resumes").delete().eq("user_id", user_id).execute()
        except Exception as e:
            logger.warning(f"Note deleting resumes for {user_id}: {e}")

        try:
            supabase.table("profiles").delete().eq("id", user_id).execute()
        except Exception as e:
            logger.warning(f"Note deleting profile for {user_id}: {e}")

        # 6. Delete from Supabase Auth admin
        try:
            supabase.auth.admin.delete_user(user_id)
            logger.info(f"Successfully deleted user {user_id} from Supabase Auth.")
        except Exception as ae:
            logger.error(f"Error removing user from Supabase auth: {ae}")
            raise HTTPException(status_code=500, detail=f"Failed to delete auth user: {ae}")

        # 7. Clean up OTP cache
        del active_deletion_otps[user_id]

        return {
            "status": "success",
            "message": "Account and all associated candidate data have been permanently deleted."
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting account for {payload.user_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

