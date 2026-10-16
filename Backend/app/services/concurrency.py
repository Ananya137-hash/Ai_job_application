"""
Concurrency Manager Service
===========================
Provides robust concurrency control for cloud browser automation tasks:
- Per-User Concurrency: Strictly 1 browser task active at a time per user to
  prevent a single candidate from launching multiple simultaneous browser tasks.
- Global Concurrency: Limits concurrent cloud browser sessions server-wide
  (default: 3-5) to avoid exhausting server resources or Browserbase quotas.
"""

import os
import asyncio
import logging
from typing import Dict, Set
from contextlib import asynccontextmanager

logger = logging.getLogger("applibot-backend.concurrency")

DEFAULT_MAX_GLOBAL_CONCURRENCY = 3


class ConcurrencyManager:
    def __init__(self, max_global: int = DEFAULT_MAX_GLOBAL_CONCURRENCY):
        self.max_global = int(os.getenv("MAX_CONCURRENT_BROWSERS", str(max_global)))
        self._global_semaphore = asyncio.Semaphore(self.max_global)
        self._user_locks: Dict[str, asyncio.Lock] = {}
        self._active_users: Set[str] = set()
        self._master_lock = asyncio.Lock()

    async def _get_user_lock(self, user_id: str) -> asyncio.Lock:
        """Fetch or create a dedicated asyncio.Lock for a specific user."""
        async with self._master_lock:
            if user_id not in self._user_locks:
                self._user_locks[user_id] = asyncio.Lock()
            return self._user_locks[user_id]

    @asynccontextmanager
    async def user_browser_lock(self, user_id: str):
        """
        Context manager that guarantees:
        1. Only 1 browser automation task runs at a time for this user.
        2. Global server-wide cloud browser concurrency limit is strictly enforced.
        """
        user_lock = await self._get_user_lock(user_id)

        logger.info(f"[Concurrency] User {user_id} waiting for per-user browser lock...")
        async with user_lock:
            logger.info(
                f"[Concurrency] User {user_id} acquired user lock. Waiting for global slot (max: {self.max_global})..."
            )
            async with self._global_semaphore:
                async with self._master_lock:
                    self._active_users.add(user_id)
                logger.info(
                    f"[Concurrency] User {user_id} entered browser execution slot. Active users running browser: {len(self._active_users)}"
                )
                try:
                    yield
                finally:
                    async with self._master_lock:
                        self._active_users.discard(user_id)
                    logger.info(
                        f"[Concurrency] User {user_id} released browser execution slot. Remaining active: {len(self._active_users)}"
                    )

    def is_user_busy(self, user_id: str) -> bool:
        """Returns True if the user currently has an active browser session running."""
        return user_id in self._active_users

    def active_user_count(self) -> int:
        """Returns current number of users with active browser sessions."""
        return len(self._active_users)


# Global singleton instance
concurrency_manager = ConcurrencyManager()
