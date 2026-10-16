"""
Platform Detector Service
=========================
Detects the target job board or Applicant Tracking System (ATS) platform
based on the job posting URL and optional platform hints.
"""

from typing import Optional
from urllib.parse import urlparse
import logging

logger = logging.getLogger("applibot-backend.platform-detector")

def detect_job_platform(url: Optional[str] = None, platform_hint: Optional[str] = None) -> str:
    """
    Detect the job platform/ATS from URL and/or platform hint.
    Returns normalized lowercase platform key:
    - 'greenhouse'
    - 'indeed'
    - 'naukri'
    - 'glassdoor'
    - 'lever'
    - 'workable'
    - 'other'
    """
    if platform_hint:
        hint_clean = str(platform_hint).strip().lower()
        if "greenhouse" in hint_clean:
            return "greenhouse"
        if "indeed" in hint_clean:
            return "indeed"
        if "naukri" in hint_clean:
            return "naukri"
        if "glassdoor" in hint_clean:
            return "glassdoor"
        if "lever" in hint_clean:
            return "lever"
        if "workable" in hint_clean:
            return "workable"

    if not url:
        return "other"

    try:
        parsed = urlparse(url)
        hostname = (parsed.hostname or "").lower()

        if "greenhouse.io" in hostname:
            return "greenhouse"
        if "indeed." in hostname:
            return "indeed"
        if "naukri." in hostname:
            return "naukri"
        if "glassdoor." in hostname:
            return "glassdoor"
        if "lever.co" in hostname:
            return "lever"
        if "workable.com" in hostname:
            return "workable"

    except Exception as e:
        logger.warning(f"Error parsing job URL '{url}': {e}")

    return "other"
