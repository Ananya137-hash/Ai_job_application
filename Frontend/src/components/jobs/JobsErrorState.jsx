import { Info, RefreshCw } from 'lucide-react'

export default function JobsErrorState({
  errorMessage = 'Please retry after some time.',
  onRetry,
}) {
  return (
    <div className="w-full bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center violet-card-shadow">
      <div className="w-14 h-14 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center mb-4">
        <Info className="w-7 h-7" />
      </div>

      <h3 className="text-lg font-bold text-[#1F2937] dark:text-white mb-2">
        Please retry after some time
      </h3>
      <p className="text-sm text-[#6B7280] dark:text-[#A19EB8] max-w-md leading-relaxed mb-6">
        {errorMessage}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-sm font-semibold transition-all cursor-pointer shadow-md shadow-violet-600/20"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  )
}
