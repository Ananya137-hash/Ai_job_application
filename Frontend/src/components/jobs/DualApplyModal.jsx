import React, { useState, useEffect } from 'react'
import {
  ExternalLink,
  Sparkles,
  Bot,
  Building2,
  Clock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  X,
  Loader2,
  Zap,
  Edit3
} from 'lucide-react'
import { getPlatformMeta } from '../../lib/platforms'
import {
  queueAutoApply,
  recordManualApply,
  getAutoApplyRateLimit
} from '../../services/jobsService'
import MissingFieldsModal from './MissingFieldsModal'
import { toast } from 'sonner'

export default function DualApplyModal({
  isOpen,
  job,
  onClose,
  onAppliedSuccess
}) {
  const [isSubmittingAuto, setIsSubmittingAuto] = useState(false)
  const [rateLimitInfo, setRateLimitInfo] = useState({ limit: 3, used: 0, remaining: 3, allowed: true })
  const [loadingRateLimit, setLoadingRateLimit] = useState(false)
  const [missingInfoAlert, setMissingInfoAlert] = useState(null)
  const [isManualRecommendOpen, setIsManualRecommendOpen] = useState(false)
  const [manualRecommendReason, setManualRecommendReason] = useState('')
  const [isMissingModalOpen, setIsMissingModalOpen] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setLoadingRateLimit(true)
      getAutoApplyRateLimit()
        .then((info) => setRateLimitInfo(info))
        .finally(() => setLoadingRateLimit(false))
    }
  }, [isOpen])

  if (!isOpen || !job) return null

  const platformMeta = getPlatformMeta(job.platform || job.source_platform)

  const platformName = (job.platform || job.source_platform || '').toLowerCase()
  const targetUrl = (job.job_url || job.source_url || '').toLowerCase()
  const isNativePortal =
    platformName === 'naukri' ||
    platformName === 'indeed' ||
    targetUrl.includes('naukri.com') ||
    targetUrl.includes('indeed.com')

  // ───────────────────────────────────────────────────────────────────────────
  // 1. Manual Apply Path & Recommendation Dialog Trigger
  // ───────────────────────────────────────────────────────────────────────────
  const handleOpenManualRecommendation = () => {
    setManualRecommendReason(
      isNativePortal
        ? `${platformMeta.name} typically requires personal account credentials or two-factor login.`
        : ''
    )
    setIsManualRecommendOpen(true)
  }

  const handleApplyManually = async () => {
    const jobUrl = job.job_url || job.source_url
    if (jobUrl) {
      window.open(jobUrl, '_blank', 'noopener,noreferrer')
    }
    toast.success('Opened job portal in a new tab.')
    try {
      await recordManualApply(job.id, job.user_id)
      if (onAppliedSuccess) onAppliedSuccess(job, 'manual')
    } catch (err) {
      console.warn('Manual apply logging warning:', err)
    }
    setIsManualRecommendOpen(false)
    onClose()
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 2. AI Auto-Apply Path
  // ───────────────────────────────────────────────────────────────────────────
  const handleApplyAutomatically = async () => {
    if (!rateLimitInfo.allowed && rateLimitInfo.remaining === 0) {
      toast.error('Hourly rate limit reached (3 AI applications/hour). Please apply manually or wait.')
      return
    }

    setIsSubmittingAuto(true)
    setMissingInfoAlert(null)

    try {
      const res = await queueAutoApply(job.id, job.user_id)
      if (res.success) {
        toast.success(
          'Added to AI Application Queue! Autopilot is scanning and submitting in the background.',
          { duration: 5000 }
        )
        if (onAppliedSuccess) onAppliedSuccess(job, 'auto')
        onClose()
      } else {
        if (res.status === 429) {
          toast.error(res.error || 'Hourly limit of 3 AI applications reached.')
          setRateLimitInfo((prev) => ({ ...prev, remaining: 0, allowed: false }))
        } else if (res.status === 'missing_info' || (res.missing_fields && res.missing_fields.length > 0)) {
          setMissingInfoAlert({
            missingFields: res.missing_fields || [],
            applicationId: res.application_id,
            message: res.message
          })
          toast.warning('Missing required profile info. Click "Fill Missing Data" to complete.')
        } else if (res.status === 'needs_review' || isNativePortal) {
          setManualRecommendReason(res.reason || 'Portal requires personal login or cloud browser requests are blocked.')
          setIsManualRecommendOpen(true)
          toast.warning('May be requests are blocked or portal requires personal login — preferred to apply manually.')
        } else {
          toast.error(res.error || 'Failed to queue automatic application.')
        }
      }
    } catch (err) {
      if (isNativePortal) {
        setManualRecommendReason('Portal requires personal candidate account login. Headless requests are blocked.')
        setIsManualRecommendOpen(true)
        toast.warning('May be requests are blocked or portal requires personal login — preferred to apply manually.')
      } else {
        toast.error(err.message || 'Error queueing application.')
      }
    } finally {
      setIsSubmittingAuto(false)
    }
  }

  const handleMissingFieldsSaved = async (savedResult) => {
    setMissingInfoAlert(null)
    setIsMissingModalOpen(false)
    if (savedResult?.resumed) {
      toast.success(
        'Added to AI Application Queue! Browserbase is submitting the form in the background.',
        { duration: 5000 }
      )
      if (onAppliedSuccess) onAppliedSuccess(job, 'auto')
      onClose()
    } else {
      // Re-trigger auto apply submission directly with the newly saved database information
      handleApplyAutomatically()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-7 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4/5 h-28 bg-gradient-to-r from-indigo-500/10 via-purple-500/15 to-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-inner">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Choose How to Apply
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select manual submission or let our autonomous AI agent handle it for you.
            </p>
          </div>
        </div>

        {/* Target Job Summary Box */}
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 mb-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h4 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
                {job.title}
              </h4>
              <span
                className={`text-[11px] font-medium px-2 py-0.5 rounded-md border flex items-center gap-1.5 ${platformMeta.badgeClass}`}
              >
                <img
                  src={platformMeta.logo}
                  alt={platformMeta.name}
                  className="w-3 h-3 object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none'
                  }}
                />
                {platformMeta.name}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <span className="flex items-center gap-1 text-slate-300">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                {job.company}
              </span>
              <span>•</span>
              <span className="text-emerald-400 font-medium">{job.salary || 'Competitive'}</span>
              <span>•</span>
              <span className="text-slate-400">{job.location || 'Remote'}</span>
            </div>
          </div>
          {job.match_score && (
            <div className="shrink-0 px-2.5 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold text-center">
              {job.match_score}%<br />
              <span className="text-[10px] font-normal text-indigo-400/80">Match</span>
            </div>
          )}
        </div>

        {/* Missing Profile Info Alert Banner with option to open dialog */}
        {missingInfoAlert && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 mb-5 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-amber-300">
                    Action Required: Missing Information
                  </h4>
                  <button
                    onClick={() => setMissingInfoAlert(null)}
                    className="text-amber-400/60 hover:text-amber-300 text-xs cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
                <p className="text-xs text-amber-200/90 mt-1 leading-relaxed">
                  The employer portal requires the following fields before AI Auto-Apply can submit:
                </p>
                <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                  {missingInfoAlert.missingFields.map((field, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 text-xs font-semibold"
                    >
                      {field}
                    </span>
                  ))}
                </div>
                <div className="mt-3.5 pt-3 border-t border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <span className="text-[11px] text-amber-300/80">
                    Save once to database and reuse directly.
                  </span>
                  <button
                    onClick={() => setIsMissingModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/30 transition-all cursor-pointer shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Fill Missing Data</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Options Grid */}
        <div className="space-y-3.5 mb-6">
          {/* OPTION 1: Apply Automatically using AI Agent */}
          <div
            onClick={!isSubmittingAuto ? handleApplyAutomatically : undefined}
            className={`group relative p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer ${
              rateLimitInfo.remaining === 0
                ? 'bg-slate-950/40 border-slate-800/50 opacity-70 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-950/30 to-purple-950/20 hover:from-indigo-950/50 hover:to-purple-950/40 border-indigo-500/30 hover:border-indigo-500/50 shadow-lg shadow-indigo-950/20'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-indigo-900/40 mt-0.5">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-indigo-200 transition-colors">
                      Apply Automatically using AI Agent
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                      Autopilot
                    </span>
                    {isNativePortal && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-semibold">
                        Manual Preferred
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Browserbase cloud browser + Stagehand detects form fields, auto-fills using your profile, attaches your primary resume, and submits in the background.
                  </p>
                </div>
              </div>
            </div>

            {/* Hourly Rate Limit Notice */}
            <div className="mt-3.5 pt-3 border-t border-indigo-500/15 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>Rate limit: <strong>3 AI jobs / hour</strong></span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md font-medium text-[11px] ${
                  rateLimitInfo.remaining > 0
                    ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                    : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                }`}
              >
                {rateLimitInfo.remaining} / {rateLimitInfo.limit} remaining this hour
              </span>
            </div>

            {isSubmittingAuto && (
              <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs rounded-2xl flex items-center justify-center gap-2 text-indigo-300 text-sm font-medium">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Queueing application with AI Agent...</span>
              </div>
            )}
          </div>

          {/* OPTION 2: Apply Manually */}
          <div
            onClick={handleOpenManualRecommendation}
            className="group p-4 sm:p-5 rounded-2xl bg-slate-950/60 hover:bg-slate-950/90 border border-slate-800/80 hover:border-slate-700 transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center text-slate-300 shrink-0 mt-0.5 group-hover:text-white transition-colors">
                <ExternalLink className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm sm:text-base font-semibold text-slate-200 group-hover:text-white transition-colors">
                    Apply Manually
                  </h4>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    Opens external tab
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Navigate directly to {platformMeta.name} in a new tab. You complete and submit the form manually at your own pace.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info note */}
        <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-4">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Safe & private: Session ID saved for review</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* Recommendation Dialog: Shown when clicking to apply manually  */}
      {/* ───────────────────────────────────────────────────────────── */}
      {isManualRecommendOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/85 backdrop-blur-md transition-opacity animate-in fade-in"
            onClick={() => setIsManualRecommendOpen(false)}
          />

          {/* Dialog Card */}
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-7 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
            {/* Ambient Warm Amber Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-28 bg-gradient-to-r from-amber-500/15 via-yellow-500/20 to-amber-500/15 rounded-full blur-3xl pointer-events-none" />

            {/* Close Button */}
            <button
              onClick={() => setIsManualRecommendOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Dialog Header */}
            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Manual Apply Recommended
                </h3>
                <p className="text-xs text-amber-300/80 mt-0.5">
                  Recommendation for {platformMeta.name} Application
                </p>
              </div>
            </div>

            {/* Target Job Info Box */}
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 mb-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-slate-100 truncate">
                  {job.title}
                </h4>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                  <span>{job.company}</span>
                  <span>•</span>
                  <span>{job.location || 'Remote'}</span>
                </div>
              </div>
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border flex items-center gap-1.5 shrink-0 ${platformMeta.badgeClass}`}
              >
                <img
                  src={platformMeta.logo}
                  alt={platformMeta.name}
                  className="w-3.5 h-3.5 object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none'
                  }}
                />
                {platformMeta.name}
              </span>
            </div>

            {/* Recommendation Message Highlight Card */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-100 mb-6 space-y-2">
              <p className="text-sm font-semibold text-amber-200 leading-snug">
                May be requests are blocked or portal requires personal login — preferred to apply manually.
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Applying directly ensures your verified candidate credentials, phone screen contact details, and primary resume are securely received without automation or captcha interruptions.
              </p>
              {manualRecommendReason && (
                <p className="text-[11px] text-amber-400/80 pt-1 border-t border-amber-500/20 italic">
                  Note: {manualRecommendReason}
                </p>
              )}
            </div>

            {/* Dialog Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsManualRecommendOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-medium text-xs transition cursor-pointer"
              >
                Back to Options
              </button>
              <button
                type="button"
                onClick={handleApplyManually}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-950/40 transition-all cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Apply Manually Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Missing Fields Dialog */}
      <MissingFieldsModal
        isOpen={isMissingModalOpen}
        onClose={() => setIsMissingModalOpen(false)}
        missingFields={missingInfoAlert?.missingFields || []}
        applicationId={missingInfoAlert?.applicationId}
        job={job}
        onSaved={handleMissingFieldsSaved}
      />
    </div>
  )
}
