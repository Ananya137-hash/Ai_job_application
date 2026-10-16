"""
Periodic Job Scheduler Service
==============================
Provides automated periodic job fetching and database maintenance (every 5-6 hours)
using native FastAPI async background loop — fully independent of external crons or Inngest:
- Retention: Cleans up jobs older than 24 hours.
- Freshness: Refreshes cached job listings for active candidate profiles every 5-6 hours.
"""

import asyncio
import logging
from datetime import datetime, timezone, timedelta
from app.database import supabase
from app.services.job_search import fetch_and_cache_jobs

logger = logging.getLogger("applibot-backend.periodic-scheduler")

# 5.5 hours interval (in seconds) — exactly within the 5-6 hours window
PERIODIC_INTERVAL_SECONDS = 5.5 * 3600


async def periodic_job_fetch_loop():
    """
    Background loop running every 5-6 hours inside FastAPI lifespan.
    Purges stale job records (>24h) and updates job caches for candidates.
    """
    logger.info(
        f"[Periodic Scheduler] Starting periodic job search loop (interval: {PERIODIC_INTERVAL_SECONDS / 3600:.1f} hours)"
    )

    while True:
        try:
            # Wait for next interval
            await asyncio.sleep(PERIODIC_INTERVAL_SECONDS)
            logger.info("[Periodic Scheduler] Triggering 5-6 hour periodic job sync & retention sweep...")

            # 1. Purge stale jobs (> 24 hours old) from Supabase
            retention_cutoff = (datetime.now(timezone.utc) - timedelta(hours=24)).isoformat()
            try:
                supabase.table("jobs").delete().lt("fetched_at", retention_cutoff).execute()
                logger.info("[Periodic Scheduler] Successfully purged job listings older than 24 hours")
            except Exception as pe:
                logger.warning(f"[Periodic Scheduler] Stale jobs purge warning: {pe}")

            # 2. Refresh jobs for active candidates whose cache is older than 6 hours
            try:
                six_hours_ago = (datetime.now(timezone.utc) - timedelta(hours=6)).isoformat()
                profiles_res = (
                    supabase.table("profiles")
                    .select("id, skills, preferred_location, job_categories, experience_years")
                    .limit(25)
                    .execute()
                )
                profiles = profiles_res.data or []

                for prof in profiles:
                    u_id = prof.get("id")
                    if not u_id:
                        continue

                    # Check newest fetched job for candidate
                    latest_job_res = (
                        supabase.table("jobs")
                        .select("fetched_at")
                        .eq("user_id", u_id)
                        .order("fetched_at", desc=True)
                        .limit(1)
                        .execute()
                    )

                    needs_sync = False
                    if not latest_job_res.data:
                        needs_sync = True
                    else:
                        latest_fetched_at = latest_job_res.data[0].get("fetched_at")
                        if not latest_fetched_at or latest_fetched_at < six_hours_ago:
                            needs_sync = True

                    if needs_sync:
                        logger.info(f"[Periodic Scheduler] Refreshing jobs cache for candidate {u_id}")
                        await fetch_and_cache_jobs(
                            supabase_client=supabase,
                            user_id=u_id,
                            profile=prof,
                            force_refresh=False
                        )
            except Exception as ue:
                logger.warning(f"[Periodic Scheduler] Periodic candidate job sync warning: {ue}")

        except asyncio.CancelledError:
            logger.info("[Periodic Scheduler] Background periodic loop cancelled gracefully.")
            break
        except Exception as e:
            logger.error(f"[Periodic Scheduler] Unexpected loop exception: {e}", exc_info=True)
            # Sleep 1 minute before retrying after unexpected failure
            await asyncio.sleep(60)
