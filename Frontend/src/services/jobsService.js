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
      const detail = errBody.detail || 'Service is temporarily busy. Please retry after some time.'
      throw new Error(detail)
    }

    const json = await resp.json()
    const jobs = json.data?.jobs || []
    const lastFetchedAt = json.data?.last_fetched_at || new Date().toISOString()
    const fromCache = json.data?.from_cache || false

    return { jobs, fromCache, isFallback: false, lastFetchedAt, warning: json.warning }
  } catch (err) {
    console.error('Error fetching jobs from backend:', err)

    const friendlyError =
      err.message?.toLowerCase().includes('retry after')
        ? err.message
        : 'Service is temporarily busy. Please retry after some time.'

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
        error: friendlyError,
      }
    } catch (fallbackDbErr) {
      return {
        jobs: [],
        fromCache: false,
        isFallback: true,
        lastFetchedAt: null,
        error: friendlyError,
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
// Fetch saved jobs (enriched with latest application status from applications table)
// ─────────────────────────────────────────────────────────────────────────────
export async function getSavedJobs(userId) {
  if (!userId) return []
  try {
    // 1. Fetch saved jobs from jobs table
    const { data: savedJobs, error: jobsError } = await supabase
      .from('jobs')
      .select('*')
      .eq('user_id', userId)
      .eq('saved_status', true)
      .order('match_score', { ascending: false })

    if (jobsError) throw jobsError
    if (!savedJobs || savedJobs.length === 0) return []

    // 2. Fetch all applications for this user to enrich saved jobs with real status
    const { data: applications, error: appError } = await supabase
      .from('applications')
      .select('job_id, status, apply_method, applied_at, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (appError) {
      console.warn('Could not fetch applications for saved jobs enrichment:', appError)
      return savedJobs
    }

    // 3. Build a map of job_id → latest application record
    const appMap = {}
    for (const app of (applications || [])) {
      // Keep only the first (most recent) application per job_id
      if (app.job_id && !appMap[app.job_id]) {
        appMap[app.job_id] = app
      }
    }

    // 4. Merge application status onto each saved job
    const enrichedJobs = savedJobs.map((job) => {
      const latestApp = appMap[job.id]
      if (latestApp) {
        return {
          ...job,
          applied_status: true,
          application_status: latestApp.status,
          apply_method: latestApp.apply_method,
          applied_at: latestApp.applied_at,
        }
      }
      return job
    })

    return enrichedJobs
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

// ─────────────────────────────────────────────────────────────────────────────
// Resilient Backend Fetch Helper (handles Windows IPv6 localhost vs 127.0.0.1)
// ─────────────────────────────────────────────────────────────────────────────
async function _fetchBackend(path, options = {}) {
  try {
    return await fetch(`${BACKEND_URL}${path}`, options)
  } catch (err) {
    if (BACKEND_URL.includes('localhost:8000')) {
      const fallbackUrl = BACKEND_URL.replace('localhost:8000', '127.0.0.1:8000')
      return await fetch(`${fallbackUrl}${path}`, options)
    }
    throw err
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Job Application Automation APIs (AI Auto-Apply & FastAPI BackgroundTasks)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Queue an application for automated AI submission via FastAPI BackgroundTasks and Browserbase.
 */
export async function queueAutoApply(jobId, userId) {
  if (!jobId) return { success: false, error: 'Job ID is required' }
  try {
    const token = await _getAccessToken()
    if (!token) throw new Error('Authentication required. Please sign in.')

    const resp = await _fetchBackend('/api/applications/queue', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ job_id: jobId, apply_method: 'auto' }),
    })

    const data = await resp.json()
    if (!resp.ok) {
      return { success: false, error: data.detail || 'Failed to queue application', status: resp.status }
    }

    if (data.status === 'missing_info' || data.data?.status === 'missing_info') {
      return {
        success: false,
        status: 'missing_info',
        missing_fields: data.data?.missing_fields || data.missing_fields || [],
        application_id: data.data?.application_id || data.application_id,
        message: data.message,
        data: data.data
      }
    }

    if (data.status === 'needs_review' || data.data?.status === 'needs_review') {
      return {
        success: false,
        status: 'needs_review',
        application_id: data.data?.application_id || data.application_id,
        reason: data.data?.reason || data.message || 'Portal requires personal login or verification.',
        message: data.message,
        data: data.data
      }
    }

    return { success: true, data: data.data }
  } catch (err) {
    console.error('queueAutoApply error:', err)
    return { success: false, error: err.message }
  }
}

/**
 * Save missing candidate fields directly to database and resume/submit application.
 */
export async function saveMissingFieldsAndResume(applicationId, fieldsData) {
  if (!applicationId) return { success: false, error: 'Application ID is required' }
  try {
    const token = await _getAccessToken()
    if (!token) throw new Error('Authentication required')

    const resp = await _fetchBackend(`/api/applications/${applicationId}/complete-missing`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ fields_data: fieldsData }),
    })
    const data = await resp.json()
    if (!resp.ok) {
      return { success: false, error: data.detail || 'Failed to save information and resume' }
    }
    return { success: true, message: data.message, data: data.data }
  } catch (err) {
    console.error('saveMissingFieldsAndResume error:', err)
    return { success: false, error: err.message }
  }
}

