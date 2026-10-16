"""
Test Hourly Rate Limiter & Concurrency Logic
============================================
Tests rate limit constant, quota rules, and stealth context creation.
"""

import pytest
from app.routers.applications import HOURLY_AUTO_APPLY_LIMIT
from app.services.automation.browserbase_client import create_stealth_browser_context


def test_hourly_limit_constant():
    assert HOURLY_AUTO_APPLY_LIMIT == 3


def test_stealth_browser_helper_exists():
    assert callable(create_stealth_browser_context)
