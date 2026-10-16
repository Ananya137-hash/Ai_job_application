"""
Test Navigation Resolver
========================
Tests login wall detection and selector rules for general ATS portals.
"""

import pytest
from app.services.automation.adapters.generic_adapter import (
    is_login_wall,
    KNOWN_LOGIN_DOMAINS,
    APPLY_BUTTON_SELECTORS
)


def test_is_login_wall_detects_naukri_auth():
    assert is_login_wall("https://login.naukri.com/nLogin/Login.php") is True
    assert is_login_wall("https://www.naukri.com/nlogin/login") is True
    assert is_login_wall("https://www.naukri.com/registration/createAccount") is True


def test_is_login_wall_detects_indeed_auth():
    assert is_login_wall("https://secure.indeed.com/account/login") is True
    assert is_login_wall("https://secure.indeed.com/auth") is True


def test_is_login_wall_detects_glassdoor_auth():
    assert is_login_wall("https://www.glassdoor.com/profile/login_input.htm") is True
    assert is_login_wall("https://www.glassdoor.com/member/login") is True


def test_is_login_wall_permits_external_ats_urls():
    assert is_login_wall("https://boards.greenhouse.io/stripe/jobs/12345") is False
    assert is_login_wall("https://jobs.lever.co/figma/67890") is False
    assert is_login_wall("https://myworkdayjobs.com/company/job/111") is False


def test_apply_button_selectors_exist():
    assert len(APPLY_BUTTON_SELECTORS) >= 5
    assert any("Apply on company site" in sel for sel in APPLY_BUTTON_SELECTORS)
    assert any("Apply Now" in sel for sel in APPLY_BUTTON_SELECTORS)
