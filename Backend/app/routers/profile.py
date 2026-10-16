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
