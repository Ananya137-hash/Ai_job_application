import React from 'react'
import { Info, RefreshCw } from 'lucide-react'

export default function JobsErrorState({
  errorMessage = 'Please retry after some time.',
  onRetry,
}) {
  return (
    <div className="w-full bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center justify-center shadow-sm">
      <div className="w-14 h-14 rounded-2xl bg-[#EEF2F7] dark:bg-[#0B2545]/60 border border-[#8DA9C4]/30 text-[#1D4ED8] dark:text-[#8DA9C4] flex items-center justify-center mb-4">
        <Info className="w-7 h-7" />
      </div>

      <h3 className="text-lg font-semibold text-[#0B2545] dark:text-white mb-2">
        Please retry after some time
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-300 max-w-md leading-relaxed mb-6">
        {errorMessage}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium transition-colors cursor-pointer shadow-sm"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  )
}
