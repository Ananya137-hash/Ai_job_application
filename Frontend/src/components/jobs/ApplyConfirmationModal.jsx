import React from 'react'
import {
  CheckCircle2,
  Bookmark,
  ExternalLink,
  X,
  Building2,
  Clock,
  Sparkles,
} from 'lucide-react'
import { getPlatformMeta } from '../../lib/platforms'

export default function ApplyConfirmationModal({
  isOpen,
  job,
  onClose,
  onConfirmApplied,
  onSaveJob,
}) {
  if (!isOpen || !job) return null

  const platformMeta = getPlatformMeta(job.platform)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Content */}
        <div className="flex items-start gap-3.5 mb-5">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-inner">
            <ExternalLink className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Application Tracker
              </span>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-md border flex items-center gap-1.5 ${platformMeta.badgeClass}`}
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
            <h3 className="text-lg font-semibold text-slate-100">
              Did you submit your application?
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              We opened the official job portal in a new tab.
            </p>
          </div>
        </div>

        {/* Target Job Summary Box */}
        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 mb-6 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h4 className="text-sm font-medium text-slate-200 truncate">
              {job.title}
            </h4>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
              <span className="flex items-center gap-1 text-slate-300">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                {job.company}
              </span>
              <span>•</span>
              <span className="text-emerald-400 font-medium">{job.salary}</span>
            </div>
          </div>
          <div className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
            {job.match_score}% Match
          </div>
        </div>

        {/* Question Text */}
        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          Did you successfully complete and submit your application at{' '}
          <span className="text-white font-medium">{job.company}</span>? 
          Confirming helps keep your application pipeline and saved dashboard updated.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={() => {
              onConfirmApplied(job)
              onClose()
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium text-sm transition-all shadow-lg shadow-emerald-950/40 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Yes, I Applied
          </button>

          <button
            onClick={() => {
              onSaveJob(job)
              onClose()
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700/80 font-medium text-sm transition-colors cursor-pointer"
          >
            <Bookmark className="w-4 h-4 text-indigo-400" />
            Save for Later
          </button>

          <button
            onClick={onClose}
            className="inline-flex items-center justify-center px-3 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 text-sm transition-colors cursor-pointer"
          >
            Not yet
          </button>
        </div>
      </div>
    </div>
  )
}
