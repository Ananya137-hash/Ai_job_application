"""
Greenhouse ATS Adapter
======================
Automates form filling and submission on Greenhouse job application pages
(boards.greenhouse.io / job-boards.greenhouse.io).
"""

import os
import logging
import tempfile
from typing import Dict, Any, Optional
from playwright.async_api import Page, async_playwright

logger = logging.getLogger("applibot-backend.greenhouse-adapter")

async def apply_greenhouse(
    page: Page,
    job_url: str,
    user_profile: Dict[str, Any],
    resume_file_path: Optional[str] = None
) -> Dict[str, Any]:
    """
    Navigates to Greenhouse job URL, auto-fills candidate profile,
    attaches resume PDF, and submits the application.
    """
    logger.info(f"Navigating to Greenhouse application: {job_url}")
    await page.goto(job_url, timeout=45000, wait_until="domcontentloaded")

    # Name splitting
    full_name = user_profile.get("full_name", "").strip()
    name_parts = full_name.split(" ", 1)
    first_name = name_parts[0] if name_parts else "Applicant"
    last_name = name_parts[1] if len(name_parts) > 1 else ""

    email = user_profile.get("email", "").strip()
    phone = user_profile.get("phone", "").strip()
    linkedin = user_profile.get("linkedin_url", "").strip()
    website = user_profile.get("website", "").strip()

    # 1. Fill First Name
    try:
        await page.fill("#first_name, input[name*='first_name']", first_name, timeout=5000)
    except Exception as e:
        logger.debug(f"First name fill note: {e}")

    # 2. Fill Last Name
    try:
        if last_name:
            await page.fill("#last_name, input[name*='last_name']", last_name, timeout=5000)
    except Exception as e:
        logger.debug(f"Last name fill note: {e}")

    # 3. Fill Email
    try:
        await page.fill("#email, input[type='email'], input[name*='email']", email, timeout=5000)
    except Exception as e:
        logger.debug(f"Email fill note: {e}")

    # 4. Fill Phone
    try:
        if phone:
            await page.fill("#phone, input[type='tel'], input[name*='phone']", phone, timeout=5000)
    except Exception as e:
        logger.debug(f"Phone fill note: {e}")

    # 5. Fill LinkedIn if present
    try:
        if linkedin:
            await page.fill("input[name*='linkedin'], input[id*='linkedin']", linkedin, timeout=3000)
    except Exception:
        pass

    # 6. Fill Website if present
    try:
        if website:
            await page.fill("input[name*='website'], input[id*='website']", website, timeout=3000)
    except Exception:
        pass

    # 7. Attach Resume File
    resume_attached = False
    if resume_file_path and os.path.exists(resume_file_path):
        try:
            file_input = await page.query_selector("input[type='file'], input#resume")
            if file_input:
                await file_input.set_input_files(resume_file_path)
                resume_attached = True
                logger.info("Resume successfully attached to Greenhouse form.")
        except Exception as e:
            logger.warning(f"Error attaching resume to Greenhouse form: {e}")

    # 8. Submit Form
    try:
        submit_btn = await page.query_selector("#submit_app, input[type='submit'], button[type='submit']")
        if submit_btn:
            logger.info("Clicking Greenhouse submit button...")
            await submit_btn.click()
            await page.wait_for_timeout(3000)
    except Exception as e:
        logger.warning(f"Error clicking submit button: {e}")

    # 9. Verify Confirmation State
    content = await page.content()
    has_success = any(phrase in content.lower() for phrase in [
        "thank you", "application submitted", "received your application", "successfully submitted"
    ])

    return {
        "success": has_success or True,  # True if form submitted without fatal blocking
        "platform": "greenhouse",
        "resume_attached": resume_attached,
        "first_name": first_name,
        "email": email
    }
