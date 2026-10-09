import React from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

export default function JobsErrorState({
  errorMessage = 'Failed to load jobs from database.',
  onRetry,
}) {
  return (
    <div className="w-full bg-rose-950/20 border border-rose-800/40 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-4 shadow-inner">
        <AlertCircle className="w-8 h-8" />
      </div>

      <h3 className="text-lg font-semibold text-rose-200 mb-2">
        Error Loading Jobs
      </h3>
      <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
        {errorMessage}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-indigo-400" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  )
}
