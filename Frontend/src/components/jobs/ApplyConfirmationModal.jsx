import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Bookmark,
  ExternalLink,
  X,
  Building2,
  Loader2,
} from 'lucide-react'
import { getPlatformMeta } from '../../lib/platforms'
import { formatSalary } from '../../lib/formatSalary'

export default function ApplyConfirmationModal({
  isOpen,
  job,
  onClose,
  onConfirmApplied,
  onSaveJob,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSubmitting, onClose])

  if (!isOpen || !job) return null

  const platformMeta = getPlatformMeta(job.platform || job.source_platform)
  const formattedSalary = job.salary ? formatSalary(job.salary) : 'Competitive'

  const handleConfirm = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    try {
      await onConfirmApplied?.(job)
      onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSave = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    try {
      await onSaveJob?.(job)
      onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0F0D1A]/75 backdrop-blur-md transition-opacity animate-in fade-in"
        onClick={() => {
          if (!isSubmitting) onClose()
        }}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 rounded-3xl shadow-2xl p-6 sm:p-7 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Top Gradient Bar */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899]" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition-colors cursor-pointer disabled:opacity-50"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Content */}
        <div className="flex items-start gap-3.5 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD] shrink-0">
            <ExternalLink className="w-5 h-5" />
          </div>
          <div className="min-w-0 pr-6">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] border border-[#7C3AED]/20">
                Application Tracker
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#E9E5F5] dark:border-violet-400/20 bg-[#F8F7FF] dark:bg-[#131122] text-[#1F2937] dark:text-[#F8F7FF] flex items-center gap-1.5">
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
            <h3
              id="apply-confirm-title"
              className="text-lg font-bold text-[#1F2937] dark:text-white tracking-tight"
            >
              Did you submit your application?
            </h3>
            <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
              We opened the official job portal in a new tab.
            </p>
          </div>
        </div>

        {/* Target Job Summary Box */}
        <div className="p-4 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18 mb-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-[#1F2937] dark:text-white truncate">
              {job.title || 'Job Opening'}
            </h4>
            <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#A19EB8] mt-0.5 flex-wrap">
              <span className="flex items-center gap-1 text-[#1F2937] dark:text-[#F8F7FF] font-medium">
                <Building2 className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
                {job.company || 'Employer'}
              </span>
              <span>•</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                {formattedSalary}
              </span>
            </div>
          </div>
          {job.match_score && (
            <div className="shrink-0 px-2.5 py-1 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/20 text-[#7C3AED] dark:text-[#C4B5FD] text-xs font-bold">
              {job.match_score}% Match
            </div>
          )}
        </div>

        {/* Question Text */}
        <p className="text-sm text-[#4B5563] dark:text-[#D1CFE2] leading-relaxed mb-6">
          Did you successfully complete and submit your application at{' '}
          <span className="text-[#1F2937] dark:text-white font-semibold">
            {job.company || 'this company'}
          </span>
          ? Confirming adds it directly to your Application Status list.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleConfirm}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm transition-all shadow-md shadow-emerald-950/20 cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>Yes, I Applied</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#241F3D] hover:bg-[#F3E8FF] dark:hover:bg-[#2D274D] text-[#1F2937] dark:text-[#F8F7FF] border border-[#E9E5F5] dark:border-violet-400/20 font-medium text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            <Bookmark className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA]" />
            <span>Save for Later</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex items-center justify-center px-3 py-2.5 rounded-xl text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
          >
            Not yet
          </button>
        </div>
      </div>
    </div>
  )
}
