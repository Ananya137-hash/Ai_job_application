import os
import uuid
import logging
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Query
from pydantic import BaseModel
from app.database import supabase
from app.services.extractor import extract_text_from_file
from app.services.ai_extractor import extract_structured_resume_data

logger = logging.getLogger("applibot-backend.resume-router")
router = APIRouter(prefix="/api/resume", tags=["Resume"])

class SetPrimaryRequest(BaseModel):
    user_id: str
    resume_id: str

@router.post("/upload")
async def upload_and_parse_resume(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    is_primary: Optional[bool] = Form(True)
):
    """
    1. Upload resume to Supabase Storage (resumes bucket).
    2. Extract raw text from PDF/DOCX.
    3. Analyze and structure profile data with Google Gemini AI.
    4. Save resume metadata and parsed profile into Supabase.
    """
    if not user_id or user_id.strip() == "":
        raise HTTPException(status_code=400, detail="user_id is required.")

    filename = file.filename or "resume.pdf"
    filename_lower = filename.lower()
    
    if not (filename_lower.endswith(".pdf") or filename_lower.endswith(".docx") or filename_lower.endswith(".doc")):
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF and DOCX documents are accepted.")

    # Read file content
    try:
        file_bytes = await file.read()
    except Exception as e:
        logger.error(f"Failed to read uploaded file: {e}")
        raise HTTPException(status_code=400, detail="Could not read uploaded file.")

    file_size = len(file_bytes)
    # Check max file size (10MB)
    if file_size > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds maximum limit of 10MB.")

    # 1. Upload to Supabase Storage
    unique_file_id = str(uuid.uuid4())
    safe_filename = filename.replace(" ", "_")
    storage_path = f"{user_id}/{unique_file_id}_{safe_filename}"

    content_type = file.content_type or ("application/pdf" if filename_lower.endswith(".pdf") else "application/vnd.openxmlformats-officedocument.wordprocessingml.document")

    try:
        logger.info(f"Uploading file to Supabase storage: {storage_path}")
        upload_res = supabase.storage.from_("resumes").upload(
            path=storage_path,
            file=file_bytes,
            file_options={"content-type": content_type, "upsert": "true"}
        )
    except Exception as e:
        logger.error(f"Error uploading to Supabase Storage: {e}")
        # Proceed even if bucket warning, but log it
        pass

    # 2. Extract raw text from file
    try:
        raw_text = extract_text_from_file(file_bytes, filename)
    except Exception as e:
        logger.error(f"Error extracting text from resume: {e}")
        raise HTTPException(status_code=422, detail=f"Text extraction failed: {str(e)}")

    # 3. Structure candidate profile with Gemini AI
    try:
        ai_data = extract_structured_resume_data(raw_text)
    except Exception as e:
        logger.error(f"Gemini AI extraction failed: {e}")
        raise HTTPException(status_code=500, detail=f"AI parsing error: {str(e)}")

    # 4. Save to `resumes` table
    resume_id = str(uuid.uuid4())
    now_iso = datetime.utcnow().isoformat() + "Z"

    # Check existing resumes to determine primary flag
    try:
        existing_resumes = supabase.table("resumes").select("id").eq("user_id", user_id).execute()
        has_existing = len(existing_resumes.data) > 0
    except Exception:
        has_existing = False

    effective_primary = is_primary or (not has_existing)

    if effective_primary:
        # Demote any existing primary resumes
        try:
            supabase.table("resumes").update({"is_primary": False}).eq("user_id", user_id).execute()
        except Exception as e:
            logger.warning(f"Could not reset existing primary resumes: {e}")

    resume_record = {
        "id": resume_id,
        "user_id": user_id,
        "file_name": filename,
        "file_path": storage_path,
        "file_size": file_size,
        "file_type": "PDF" if filename_lower.endswith(".pdf") else "DOCX",
        "storage_path": storage_path,
        "parsed_data": ai_data,
        "is_primary": effective_primary,
        "created_at": now_iso,
        "updated_at": now_iso
    }

    try:
        insert_res = supabase.table("resumes").insert(resume_record).execute()
        saved_resume = insert_res.data[0] if insert_res.data else resume_record
    except Exception as e:
        logger.error(f"Failed to insert resume record into database: {e}")
        raise HTTPException(status_code=500, detail=f"Database error saving resume: {str(e)}")

    # 5. Populate and update `profiles` table with parsed data
    profile_update = {
        "full_name": ai_data.get("full_name") or "Applicant",
        "headline": ai_data.get("headline") or "Candidate",
        "location": ai_data.get("location") or "",
        "phone": ai_data.get("phone") or "",
        "summary": ai_data.get("summary") or "",
        "website": ai_data.get("website") or "",
        "linkedin_url": ai_data.get("linkedin_url") or "",
        "github_url": ai_data.get("github_url") or "",
        "skills": ai_data.get("skills") or [],
        "experience_years": ai_data.get("experience_years") or 0,
        "education_json": ai_data.get("education") or [],
        "experience_json": ai_data.get("experience") or [],
        "projects_json": ai_data.get("projects") or [],
        "certifications_json": ai_data.get("certifications") or [],
        "profile_score": ai_data.get("profile_score") or 50,
        "has_completed_onboarding": True,
        "job_categories": (
            [str(c).strip() for c in ai_data.get("job_categories") if str(c).strip()][:5]
            if isinstance(ai_data.get("job_categories"), list)
            else [c.strip() for c in (ai_data.get("job_categories") or "").split(",") if c.strip()][:5]
        ),
        "updated_at": now_iso
    }

    if effective_primary:
        profile_update["primary_resume_id"] = resume_id

    try:
        # Check if profile exists, upsert accordingly
        profile_update["id"] = user_id
        if ai_data.get("email"):
            profile_update["email"] = ai_data["email"]

        supabase.table("profiles").upsert(profile_update).execute()
    except Exception as e:
        logger.error(f"Error updating user profile in Supabase: {e}")

    # Generate signed URL for instant preview if needed
    signed_url = None
    try:
        signed_res = supabase.storage.from_("resumes").create_signed_url(storage_path, 3600)
        signed_url = signed_res.get("signedURL") or signed_res.get("signedUrl")
    except Exception:
        pass

    saved_resume["download_url"] = signed_url

    return {
        "status": "success",
        "message": "Resume uploaded, parsed by Gemini AI, and profile successfully populated!",
        "data": {
            "resume": saved_resume,
            "profile": profile_update
        }
    }

