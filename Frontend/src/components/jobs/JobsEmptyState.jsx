import { SearchX, FilterX, RefreshCw } from 'lucide-react'

export default function JobsEmptyState({
  title = 'No Matching Jobs Found',
  description = 'Try selecting different job platforms or clearing your search filters to discover more matching positions.',
  onResetFilters,
  onSyncJobs,
}) {
  return (
    <div className="w-full bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center violet-card-shadow">
      <div className="w-16 h-16 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center mb-4">
        <SearchX className="w-8 h-8" />
      </div>

      <h3 className="text-lg font-bold text-[#1F2937] dark:text-white mb-2">{title}</h3>
      <p className="text-sm text-[#6B7280] dark:text-[#A19EB8] max-w-md leading-relaxed mb-6">
        {description}
      </p>

      <div className="flex items-center gap-3 flex-wrap justify-center">
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F8F7FF] hover:bg-[#F3E8FF] dark:bg-[#241F3D] dark:hover:bg-[#2D274D] text-[#7C3AED] dark:text-[#C4B5FD] border border-[#E9E5F5] dark:border-violet-400/25 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <FilterX className="w-4 h-4" />
            <span>Reset Platform Filters</span>
          </button>
        )}

        {onSyncJobs && (
          <button
            type="button"
            onClick={onSyncJobs}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-xs sm:text-sm font-semibold shadow-md shadow-violet-600/20 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Sync Fresh Jobs</span>
          </button>
        )}
      </div>
    </div>
  )
}
