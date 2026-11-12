import { useState, useEffect } from 'react'
import {
  ExternalLink,
  Sparkles,
  Bot,
  Building2,
  Clock,
  ShieldCheck,
  AlertCircle,
  X,
  Loader2,
  Edit3,
} from 'lucide-react'
import { getPlatformMeta } from '../../lib/platforms'
import { startManualApply } from '../../lib/manualApplyTracker'
import {
  queueAutoApply,
  getAutoApplyRateLimit,
} from '../../services/jobsService'
import MissingFieldsModal from './MissingFieldsModal'
import { toast } from 'sonner'

export default function DualApplyModal({
  isOpen,
  job,
  onClose,
  onAppliedSuccess,
}) {
  const [isSubmittingAuto, setIsSubmittingAuto] = useState(false)
  const [rateLimitInfo, setRateLimitInfo] = useState({ limit: 3, used: 0, remaining: 3, allowed: true })
  const [missingInfoAlert, setMissingInfoAlert] = useState(null)
  const [isManualRecommendOpen, setIsManualRecommendOpen] = useState(false)
  const [manualRecommendReason, setManualRecommendReason] = useState('')
  const [isMissingModalOpen, setIsMissingModalOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    let active = true
    getAutoApplyRateLimit()
      .then((info) => {
        if (active && info) setRateLimitInfo(info)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isManualRecommendOpen) setIsManualRecommendOpen(false)
        else if (!isMissingModalOpen) onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isManualRecommendOpen, isMissingModalOpen, onClose])

  if (!isOpen || !job) return null

  const platformMeta = getPlatformMeta(job.platform || job.source_platform)
  const platformName = (job.platform || job.source_platform || '').toLowerCase()
  const targetUrl = (job.job_url || job.source_url || '').toLowerCase()
  const isNativePortal =
    platformName === 'naukri' ||
    platformName === 'indeed' ||
    targetUrl.includes('naukri.com') ||
    targetUrl.includes('indeed.com')

  const handleApplyManually = () => {
    const opened = startManualApply(job)
    if (!opened) {
      toast.error('Application URL is not available for this job.')
      return
    }
    toast.info('Opened job portal in a new tab. Confirm once you return.')
    setIsManualRecommendOpen(false)
    onClose()
  }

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
            message: res.message,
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
      handleApplyAutomatically()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dual-apply-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0F0D1A]/75 backdrop-blur-md transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 rounded-3xl shadow-2xl p-6 sm:p-7 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Top Gradient Bar */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899]" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 id="dual-apply-title" className="text-lg sm:text-xl font-bold text-[#1F2937] dark:text-white tracking-tight">
              Choose How to Apply
            </h3>
            <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
              Select manual submission or let our autonomous AI agent handle it for you.
            </p>
          </div>
        </div>

        {/* Target Job Summary Box */}
        <div className="p-4 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18 mb-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h4 className="text-sm sm:text-base font-bold text-[#1F2937] dark:text-white truncate">
                {job.title}
              </h4>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#E9E5F5] dark:border-violet-400/20 bg-white dark:bg-[#181528] text-[#1F2937] dark:text-[#F8F7FF] flex items-center gap-1.5">
                <img
                  src={platformMeta.logo}
                  alt=""
                  className="w-3 h-3 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
                {platformMeta.name}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#6B7280] dark:text-[#A19EB8] flex-wrap">
              <span className="flex items-center gap-1 text-[#1F2937] dark:text-[#F8F7FF] font-medium">
                <Building2 className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
                {job.company}
              </span>
              <span>•</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold">{job.salary || 'Competitive'}</span>
              <span>•</span>
              <span>{job.location || 'Remote'}</span>
            </div>
          </div>
          {job.match_score && (
            <div className="shrink-0 px-3 py-1.5 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/20 text-[#7C3AED] dark:text-[#C4B5FD] text-xs font-bold text-center">
              {job.match_score}%
              <span className="block text-[10px] font-normal opacity-80">Match</span>
            </div>
          )}
        </div>

        {/* Missing Profile Info Alert Banner */}
        {missingInfoAlert && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 mb-5 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-amber-800 dark:text-amber-300">
                    Action Required: Missing Information
                  </h4>
                  <button
                    type="button"
                    onClick={() => setMissingInfoAlert(null)}
                    className="text-amber-700/70 dark:text-amber-300/70 hover:text-amber-900 dark:hover:text-amber-200 text-xs cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
                <p className="text-xs text-amber-800/90 dark:text-amber-200/90 mt-1 leading-relaxed">
                  The employer portal requires the following fields before AI Auto-Apply can submit:
                </p>
                <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                  {missingInfoAlert.missingFields.map((field, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-xs font-semibold"
                    >
                      {field}
                    </span>
                  ))}
                </div>
                <div className="mt-3.5 pt-3 border-t border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <span className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
                    Save once to database and reuse directly.
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsMissingModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all cursor-pointer shrink-0"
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
          {/* OPTION 1: AI Auto-Apply */}
          <button
            type="button"
            disabled={isSubmittingAuto || rateLimitInfo.remaining === 0}
            onClick={handleApplyAutomatically}
            className={`w-full text-left group relative p-4 sm:p-5 rounded-2xl border transition-all duration-200 ${
              rateLimitInfo.remaining === 0
                ? 'bg-[#F8F7FF] dark:bg-[#131122] border-[#E9E5F5] dark:border-violet-400/15 opacity-60 cursor-not-allowed'
                : 'bg-[#F3E8FF]/45 dark:bg-[#241F3D]/70 hover:bg-[#F3E8FF]/80 dark:hover:bg-[#241F3D] border-[#7C3AED]/30 hover:border-[#7C3AED]/60 shadow-sm cursor-pointer'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A855F7] flex items-center justify-center text-white shrink-0 shadow-md shadow-violet-600/25 mt-0.5">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm sm:text-base font-bold text-[#1F2937] dark:text-white group-hover:text-[#7C3AED] dark:group-hover:text-[#C4B5FD] transition-colors">
                    Apply Automatically using AI Agent
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white text-[10px] font-bold uppercase tracking-wider">
                    Autopilot
                  </span>
                  {isNativePortal && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] font-semibold">
                      Manual Preferred
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-1 leading-relaxed">
                  Browserbase cloud browser + Stagehand detects form fields, auto-fills using your profile, attaches your primary resume, and submits in the background.
                </p>
              </div>
            </div>

            <div className="mt-3.5 pt-3 border-t border-[#7C3AED]/15 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-[#6B7280] dark:text-[#A19EB8]">
                <Clock className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
                <span>
                  Rate limit: <strong>3 AI jobs / hour</strong>
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md font-semibold text-[11px] ${
                  rateLimitInfo.remaining > 0
                    ? 'bg-[#7C3AED]/12 text-[#7C3AED] dark:text-[#C4B5FD] border border-[#7C3AED]/20'
                    : 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/20'
                }`}
              >
                {rateLimitInfo.remaining} / {rateLimitInfo.limit} remaining this hour
              </span>
            </div>

            {isSubmittingAuto && (
              <div className="absolute inset-0 bg-white/80 dark:bg-[#181528]/85 backdrop-blur-xs rounded-2xl flex items-center justify-center gap-2 text-[#7C3AED] dark:text-[#C4B5FD] text-sm font-semibold">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Queueing application with AI Agent...</span>
              </div>
            )}
          </button>

          {/* OPTION 2: Apply Manually */}
          <button
            type="button"
            onClick={handleApplyManually}
            className="w-full text-left group p-4 sm:p-5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] hover:bg-[#F3E8FF]/45 dark:hover:bg-[#241F3D]/60 border border-[#E9E5F5] dark:border-violet-400/18 hover:border-[#7C3AED]/35 transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD] shrink-0 mt-0.5">
                <ExternalLink className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-bold text-[#1F2937] dark:text-white group-hover:text-[#7C3AED] dark:group-hover:text-[#C4B5FD] transition-colors">
                    Apply Manually
                  </span>
                  <span className="text-xs text-[#6B7280] dark:text-[#A19EB8]">
                    Opens external tab
                  </span>
                </div>
                <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-1 leading-relaxed">
                  Navigate directly to {platformMeta.name} in a new tab. You complete and submit the form manually at your own pace.
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A19EB8] border-t border-[#E9E5F5] dark:border-violet-400/15 pt-4">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Safe &amp; private: Session ID saved for review</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white font-medium transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* Recommendation Dialog */}
      {isManualRecommendOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manual-recommend-title"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-[#0F0D1A]/80 backdrop-blur-md transition-opacity animate-in fade-in"
            onClick={() => setIsManualRecommendOpen(false)}
          />

          <div className="relative w-full max-w-lg bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 rounded-3xl shadow-2xl p-6 sm:p-7 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#F59E0B] via-[#7C3AED] to-[#EC4899]" />

            <button
              type="button"
              onClick={() => setIsManualRecommendOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[#F59E0B]">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 id="manual-recommend-title" className="text-lg sm:text-xl font-bold text-[#1F2937] dark:text-white tracking-tight">
                  Manual Apply Recommended
                </h3>
                <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                  Recommendation for {platformMeta.name} Application
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18 mb-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-[#1F2937] dark:text-white truncate">{job.title}</h4>
                <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
                  <span>{job.company}</span>
                  <span>•</span>
                  <span>{job.location || 'Remote'}</span>
                </div>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-[#E9E5F5] dark:border-violet-400/20 bg-white dark:bg-[#181528] text-[#1F2937] dark:text-[#F8F7FF] flex items-center gap-1.5 shrink-0">
                <img
                  src={platformMeta.logo}
                  alt=""
                  className="w-3.5 h-3.5 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
                {platformMeta.name}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 mb-6 space-y-2">
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-200 leading-snug">
                May be requests are blocked or portal requires personal login — preferred to apply manually.
              </p>
              <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] leading-relaxed">
                Applying directly ensures your verified candidate credentials, phone screen contact details, and primary resume are securely received without automation or captcha interruptions.
              </p>
              {manualRecommendReason && (
                <p className="text-[11px] text-amber-700 dark:text-amber-300 pt-1 border-t border-amber-500/20 italic">
                  Note: {manualRecommendReason}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsManualRecommendOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#E9E5F5] dark:border-violet-400/20 hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] text-[#1F2937] dark:text-[#F8F7FF] font-semibold text-xs transition cursor-pointer"
              >
                Back to Options
              </button>
              <button
                type="button"
                onClick={handleApplyManually}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white font-bold text-xs sm:text-sm shadow-lg shadow-violet-600/25 transition-all cursor-pointer"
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
