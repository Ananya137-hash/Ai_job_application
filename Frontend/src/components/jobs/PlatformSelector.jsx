import React from 'react'
import { Check, FolderKanban } from 'lucide-react'
import { SUPPORTED_PLATFORMS } from '../../lib/platforms'

export default function PlatformSelector({
  selectedPlatforms = [],
  onTogglePlatform,
  onSelectAll,
  onClearAll,
  platformJobCounts = {},
  totalMatches = 0,
}) {
  const isAllSelected =
    selectedPlatforms.length === 0 ||
    selectedPlatforms.length === SUPPORTED_PLATFORMS.length

  // Calculate total job matches count if not provided directly
  const calculatedTotal =
    totalMatches ||
    SUPPORTED_PLATFORMS.reduce(
      (sum, p) => sum + (platformJobCounts[p.name] || platformJobCounts[p.id] || 0),
      0
    )

  return (
    <div className="w-full mb-6">
      {/* Header Row: "Select Job Boards" + "{count} matches" */}
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <FolderKanban className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-sm font-semibold text-slate-100 tracking-tight">
            Select Job Boards
          </h3>
        </div>

        {/* Right side: Matches count in clean monospace font */}
        <div className="text-xs text-slate-400 font-mono">
          {calculatedTotal} {calculatedTotal === 1 ? 'match' : 'matches'}
        </div>
      </div>

      {/* Grid of Platform Cards + "All Boards" Card */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {/* 1 to 6. Individual Platform Cards */}
        {SUPPORTED_PLATFORMS.map((platform) => {
          const isSelected =
            !isAllSelected &&
            (selectedPlatforms.includes(platform.id) ||
              selectedPlatforms.includes(platform.name))

          const count =
            platformJobCounts[platform.name] || platformJobCounts[platform.id] || 0

          return (
            <button
              key={platform.id}
              onClick={() => onTogglePlatform(platform.id)}
              className={`relative p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer group select-none min-h-[76px] ${
                isSelected
                  ? 'bg-purple-950/25 border-purple-500/70 shadow-lg shadow-purple-950/30 ring-1 ring-purple-500/30'
                  : 'bg-slate-900/60 hover:bg-slate-900/90 border-slate-800/80 hover:border-slate-700/80'
              }`}
            >
              {/* Top Row: Logo + Name + Checkmark if selected */}
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-md bg-slate-950 border border-slate-800/90 flex items-center justify-center p-0.5 shrink-0 overflow-hidden">
                    <img
                      src={platform.logo}
                      alt={platform.name}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none'
                      }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-100 truncate group-hover:text-white">
                    {platform.name}
                  </span>
                </div>

                {/* Checkmark when selected */}
                {isSelected && (
                  <div className="w-3.5 h-3.5 rounded-full bg-purple-500/30 border border-purple-400/40 text-purple-200 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                )}
              </div>

              {/* Bottom Row: "Board" label on left + count on right */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-1 border-t border-slate-800/40 w-full">
                <span className="text-[10px] text-slate-400 font-medium">Board</span>
                <span className="px-1.5 py-0.2 rounded bg-slate-800/80 text-[10px] text-slate-300 font-mono">
                  {count}
                </span>
              </div>
            </button>
          )
        })}

        {/* 7. "All Boards" Card matching the reference screenshot */}
        <button
          onClick={onSelectAll}
          className={`relative p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer group select-none min-h-[76px] ${
            isAllSelected
              ? 'bg-purple-950/30 border-purple-500/80 shadow-lg shadow-purple-950/40 ring-1 ring-purple-500/40'
              : 'bg-slate-900/60 hover:bg-slate-900/90 border-slate-800/80 hover:border-slate-700/80'
          }`}
        >
          {/* Top Row: "ALL" badge + "All Boards" title + Checkmark */}
          <div className="flex items-start justify-between gap-2 w-full">
            <div className="flex items-center gap-2 min-w-0">
              <div className="px-1.5 py-0.5 rounded-md bg-purple-600/30 border border-purple-500/40 text-purple-300 font-bold text-[9px] shrink-0 tracking-wider">
                ALL
              </div>
              <span className="text-xs font-semibold text-slate-100 truncate group-hover:text-white">
                All Boards
              </span>
            </div>

            {/* Checkmark badge when all boards are selected */}
            {isAllSelected && (
              <div className="w-3.5 h-3.5 rounded-full bg-purple-500/40 border border-purple-400/50 text-purple-200 flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5" />
              </div>
            )}
          </div>

          {/* Bottom Row: "All" label on left + total count on right */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-1 border-t border-slate-800/40 w-full">
            <span className="text-[10px] text-slate-400 font-medium">All</span>
            <span className="px-1.5 py-0.2 rounded bg-slate-800/80 text-[10px] text-slate-300 font-mono">
              {calculatedTotal}
            </span>
          </div>
        </button>
      </div>
    </div>
  )
}
