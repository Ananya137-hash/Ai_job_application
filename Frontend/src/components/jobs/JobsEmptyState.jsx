import React from 'react'
import { SearchX, FilterX, RefreshCw } from 'lucide-react'

export default function JobsEmptyState({
  title = 'No Matching Jobs Found',
  description = 'Try selecting different job platforms or clearing your search filters to discover more matching positions.',
  onResetFilters,
  onSyncJobs,
}) {
  return (
    <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center">
      <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4 shadow-inner">
        <SearchX className="w-8 h-8" />
      </div>

      <h3 className="text-lg font-semibold text-slate-100 mb-2">{title}</h3>
      <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
        {description}
      </p>

      <div className="flex items-center gap-3 flex-wrap justify-center">
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <FilterX className="w-4 h-4" />
            <span>Reset Platform Filters</span>
          </button>
        )}

        {onSyncJobs && (
          <button
            onClick={onSyncJobs}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Sync Fresh Jobs</span>
          </button>
        )}
      </div>
    </div>
  )
}
