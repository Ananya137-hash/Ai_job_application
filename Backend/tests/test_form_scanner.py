"""
Test Form Scanner & Field Comparator
=====================================
Tests field extraction rules and profile comparison logic.
"""

import pytest
from app.services.automation.form_scanner import (
    compare_fields_with_profile,
    scan_job_application_form
)


def test_compare_fields_all_present():
    profile = {
        "full_name": "Jane Doe",
        "email": "jane@example.com",
        "phone": "+91 9876543210",
        "location": "Bengaluru, India"
    }
    resume = {"file_path": "user123/resumes/resume.pdf"}
    required = ["Full Name", "Email", "Phone Number", "Resume / CV (Primary Resume)"]

    missing = compare_fields_with_profile(required, profile, resume)
    assert missing == []


def test_compare_fields_missing_phone():
    profile = {
        "full_name": "Jane Doe",
        "email": "jane@example.com",
        "phone": "",  # Empty phone
    }
    resume = {"file_path": "user123/resumes/resume.pdf"}
    required = ["Full Name", "Email", "Phone Number", "Resume / CV (Primary Resume)"]

    missing = compare_fields_with_profile(required, profile, resume)
    assert "Phone Number" in missing
    assert len(missing) == 1


def test_compare_fields_missing_resume():
    profile = {
        "full_name": "Jane Doe",
        "email": "jane@example.com",
        "phone": "+91 9876543210",
    }
    resume = None
    required = ["Full Name", "Email", "Phone Number", "Resume / CV (Primary Resume)"]

    missing = compare_fields_with_profile(required, profile, resume)
    assert "Resume / CV (Primary Resume)" in missing


def test_compare_fields_missing_multiple():
    profile = {}  # completely empty
    resume = None
    required = ["Full Name", "Email", "Phone Number", "Resume / CV (Primary Resume)"]

    missing = compare_fields_with_profile(required, profile, resume)
    assert "Full Name" in missing
    assert "Email Address" in missing
    assert "Phone Number" in missing
    assert "Resume / CV (Primary Resume)" in missing


def test_scan_job_application_form_native_login_wall():
    import asyncio
    res = asyncio.run(scan_job_application_form("https://login.naukri.com/nLogin/Login.php"))
    assert res.get("status") == "needs_review"
    assert res.get("is_native_apply") is True
    assert "preferred to apply manually" in res.get("reason", "").lower()


def test_scan_job_application_form_native_naukri_and_indeed():
    import asyncio
    # Native Naukri job listing
    naukri_res = asyncio.run(scan_job_application_form(
        "https://www.naukri.com/job-listings-full-stack-engineer-accenture-solutions-pvt-ltd-bengaluru-3-to-8-years-051026938008",
        platform="naukri"
    ))
    assert naukri_res.get("status") == "needs_review"
    assert naukri_res.get("is_native_apply") is True
    assert "requests are blocked or portal requires personal login" in naukri_res.get("reason", "").lower()

    # Native Indeed job listing
    indeed_res = asyncio.run(scan_job_application_form(
        "https://www.indeed.com/viewjob?jk=71829abcde12345",
        platform="indeed"
    ))
    assert indeed_res.get("status") == "needs_review"
    assert indeed_res.get("is_native_apply") is True
    assert "preferred to apply manually" in indeed_res.get("reason", "").lower()


def test_calculate_profile_score():
    from app.services.ai_extractor import calculate_profile_score

    # Empty profile
    assert calculate_profile_score({}) == 0

    # Contact only (20 points max: 4 fields * 5)
    contact_only = {
        "full_name": "Jane Doe",
        "email": "jane@example.com",
        "phone": "+91 9876543210",
        "location": "Bengaluru, India"
    }
    assert calculate_profile_score(contact_only) == 20

    # Complete 100-point candidate profile
    full_profile = {
        "full_name": "Jane Doe",
        "email": "jane@example.com",
        "phone": "+91 9876543210",
        "location": "Bengaluru, India",
        "primary_resume_id": "resume-uuid-123",
        "skills": ["React", "Node.js", "Python", "FastAPI"],
        "headline": "Senior Full Stack Engineer",
        "summary": "Experienced full stack engineer specializing in AI workflows and scalable web apps.",
        "experience_json": [{"company": "Tech Corp", "role": "Senior Engineer"}],
        "education_json": [{"school": "Tech University", "degree": "B.Tech"}],
        "linkedin_url": "https://linkedin.com/in/janedoe"
    }
    assert calculate_profile_score(full_profile) == 100

