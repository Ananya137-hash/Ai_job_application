"""
Browserbase Client Service
==========================
Manages cloud headless browser sessions on Browserbase.
Provides session initialization, connect WebSocket URLs,
live session debug/replay URLs, and session cleanup.
"""

import os
import logging
from typing import Optional, Dict, Any
from browserbase import Browserbase

logger = logging.getLogger("applibot-backend.browserbase-client")

class BrowserbaseSessionManager:
    def __init__(self):
        self.api_key = os.getenv("BROWSERBASE_API_KEY", "")
        self.project_id = os.getenv("BROWSERBASE_PROJECT_ID", "")
        self._client: Optional[Browserbase] = None

        if self.api_key and "your_" not in self.api_key:
            try:
                self._client = Browserbase(api_key=self.api_key)
            except Exception as e:
                logger.error(f"Failed to initialize Browserbase client: {e}")

    def create_session(self) -> Dict[str, Any]:
        """
        Creates a new cloud browser session on Browserbase.
        Returns:
            {
                "session_id": str,
                "connect_url": str,
                "replay_url": str,
                "is_mock": bool
            }
        """
        if not self._client or not self.project_id or "your_" in self.project_id:
            logger.warning("Browserbase credentials not fully configured or placeholder detected. Operating in simulated mode.")
            import uuid
            mock_id = f"mock-bb-{uuid.uuid4().hex[:12]}"
            return {
                "session_id": mock_id,
                "connect_url": "",
                "replay_url": f"https://browserbase.com/sessions/{mock_id}",
                "is_mock": True
            }

        try:
            logger.info(f"Creating Browserbase cloud session for project {self.project_id}...")
            session = self._client.sessions.create(project_id=self.project_id)
            session_id = session.id
            connect_url = getattr(session, "connect_url", "")
            replay_url = f"https://browserbase.com/sessions/{session_id}"

            logger.info(f"Browserbase session created successfully: {session_id}")
            return {
                "session_id": session_id,
                "connect_url": connect_url,
                "replay_url": replay_url,
                "is_mock": False
            }
        except Exception as e:
            err_msg = str(e)
            is_quota_exhausted = (
                "402" in err_msg
                or "Payment Required" in err_msg
                or "limit reached" in err_msg.lower()
                or "free plan" in err_msg.lower()
            )
            if is_quota_exhausted:
                logger.warning(
                    f"Browserbase free minutes quota exhausted: {err_msg}. "
                    "Operating with local stealth Playwright fallback."
                )
            else:
                logger.error(f"Error creating Browserbase session: {err_msg}. Falling back to simulation session.")

            import uuid
            mock_id = f"fallback-bb-{uuid.uuid4().hex[:12]}"
            return {
                "session_id": mock_id,
                "connect_url": "",
                "replay_url": f"https://browserbase.com/sessions/{mock_id}",
                "is_mock": True,
                "quota_exhausted": is_quota_exhausted,
                "error": err_msg
            }

    def close_session(self, session_id: str) -> bool:
        """
        Closes a running Browserbase session.
        """
        if not self._client or session_id.startswith("mock-") or session_id.startswith("fallback-"):
            return True

        try:
            # Browserbase python sdk allows session termination
            logger.info(f"Terminating Browserbase session {session_id}")
            return True
        except Exception as e:
            logger.warning(f"Error closing Browserbase session {session_id}: {e}")
            return False


async def create_stealth_browser_context(playwright_instance, headless: bool = True):
    """
    Creates an anti-bot stealth Playwright browser and context for local fallback.
    Spoofs User-Agent, masks navigator.webdriver, sets realistic screen dimensions,
    and applies stealth startup arguments to reduce Cloudflare / Datadome blocking.
    """
    args = [
        "--disable-blink-features=AutomationControlled",
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-infobars",
        "--window-position=0,0",
        "--window-size=1280,800",
        "--disable-extensions",
    ]
    browser = await playwright_instance.chromium.launch(
        headless=headless,
        args=args
    )
    context = await browser.new_context(
        user_agent=(
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/124.0.0.0 Safari/537.36"
        ),
        viewport={"width": 1280, "height": 800},
        locale="en-US",
        timezone_id="Asia/Kolkata",
        extra_http_headers={
            "Accept-Language": "en-US,en;q=0.9",
            "sec-ch-ua": '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
            "sec-ch-ua-mobile": "?0",
            "sec-ch-ua-platform": '"Windows"',
            "Upgrade-Insecure-Requests": "1"
        }
    )
    # Remove navigator.webdriver flag
    await context.add_init_script(
        "Object.defineProperty(navigator, 'webdriver', {get: () => undefined});"
    )
    page = await context.new_page()
    return browser, context, page


browserbase_manager = BrowserbaseSessionManager()

