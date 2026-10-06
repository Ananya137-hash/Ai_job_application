import React from 'react'

export default function JobCardSkeleton() {
  return (
    <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 sm:p-6 animate-pulse flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 flex-1">
            <div className="w-12 h-12 rounded-xl bg-slate-800 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-slate-800 rounded-md w-3/4" />
              <div className="h-4 bg-slate-800/60 rounded-md w-1/3" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-20 h-7 rounded-lg bg-slate-800" />
            <div className="w-8 h-8 rounded-xl bg-slate-800" />
          </div>
        </div>

        {/* Match Progress Box */}
        <div className="mt-4 p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
          <div className="flex justify-between mb-2">
            <div className="h-3 bg-slate-800 rounded w-24" />
            <div className="h-3 bg-slate-800 rounded w-16" />
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full" />
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
          <div className="h-7 bg-slate-800/60 rounded-lg" />
          <div className="h-7 bg-slate-800/60 rounded-lg" />
          <div className="h-7 bg-slate-800/60 rounded-lg" />
          <div className="h-7 bg-slate-800/60 rounded-lg" />
        </div>

        {/* Description lines */}
        <div className="space-y-2 mt-4">
          <div className="h-3.5 bg-slate-800/50 rounded w-full" />
          <div className="h-3.5 bg-slate-800/50 rounded w-4/5" />
        </div>

        {/* Tags */}
        <div className="flex items-center gap-2 mt-4">
          <div className="h-5 w-16 bg-slate-800/70 rounded-md" />
          <div className="h-5 w-20 bg-slate-800/70 rounded-md" />
          <div className="h-5 w-16 bg-slate-800/70 rounded-md" />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
        <div className="h-3 w-24 bg-slate-800 rounded" />
        <div className="h-9 w-28 bg-slate-800 rounded-xl" />
      </div>
    </div>
  )
}
