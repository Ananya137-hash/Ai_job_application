import os
import re
import time
import uuid
import logging
from typing import Optional, Dict, Any, List
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .database import supabase
from .parser import parse_resume

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("api")

app = FastAPI(title="AI Job Application Agent API", version="1.0.0")

# Enable CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def compute_profile_score(profile_data: Dict[str, Any]) -> int:
    """Calculate profile completeness score (0-100%)."""
    score = 0
    if profile_data.get("full_name"):
        score += 10
    if profile_data.get("email"):
        score += 10
    if profile_data.get("phone"):
        score += 5
    if profile_data.get("headline"):
        score += 10
    if profile_data.get("location"):
        score += 5
    if profile_data.get("summary"):
        score += 15
    if profile_data.get("skills") and len(profile_data["skills"]) >= 3:
        score += 15
    elif profile_data.get("skills"):
        score += 5
    if profile_data.get("experience_json") and len(profile_data["experience_json"]) >= 1:
        score += 15
    if profile_data.get("education_json") and len(profile_data["education_json"]) >= 1:
        score += 10
    if profile_data.get("linkedin_url") or profile_data.get("github_url") or profile_data.get("website"):
        score += 5
    return min(100, score)


class ProfileUpdateRequest(BaseModel):
    user_id: str
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    summary: Optional[str] = None
    website: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    skills: Optional[List[str]] = None
    experience_json: Optional[List[Dict[str, Any]]] = None
    education_json: Optional[List[Dict[str, Any]]] = None
    projects_json: Optional[List[Dict[str, Any]]] = None
    certifications_json: Optional[List[Dict[str, Any]]] = None


@app.get("/")
def read_root():
    return {"status": "online", "message": "AI Job Application Agent Backend Running"}


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "fastapi-backend"}


@app.post("/api/resume/parse")
async def parse_resume_endpoint(
    file: UploadFile = File(...)
):
    """
    Accepts resume file (PDF/DOCX), extracts text, and parses structured data
    using Google Gemini SDK (or heuristic fallback).
    """
    try:
        await file.seek(0)
        file_bytes = await file.read()
        if not file_bytes or len(file_bytes) == 0:
            raise HTTPException(status_code=400, detail="Empty file uploaded. Please select a valid non-empty PDF or Word document.")
        
        parsed_data = parse_resume(file_bytes, file.filename or "resume.pdf")
        return {
            "status": "success",
            "filename": file.filename,
            "data": parsed_data
        }
    except HTTPException:
        raise
    except ValueError as ve:
        logger.warning(f"Validation error parsing resume: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Error parsing resume: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to parse resume: {str(e)}")


