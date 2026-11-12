const PENDING_STORAGE_KEY = 'applibot_pending_manual_apply'

export const MANUAL_APPLY_PENDING_EVENT = 'applibot:manual-apply-pending'
export const MANUAL_APPLY_CONFIRMED_EVENT = 'applibot:manual-apply-confirmed'
export const JOB_SAVED_EVENT = 'applibot:job-saved'

export function getPendingManualApply() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(PENDING_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.job ? parsed : null
  } catch {
    return null
  }
}

export function markPendingManualApplyLeft() {
  if (typeof window === 'undefined') return
  try {
    const existing = getPendingManualApply()
    if (existing && !existing.hasLeftPortal) {
      window.sessionStorage.setItem(
        PENDING_STORAGE_KEY,
        JSON.stringify({ ...existing, hasLeftPortal: true })
      )
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearPendingManualApply() {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(PENDING_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function startManualApply(job) {
  if (!job) return false
  const jobUrl = job.job_url || job.source_url
  if (!jobUrl) return false

  const payload = {
    job,
    openedAt: Date.now(),
    hasLeftPortal: false,
  }

  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage errors
    }

    window.dispatchEvent(
      new CustomEvent(MANUAL_APPLY_PENDING_EVENT, { detail: payload })
    )

    window.open(jobUrl, '_blank', 'noopener,noreferrer')
  }

  return true
}