@router.get("/list/{user_id}")
async def list_resumes(user_id: str):
    """
    List all uploaded resumes for a user with signed download URLs.
    """
    try:
        res = supabase.table("resumes").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()
        resumes = res.data or []

        # Attach signed URLs for each resume
        for r in resumes:
            path = r.get("storage_path") or r.get("file_path")
            if path:
                try:
                    signed_res = supabase.storage.from_("resumes").create_signed_url(path, 3600)
                    r["download_url"] = signed_res.get("signedURL") or signed_res.get("signedUrl")
                except Exception:
                    r["download_url"] = None

        return {
            "status": "success",
            "data": resumes
        }
    except Exception as e:
        logger.error(f"Error listing resumes for {user_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/set-primary")
async def set_primary_resume(payload: SetPrimaryRequest):
    """
    Sets the primary resume for a user and updates profile primary_resume_id.
    """
    user_id = payload.user_id
    resume_id = payload.resume_id

    try:
        # 1. Reset all user resumes to non-primary
        supabase.table("resumes").update({"is_primary": False}).eq("user_id", user_id).execute()
        
        # 2. Mark target resume as primary
        update_res = supabase.table("resumes").update({"is_primary": True}).eq("id", resume_id).execute()
        
        # 3. Update profile's primary_resume_id
        supabase.table("profiles").update({"primary_resume_id": resume_id}).eq("id", user_id).execute()

        return {
            "status": "success",
            "message": "Primary resume updated successfully.",
            "data": update_res.data
        }
    except Exception as e:
        logger.error(f"Error setting primary resume: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{resume_id}")
async def delete_resume(resume_id: str, user_id: str = Query(...)):
    """
    Delete a resume from Supabase Storage and database table.
    """
    try:
        # Find resume record
        res = supabase.table("resumes").select("*").eq("id", resume_id).eq("user_id", user_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Resume not found.")

        target = res.data[0]
        was_primary = target.get("is_primary", False)
        storage_path = target.get("storage_path") or target.get("file_path")

        # Delete from storage
        if storage_path:
            try:
                supabase.storage.from_("resumes").remove([storage_path])
            except Exception as e:
                logger.warning(f"Storage remove warning: {e}")

        # Delete from DB
        supabase.table("resumes").delete().eq("id", resume_id).execute()

        # If it was primary, promote the most recent remaining resume
        if was_primary:
            remaining = supabase.table("resumes").select("id").eq("user_id", user_id).order("created_at", desc=True).limit(1).execute()
            if remaining.data:
                new_primary_id = remaining.data[0]["id"]
                supabase.table("resumes").update({"is_primary": True}).eq("id", new_primary_id).execute()
                supabase.table("profiles").update({"primary_resume_id": new_primary_id}).eq("id", user_id).execute()
            else:
                supabase.table("profiles").update({"primary_resume_id": None}).eq("id", user_id).execute()

        return {
            "status": "success",
            "message": "Resume deleted successfully."
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting resume: {e}")
        raise HTTPException(status_code=500, detail=str(e))
