"""
Generic ATS & Job Portal Adapter
================================
Flexible, AI-assisted form filler for general job application platforms
(Indeed, Naukri, Glassdoor, and custom company ATS portals) using Playwright.
Includes Navigation Resolver to traverse aggregator landing pages,
detect native login walls, and verify form submission.
"""

import os
import re
import logging
from typing import Dict, Any, Optional
from playwright.async_api import Page

logger = logging.getLogger("applibot-backend.generic-adapter")

KNOWN_LOGIN_DOMAINS = [
    "login.naukri.com",
    "naukri.com/nlogin",
    "naukri.com/registration",
    "secure.indeed.com",
    "indeed.com/account",
    "glassdoor.com/profile/login",
    "glassdoor.com/member/login",
    "accounts.google.com",
    "linkedin.com/login",
    "linkedin.com/checkpoint",
]

APPLY_BUTTON_SELECTORS = [
    "a:has-text('Apply on company site')",
    "button:has-text('Apply on company site')",
    "a:has-text('Apply on company website')",
    "button:has-text('Apply on company website')",
    "a:has-text('Apply on employer site')",
    "button:has-text('Apply on employer site')",
    "a:has-text('Apply Now')",
    "button:has-text('Apply Now')",
    "a:has-text('Apply directly')",
    "button:has-text('Apply directly')",
    "a[href*='apply']",
    "button[id*='apply']",
    "button.apply-button",
    "#apply-button",
    ".apply-button"
]


def is_login_wall(url: str) -> bool:
    """Checks whether the current URL represents a candidate personal login wall."""
    url_lower = (url or "").lower()
    return any(domain in url_lower for domain in KNOWN_LOGIN_DOMAINS)


async def resolve_application_page(page: Page, job_url: str) -> Dict[str, Any]:
    """
    Navigates to job posting and traverses apply buttons to reach the actual
    application form or external ATS redirect (Greenhouse, Lever, Workday, etc.).
    Detects personal login walls and native aggregator gates.
    """
    logger.info(f"[Resolver] Navigating to job posting: {job_url}")
    status_code = 200
    try:
        resp = await page.goto(job_url, timeout=45000, wait_until="domcontentloaded")
        if resp:
            status_code = resp.status
    except Exception as e:
        logger.warning(f"[Resolver] Initial navigation error: {e}")
        return {
            "page": page,
            "status": "needs_review",
            "reason": "May be requests are blocked or portal requires personal login — preferred to apply manually.",
            "is_native_apply": True
        }

    await page.wait_for_timeout(2500)

    # 1. Anti-bot block detection (HTTP 401, 403, 429, Cloudflare/Akamai challenge)
    title = ""
    try:
        title = (await page.title() or "").lower()
    except Exception:
        pass

    is_blocked = (
        status_code in [401, 403, 429] or
        "access denied" in title or
        "just a moment" in title or
        "attention required" in title or
        "security check" in title or
        "cloudflare" in title or
        "blocked" in title
    )
    if is_blocked:
        logger.warning(f"[Resolver] Page navigation blocked (HTTP {status_code}, title='{title}') at: {page.url}")
        return {
            "page": page,
            "status": "needs_review",
            "reason": "May be requests are blocked or portal requires personal login — preferred to apply manually.",
            "is_native_apply": True
        }

    # 2. Immediate Login Wall & Native Portal Check
    from app.services.automation.form_scanner import is_native_job_board
    if is_login_wall(page.url) or is_native_job_board(page.url):
        logger.info(f"[Resolver] Hit candidate login wall or native portal at: {page.url}")
        return {
            "page": page,
            "status": "needs_review",
            "reason": "May be requests are blocked or portal requires personal login — preferred to apply manually.",
            "is_native_apply": True
        }

    # 3. Check if already on an application form (>= 3 inputs)
    try:
        inputs = await page.query_selector_all("input:not([type='hidden']), textarea, select")
        if len(inputs) >= 3:
            logger.info(f"[Resolver] Application form detected directly on landing page ({len(inputs)} fields).")
            return {"page": page, "status": "ready", "is_native_apply": False}
    except Exception:
        pass

    # 4. Search and click external apply buttons (e.g. "Apply on company site")
    for sel in APPLY_BUTTON_SELECTORS:
        try:
            btn = await page.query_selector(sel)
            if btn and await btn.is_visible():
                btn_text = ((await btn.inner_text()) or "").strip()
                logger.info(f"[Resolver] Found apply button '{btn_text}' using selector '{sel}'. Clicking...")

                # Detect if button is native Easy Apply on Naukri/Indeed without external redirect
                if "easy apply" in btn_text.lower() and any(p in page.url.lower() for p in ["naukri.com", "indeed.com"]):
                    return {
                        "page": page,
                        "status": "needs_review",
                        "reason": "May be requests are blocked or portal requires personal login — preferred to apply manually.",
                        "is_native_apply": True
                    }

                # Try clicking with popup listener
                try:
                    async with page.context.expect_page(timeout=5000) as new_page_info:
                        await btn.click()
                    new_page = await new_page_info.value
                    await new_page.wait_for_load_state("domcontentloaded")
                    await new_page.wait_for_timeout(2000)

                    if is_login_wall(new_page.url) or is_native_job_board(new_page.url):
                        return {
                            "page": new_page,
                            "status": "needs_review",
                            "reason": "May be requests are blocked or portal requires personal login — preferred to apply manually.",
                            "is_native_apply": True
                        }

                    logger.info(f"[Resolver] Successfully traversed to external ATS page: {new_page.url}")
                    return {"page": new_page, "status": "ready", "is_native_apply": False}

                except Exception:
                    # Traversed in same tab
                    await page.wait_for_load_state("domcontentloaded")
                    await page.wait_for_timeout(2000)

                    if is_login_wall(page.url) or is_native_job_board(page.url):
                        return {
                            "page": page,
                            "status": "needs_review",
                            "reason": "May be requests are blocked or portal requires personal login — preferred to apply manually.",
                            "is_native_apply": True
                        }

                    return {"page": page, "status": "ready", "is_native_apply": False}
        except Exception as e:
            logger.debug(f"[Resolver] Selector '{sel}' check note: {e}")

    # Fallback: Treat current page as ready for scanning
    return {"page": page, "status": "ready", "is_native_apply": False}