/**
 * Record a manual application when user opens the external URL in a new tab.
 */
export async function recordManualApply(jobId, userId) {
  if (!jobId) return { success: false }
  try {
    const token = await _getAccessToken()
    if (token) {
      const resp = await _fetchBackend('/api/applications/manual', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ job_id: jobId }),
      })
      if (resp.ok) return { success: true }
    }
  } catch (err) {
    console.warn('Backend manual apply record failed, falling back to direct Supabase:', err)
  }

  // Fallback to Supabase direct
  const now = new Date().toISOString()
  await supabase.from('jobs').update({ applied_status: true }).eq('id', jobId)
  if (userId) {
    await supabase.from('applications').insert({
      user_id: userId,
      job_id: jobId,
      status: 'applied',
      apply_method: 'manual',
      applied_at: now,
      notes: JSON.stringify({ method: 'manual', applied_at: now }),
    })
  }
  return { success: true }
}

/**
 * Fetch current hourly rate limit for AI auto-apply (3 jobs/hour).
 */
export async function getAutoApplyRateLimit() {
  try {
    const token = await _getAccessToken()
    if (!token) return { limit: 3, used: 0, remaining: 3, allowed: true }

    const resp = await _fetchBackend('/api/applications/rate-limit', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (resp.ok) {
      const json = await resp.json()
      return json.data || { limit: 3, used: 0, remaining: 3, allowed: true }
    }
  } catch (err) {
    console.warn('Error fetching rate limit:', err)
  }
  return { limit: 3, used: 0, remaining: 3, allowed: true }
}

/**
 * Fetch any applications blocked because of missing profile information.
 */
export async function getMissingInfoApplications() {
  try {
    const token = await _getAccessToken()
    if (!token) return []

    const resp = await _fetchBackend('/api/applications/missing-info', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (resp.ok) {
      const json = await resp.json()
      return json.data || []
    }
  } catch (err) {
    console.warn('Error fetching missing info applications:', err)
  }
  return []
}

/**
 * Resume auto-apply task after user completes missing profile fields.
 */
export async function resumeApplication(applicationId) {
  if (!applicationId) return { success: false }
  try {
    const token = await _getAccessToken()
    if (!token) throw new Error('Authentication required')

    const resp = await _fetchBackend(`/api/applications/${applicationId}/resume`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
    const data = await resp.json()
    if (!resp.ok) {
      return { success: false, error: data.detail || 'Failed to resume application' }
    }
    return { success: true, message: data.message }
  } catch (err) {
    console.error('resumeApplication error:', err)
    return { success: false, error: err.message }
  }
}

/**
 * List all tracked applications for user with status and Browserbase session IDs.
 */
export async function getUserApplications() {
  try {
    const token = await _getAccessToken()
    if (!token) return []

    const resp = await _fetchBackend('/api/applications', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (resp.ok) {
      const json = await resp.json()
      return json.data || []
    }
  } catch (err) {
    console.warn('Error getting user applications from backend:', err)
  }
  return []
}
