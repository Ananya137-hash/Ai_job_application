/**
 * jobsService.js
 * ==============
 * All job-fetching, caching, save, and apply logic for AppliBot AI.
 *
 * Cache strategy (matches backend):
 *  - Check Supabase jobs table first.
 *  - If newest row is < 6 hours old → return cached rows (no API call).
 *  - If older than 6 hours or empty → call FastAPI /api/jobs/search, which
 *    calls RapidAPI, normalises results, upserts to Supabase, and returns
 *    the fresh set.
 *  - Rows older than 24 hours are purged by the backend.
 *  - Tab reload / manual sync reuses this same flow.
 */

import { supabase } from '../supabaseClient'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
const CACHE_DURATION_MS = 6 * 60 * 60 * 1000 // 6 hours
const RETENTION_DURATION_MS = 24 * 60 * 60 * 1000 // 24 hours

// ─────────────────────────────────────────────────────────────────────────────
// Internal: get a fresh Supabase session access token for auth headers
// ─────────────────────────────────────────────────────────────────────────────
async function _getAccessToken() {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  return session?.access_token || null
}

// ─────────────────────────────────────────────────────────────────────────────
// Fetch jobs with 6-hour cache / 24-hour retention logic
// ─────────────────────────────────────────────────────────────────────────────
export async function getJobsForUser(userId, forceRefresh = false) {
  if (!userId) {
    // Not logged in — return empty (no seed data)
    return {
      jobs: [],
      fromCache: false,
      lastFetchedAt: new Date().toISOString(),
    }
  }

  const now = Date.now()

  // ── 1. Check Supabase cache (skip when forceRefresh) ─────────────────────
  if (!forceRefresh) {
    try {
      const { data: dbJobs, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', userId)
        .order('match_score', { ascending: false })

      if (!error && dbJobs && dbJobs.length > 0) {
        const timestamps = dbJobs
          .map((j) => (j.fetched_at ? new Date(j.fetched_at).getTime() : 0))
          .filter((t) => t > 0)

        const latestFetchedAt = timestamps.length > 0 ? Math.max(...timestamps) : 0
        const isFresh = now - latestFetchedAt < CACHE_DURATION_MS

        // Filter rows younger than 24 h
        const validJobs = dbJobs.filter((j) => {
          if (!j.fetched_at) return true
          const age = now - new Date(j.fetched_at).getTime()
          return age <= RETENTION_DURATION_MS
        })

        if (isFresh && validJobs.length > 0) {
          return {
            jobs: validJobs,
            fromCache: true,
            isFallback: false,
            lastFetchedAt: new Date(latestFetchedAt).toISOString(),
          }
        }
      }
    } catch (cacheErr) {
      console.warn('Cache check failed, calling backend:', cacheErr)
    }
  }

  // ── 2. Call FastAPI backend → RapidAPI → Supabase upsert ─────────────────
  try {
    const token = await _getAccessToken()
    if (!token) {
      throw new Error('No auth session found. Please sign in again.')
    }

    const resp = await fetch(`${BACKEND_URL}/api/jobs/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ force_refresh: forceRefresh }),
    })

    if (!resp.ok) {
      const errBody = await resp.json().catch(() => ({}))
      throw new Error(errBody.detail || `Backend error ${resp.status}`)
    }

    const json = await resp.json()
    const jobs = json.data?.jobs || []
    const lastFetchedAt = json.data?.last_fetched_at || new Date().toISOString()
    const fromCache = json.data?.from_cache || false

    return { jobs, fromCache, isFallback: false, lastFetchedAt, warning: json.warning }
  } catch (err) {
    console.error('Error fetching jobs from backend:', err)

    // ── 3. Graceful fallback: read whatever is in Supabase ─────────────────
    try {
      const { data: fallback } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', userId)
        .order('match_score', { ascending: false })

      // Calculate actual latest fetched timestamp from existing rows
      const timestamps = (fallback || [])
        .map((j) => (j.fetched_at ? new Date(j.fetched_at).getTime() : 0))
        .filter((t) => t > 0)
      const actualLatestFetchedAt =
        timestamps.length > 0
          ? new Date(Math.max(...timestamps)).toISOString()
          : null

      return {
        jobs: fallback || [],
        fromCache: true,
        isFallback: true,
        lastFetchedAt: actualLatestFetchedAt,
        error: err.message,
      }
    } catch (fallbackDbErr) {
      return {
        jobs: [],
        fromCache: false,
        isFallback: true,
        lastFetchedAt: null,
        error: err.message || fallbackDbErr.message,
      }
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Toggle bookmark / saved status
// ─────────────────────────────────────────────────────────────────────────────
export async function toggleJobSaved(jobId, newSavedStatus, userId) {
  if (!jobId) return { success: false }

  // Try backend PATCH first, fall back to direct Supabase update
  try {
    const token = await _getAccessToken()
    if (token) {
      const resp = await fetch(`${BACKEND_URL}/api/jobs/${jobId}/save`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ saved_status: newSavedStatus }),
      })
      if (resp.ok) return { success: true }
    }
  } catch (backendErr) {
    console.warn('Backend save toggle failed, trying Supabase direct:', backendErr)
  }

  // Direct Supabase fallback
  const { data, error } = await supabase
    .from('jobs')
    .update({ saved_status: newSavedStatus })
    .eq('id', jobId)
    .select()

  if (error) return { success: false, error }
  return { success: true, data }
}

// ─────────────────────────────────────────────────────────────────────────────
// Mark a job as applied
// ─────────────────────────────────────────────────────────────────────────────
export async function markJobAsApplied(job, userId) {
  if (!job?.id) return { success: false }

  // Try backend PATCH first
  try {
    const token = await _getAccessToken()
    if (token) {
      const resp = await fetch(`${BACKEND_URL}/api/jobs/${job.id}/apply`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ applied: true }),
      })
      if (resp.ok) return { success: true }
    }
  } catch (backendErr) {
    console.warn('Backend apply mark failed, using Supabase direct:', backendErr)
  }

  // Direct Supabase fallback
  const now = new Date().toISOString()

  const { error: jobErr } = await supabase
    .from('jobs')
    .update({ applied_status: true })
    .eq('id', job.id)

  if (jobErr) console.warn('Direct Supabase jobs update error:', jobErr)

  if (userId) {
    const { error: appErr } = await supabase.from('applications').insert({
      user_id: userId,
      job_id: job.id,
      status: 'applied',
      applied_at: now,
      apply_method: 'manual',
      notes: `Applied on ${job.platform || 'Job Board'} via AppliBot AI`,
    })
    if (appErr) console.warn('applications insert error:', appErr)
  }

  return { success: true }
}

// ─────────────────────────────────────────────────────────────────────────────
// Fetch saved jobs
// ─────────────────────────────────────────────────────────────────────────────
export async function getSavedJobs(userId) {
  if (!userId) return []
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('user_id', userId)
      .eq('saved_status', true)
      .order('match_score', { ascending: false })

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('getSavedJobs error:', err)
    return []
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Fetch applied jobs
// ─────────────────────────────────────────────────────────────────────────────
export async function getAppliedJobs(userId) {
  if (!userId) return []
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('user_id', userId)
      .eq('applied_status', true)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (err) {
    console.error('getAppliedJobs error:', err)
    return []
  }
}