@app.post("/api/resume/upload-and-save")
async def upload_and_save_resume(
    file: UploadFile = File(...),
    user_id: str = Form(...)
):
    """
    Full Onboarding Pipeline:
    1. Read and save resume file to Supabase Storage 'resumes' bucket.
    2. Parse resume using Google Gemini SDK (or heuristic fallback).
    3. Update user's profile in public.profiles table.
    4. Save resume record in public.resumes table.
    """
    try:
        await file.seek(0)
        file_bytes = await file.read()
        if not file_bytes or len(file_bytes) == 0:
            raise HTTPException(status_code=400, detail="Empty file uploaded. Please select a valid non-empty PDF or Word document.")
        
        filename = file.filename or "resume.pdf"
        file_ext = os.path.splitext(filename)[1].lower() or ".pdf"
        unique_file_id = str(uuid.uuid4())[:8]
        timestamp = int(time.time())
        clean_name = re.sub(r'[^a-zA-Z0-9._-]', '_', filename)
        storage_path = f"{user_id}/{timestamp}_{unique_file_id}_{clean_name}"

        # 1. Upload to Supabase Storage 'resumes' bucket
        mime_type = file.content_type or "application/pdf"
        try:
            storage_res = supabase.storage.from_("resumes").upload(
                path=storage_path,
                file=file_bytes,
                file_options={"content-type": mime_type, "upsert": "true"}
            )
        except Exception as st_err:
            logger.warning(f"Supabase storage upload error: {st_err}")

        public_url = ""
        try:
            public_url = supabase.storage.from_("resumes").get_public_url(storage_path)
        except Exception as url_err:
            logger.warning(f"Could not compute public url: {url_err}")

        # 2. Parse resume using Gemini SDK (or fallback)
        parsed_data = parse_resume(file_bytes, filename)

        # 3. Calculate profile score
        score = compute_profile_score(parsed_data)

        # 4. Check existing profile so we preserve account email and details
        existing_prof = None
        try:
            res_prof = supabase.from_("profiles").select("*").eq("id", user_id).maybe_single().execute()
            existing_prof = res_prof.data
        except Exception as e:
            logger.warning(f"Could not fetch existing profile: {e}")

        profile_update_payload = {
            "id": user_id,
            "full_name": parsed_data.get("full_name") or (existing_prof.get("full_name") if existing_prof else None),
            "headline": parsed_data.get("headline") or (existing_prof.get("headline") if existing_prof else None),
            "location": parsed_data.get("location") or (existing_prof.get("location") if existing_prof else None),
            "phone": parsed_data.get("phone") or (existing_prof.get("phone") if existing_prof else None),
            "summary": parsed_data.get("summary") or (existing_prof.get("summary") if existing_prof else None),
            "website": parsed_data.get("website") or (existing_prof.get("website") if existing_prof else None),
            "linkedin_url": parsed_data.get("linkedin_url") or (existing_prof.get("linkedin_url") if existing_prof else None),
            "github_url": parsed_data.get("github_url") or (existing_prof.get("github_url") if existing_prof else None),
            "skills": parsed_data.get("skills") or (existing_prof.get("skills") if existing_prof else []),
            "experience_json": parsed_data.get("experience_json") or (existing_prof.get("experience_json") if existing_prof else []),
            "education_json": parsed_data.get("education_json") or (existing_prof.get("education_json") if existing_prof else []),
            "projects_json": parsed_data.get("projects_json") or (existing_prof.get("projects_json") if existing_prof else []),
            "certifications_json": parsed_data.get("certifications_json") or (existing_prof.get("certifications_json") if existing_prof else []),
            "profile_score": score,
            "has_completed_onboarding": True,
            "updated_at": "now()"
        }

        # Keep existing verified account email if present, otherwise use parsed email
        if existing_prof and existing_prof.get("email"):
            profile_update_payload["email"] = existing_prof["email"]
        elif parsed_data.get("email"):
            profile_update_payload["email"] = parsed_data["email"]

        db_prof_res = supabase.from_("profiles").upsert(profile_update_payload).execute()

        # 5. Insert Resume record into public.resumes
        resume_record_payload = {
            "user_id": user_id,
            "file_name": filename,
            "file_path": storage_path,
            "file_size": len(file_bytes),
            "file_type": mime_type,
            "storage_path": storage_path,
            "parsed_data": parsed_data,
            "is_primary": True
        }

        # Mark any other resumes for this user as not primary
        try:
            supabase.from_("resumes").update({"is_primary": False}).eq("user_id", user_id).execute()
        except Exception:
            pass

        db_resume_res = supabase.from_("resumes").insert(resume_record_payload).execute()
        saved_resume = db_resume_res.data[0] if db_resume_res.data else resume_record_payload

        # Update primary_resume_id in profile
        if saved_resume.get("id"):
            try:
                supabase.from_("profiles").update({"primary_resume_id": saved_resume["id"]}).eq("id", user_id).execute()
            except Exception as e:
                logger.warning(f"Could not update primary_resume_id: {e}")

        return {
            "status": "success",
            "message": "Profile is successfully created",
            "profile": profile_update_payload,
            "resume": {
                **saved_resume,
                "public_url": public_url
            }
        }
    except HTTPException:
        raise
    except ValueError as ve:
        logger.warning(f"Validation error in upload_and_save_resume: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Error in upload_and_save_resume: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to process and save resume: {str(e)}")


@app.post("/api/profile/update")
async def update_profile_endpoint(req: ProfileUpdateRequest):
    """Update profile information manually from the Profile form."""
    try:
        user_id = req.user_id
        update_data = {k: v for k, v in req.dict().items() if k != "user_id" and v is not None}
        
        # Calculate updated score
        existing = supabase.from_("profiles").select("*").eq("id", user_id).maybe_single().execute()
        merged = {**(existing.data or {}), **update_data}
        update_data["profile_score"] = compute_profile_score(merged)
        update_data["updated_at"] = "now()"

        res = supabase.from_("profiles").update(update_data).eq("id", user_id).execute()
        return {
            "status": "success",
            "message": "Profile updated successfully",
            "profile": res.data[0] if res.data else merged
        }
    except Exception as e:
        logger.error(f"Error updating profile: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to update profile: {str(e)}")


@app.get("/api/resumes/{user_id}")
async def list_user_resumes(user_id: str):
    """Retrieve all resumes uploaded by a specific user with download URLs."""
    try:
        res = supabase.from_("resumes").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()
        resumes = res.data or []
        
        # Attach public or signed URLs for downloading
        for r in resumes:
            path = r.get("storage_path") or r.get("file_path")
            if path:
                r["download_url"] = supabase.storage.from_("resumes").get_public_url(path)
                
        return {
            "status": "success",
            "resumes": resumes
        }
    except Exception as e:
        logger.error(f"Error listing resumes: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to fetch resumes: {str(e)}")


@app.delete("/api/resumes/{resume_id}")
async def delete_resume(resume_id: str, user_id: str):
    """Delete a resume record and its storage object."""
    try:
        # Check record
        res = supabase.from_("resumes").select("*").eq("id", resume_id).eq("user_id", user_id).maybe_single().execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Resume not found")
        
        record = res.data
        path = record.get("storage_path") or record.get("file_path")
        if path:
            try:
                supabase.storage.from_("resumes").remove([path])
            except Exception as e:
                logger.warning(f"Storage remove warning: {e}")

        # Delete database row
        supabase.from_("resumes").delete().eq("id", resume_id).execute()
        return {"status": "success", "message": "Resume deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting resume: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to delete resume: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