async def apply_generic_platform(
    page: Page,
    job_url: str,
    user_profile: Dict[str, Any],
    resume_file_path: Optional[str] = None
) -> Dict[str, Any]:
    """
    Automates generic application form submission across Indeed, Naukri,
    Glassdoor, and custom portal forms.
    Uses Navigation Resolver to navigate to the actual form.
    """
    # 1. Resolve application form page
    resolve_res = await resolve_application_page(page, job_url)
    target_page: Page = resolve_res.get("page", page)

    if resolve_res.get("status") == "needs_review":
        return {
            "success": False,
            "needs_review": True,
            "reason": resolve_res.get("reason", "Portal requires manual candidate login."),
            "error": resolve_res.get("reason"),
            "is_native_apply": resolve_res.get("is_native_apply", False)
        }

    full_name = user_profile.get("full_name", "").strip()
    email = user_profile.get("email", "").strip()
    phone = user_profile.get("phone", "").strip()
    location = user_profile.get("location", "").strip()

    # 2. Fill Name
    try:
        name_input = await target_page.query_selector(
            "input[name*='name'], input[id*='name'], input[placeholder*='Name']"
        )
        if name_input and await name_input.is_visible():
            await name_input.fill(full_name)
    except Exception as e:
        logger.debug(f"Name input fill note: {e}")

    # 3. Fill Email
    try:
        email_input = await target_page.query_selector(
            "input[type='email'], input[name*='email'], input[id*='email']"
        )
        if email_input and await email_input.is_visible():
            await email_input.fill(email)
    except Exception as e:
        logger.debug(f"Email input fill note: {e}")

    # 4. Fill Phone
    try:
        if phone:
            phone_input = await target_page.query_selector(
                "input[type='tel'], input[name*='phone'], input[name*='mobile'], input[id*='phone']"
            )
            if phone_input and await phone_input.is_visible():
                await phone_input.fill(phone)
    except Exception as e:
        logger.debug(f"Phone input fill note: {e}")

    # 5. Fill Location
    try:
        if location:
            loc_input = await target_page.query_selector(
                "input[name*='location'], input[name*='city'], input[id*='location']"
            )
            if loc_input and await loc_input.is_visible():
                await loc_input.fill(location)
    except Exception:
        pass

    # 6. Attach Resume
    resume_attached = False
    if resume_file_path and os.path.exists(resume_file_path):
        try:
            file_input = await target_page.query_selector("input[type='file']")
            if file_input:
                await file_input.set_input_files(resume_file_path)
                resume_attached = True
                logger.info("Resume successfully attached to generic application form.")
        except Exception as e:
            logger.warning(f"Error attaching resume to generic application form: {e}")

    # 7. Click Submit / Continue
    submit_clicked = False
    try:
        submit_btn = await target_page.query_selector(
            "button[type='submit'], input[type='submit'], button:has-text('Submit'), button:has-text('Apply'), button:has-text('Submit Application')"
        )
        if submit_btn and await submit_btn.is_visible():
            logger.info("Clicking generic submit/apply button...")
            await submit_btn.click()
            submit_clicked = True
            await target_page.wait_for_timeout(3500)
    except Exception as e:
        logger.warning(f"Submit click note: {e}")

    # 8. Verify Submission State
    try:
        page_content = ((await target_page.content()) or "").lower()
        success_phrases = [
            "thank you", "application submitted", "received your application",
            "successfully submitted", "successfully applied", "your application has been sent"
        ]
        has_success = any(phrase in page_content for phrase in success_phrases)

        # Check for error banners
        error_phrases = [
            "required field", "fix the following", "recaptcha", "captcha", "security check"
        ]
        has_error = any(phrase in page_content for phrase in error_phrases)

        if has_error and not has_success:
            return {
                "success": False,
                "needs_review": True,
                "reason": "Application form encountered verification/CAPTCHA or required field blockers. Preferred to apply manually.",
                "resume_attached": resume_attached
            }

        if has_success or submit_clicked:
            return {
                "success": True,
                "needs_review": False,
                "resume_attached": resume_attached,
                "full_name": full_name,
                "email": email
            }
    except Exception as e:
        logger.debug(f"Submission verification note: {e}")

    return {
        "success": submit_clicked,
        "needs_review": not submit_clicked,
        "reason": "Could not verify application submission button. Preferred to apply manually." if not submit_clicked else None,
        "resume_attached": resume_attached,
        "full_name": full_name,
        "email": email
    }

