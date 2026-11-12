import { Check, FolderKanban } from 'lucide-react'
import { SUPPORTED_PLATFORMS } from '../../lib/platforms'

export default function PlatformSelector({
  selectedPlatforms = [],
  onTogglePlatform,
  onSelectAll,
  platformJobCounts = {},
  totalMatches = 0,
}) {
  const isAllSelected =
    selectedPlatforms.length === 0 ||
    selectedPlatforms.length === SUPPORTED_PLATFORMS.length

  const calculatedTotal =
    totalMatches ||
    SUPPORTED_PLATFORMS.reduce(
      (sum, p) => sum + (platformJobCounts[p.name] || platformJobCounts[p.id] || 0),
      0
    )

  return (
    <div className="w-full mb-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
            <FolderKanban className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-sm font-bold text-[#1F2937] dark:text-white tracking-tight">
            Select Job Boards
          </h3>
        </div>

        <div className="text-xs text-[#6B7280] dark:text-[#A19EB8] font-mono">
          {calculatedTotal} {calculatedTotal === 1 ? 'match' : 'matches'}
        </div>
      </div>

      {/* Grid of Platform Cards + "All Boards" Card */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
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
              type="button"
              onClick={() => onTogglePlatform(platform.id)}
              aria-pressed={isSelected}
              className={`relative p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer group select-none min-h-[76px] ${
                isSelected
                  ? 'bg-[#F3E8FF]/90 dark:bg-[#8B5CF6]/18 border-[#7C3AED] dark:border-[#8B5CF6] shadow-md shadow-violet-600/10 ring-1 ring-[#7C3AED]/30'
                  : 'bg-white dark:bg-[#181528] hover:bg-[#F8F7FF] dark:hover:bg-[#241F3D]/80 border-[#E9E5F5] dark:border-violet-400/18'
              }`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-md bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center p-0.5 shrink-0 overflow-hidden">
                    <img
                      src={platform.logo}
                      alt=""
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#1F2937] dark:text-white truncate">
                    {platform.name}
                  </span>
                </div>

                {isSelected && (
                  <div className="w-4 h-4 rounded-full bg-[#7C3AED] dark:bg-[#8B5CF6] text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#6B7280] dark:text-[#A19EB8] mt-2 pt-1.5 border-t border-[#E9E5F5] dark:border-violet-400/15 w-full">
                <span className="text-[10px] font-medium">Board</span>
                <span className="px-1.5 py-0.5 rounded bg-[#F8F7FF] dark:bg-[#131122] text-[10px] text-[#1F2937] dark:text-[#F8F7FF] font-mono font-semibold">
                  {count}
                </span>
              </div>
            </button>
          )
        })}

        {/* "All Boards" Card */}
        <button
          type="button"
          onClick={onSelectAll}
          aria-pressed={isAllSelected}
          className={`relative p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer group select-none min-h-[76px] ${
            isAllSelected
              ? 'bg-[#F3E8FF]/90 dark:bg-[#8B5CF6]/18 border-[#7C3AED] dark:border-[#8B5CF6] shadow-md shadow-violet-600/10 ring-1 ring-[#7C3AED]/30'
              : 'bg-white dark:bg-[#181528] hover:bg-[#F8F7FF] dark:hover:bg-[#241F3D]/80 border-[#E9E5F5] dark:border-violet-400/18'
          }`}
        >
          <div className="flex items-start justify-between gap-2 w-full">
            <div className="flex items-center gap-2 min-w-0">
              <div className="px-1.5 py-0.5 rounded-md bg-[#7C3AED]/15 border border-[#7C3AED]/30 text-[#7C3AED] dark:text-[#C4B5FD] font-bold text-[9px] shrink-0 tracking-wider">
                ALL
              </div>
              <span className="text-xs font-semibold text-[#1F2937] dark:text-white truncate">
                All Boards
              </span>
            </div>

            {isAllSelected && (
              <div className="w-4 h-4 rounded-full bg-[#7C3AED] dark:bg-[#8B5CF6] text-white flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#6B7280] dark:text-[#A19EB8] mt-2 pt-1.5 border-t border-[#E9E5F5] dark:border-violet-400/15 w-full">
            <span className="text-[10px] font-medium">All</span>
            <span className="px-1.5 py-0.5 rounded bg-[#F8F7FF] dark:bg-[#131122] text-[10px] text-[#1F2937] dark:text-[#F8F7FF] font-mono font-semibold">
              {calculatedTotal}
            </span>
          </div>
        </button>
      </div>
    </div>
  )
}
