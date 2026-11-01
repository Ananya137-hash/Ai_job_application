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
          <div className="w-6 h-6 rounded-lg bg-[#1D4ED8]/10 border border-[#1D4ED8]/20 flex items-center justify-center text-[#1D4ED8] dark:text-[#60A5FA]">
            <FolderKanban className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-sm font-semibold text-[#0B2545] dark:text-white tracking-tight">
            Select Job Boards
          </h3>
        </div>

        {/* Right side: Matches count in clean monospace font */}
        <div className="text-xs text-[#50657B] dark:text-[#8DA9C4] font-mono">
          {calculatedTotal} {calculatedTotal === 1 ? 'match' : 'matches'}
        </div>
      </div>

      {/* Grid of Platform Cards + "All Boards" Card */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        {/* Individual Platform Cards */}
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
                  ? 'bg-[#1D4ED8]/10 border-[#1D4ED8] shadow-md shadow-[#1D4ED8]/10 ring-1 ring-[#1D4ED8]/30'
                  : 'bg-white dark:bg-[#13315C] hover:bg-[#EEF2F7] dark:hover:bg-[#1E3A5F] border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20'
              }`}
            >
              {/* Top Row: Logo + Name + Checkmark if selected */}
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-md bg-[#F7F9FC] dark:bg-[#081D37] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 flex items-center justify-center p-0.5 shrink-0 overflow-hidden">
                    <img
                      src={platform.logo}
                      alt={platform.name}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none'
                      }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#0B2545] dark:text-white truncate">
                    {platform.name}
                  </span>
                </div>

                {/* Checkmark when selected */}
                {isSelected && (
                  <div className="w-3.5 h-3.5 rounded-full bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
              </div>

              {/* Bottom Row: "Board" label on left + count on right */}
              <div className="flex items-center justify-between text-[11px] text-[#50657B] dark:text-[#8DA9C4] mt-2 pt-1 border-t border-[#8DA9C4]/20 w-full">
                <span className="text-[10px] font-medium">Board</span>
                <span className="px-1.5 py-0.2 rounded bg-[#EEF2F7] dark:bg-[#081D37] text-[10px] text-[#0B2545] dark:text-[#CBD5E1] font-mono">
                  {count}
                </span>
              </div>
            </button>
          )
        })}

        {/* "All Boards" Card */}
        <button
          onClick={onSelectAll}
          className={`relative p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer group select-none min-h-[76px] ${
            isAllSelected
              ? 'bg-[#1D4ED8]/10 border-[#1D4ED8] shadow-md shadow-[#1D4ED8]/10 ring-1 ring-[#1D4ED8]/30'
              : 'bg-white dark:bg-[#13315C] hover:bg-[#EEF2F7] dark:hover:bg-[#1E3A5F] border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20'
          }`}
        >
          {/* Top Row: "ALL" badge + "All Boards" title + Checkmark */}
          <div className="flex items-start justify-between gap-2 w-full">
            <div className="flex items-center gap-2 min-w-0">
              <div className="px-1.5 py-0.5 rounded-md bg-[#1D4ED8]/20 border border-[#1D4ED8]/30 text-[#1D4ED8] dark:text-[#60A5FA] font-bold text-[9px] shrink-0 tracking-wider">
                ALL
              </div>
              <span className="text-xs font-semibold text-[#0B2545] dark:text-white truncate">
                All Boards
              </span>
            </div>

            {/* Checkmark badge when all boards are selected */}
            {isAllSelected && (
              <div className="w-3.5 h-3.5 rounded-full bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
            )}
          </div>

          {/* Bottom Row: "All" label on left + total count on right */}
          <div className="flex items-center justify-between text-[11px] text-[#50657B] dark:text-[#8DA9C4] mt-2 pt-1 border-t border-[#8DA9C4]/20 w-full">
            <span className="text-[10px] font-medium">All</span>
            <span className="px-1.5 py-0.2 rounded bg-[#EEF2F7] dark:bg-[#081D37] text-[10px] text-[#0B2545] dark:text-[#CBD5E1] font-mono">
              {calculatedTotal}
            </span>
          </div>
        </button>
      </div>
    </div>
  )
}
