export default function JobCardSkeleton() {
  return (
    <div className="bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-2xl p-5 sm:p-6 animate-pulse flex flex-col justify-between violet-card-shadow">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 flex-1">
            <div className="w-12 h-12 rounded-2xl bg-[#F3F0FF] dark:bg-[#241F3D] shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-[#F3F0FF] dark:bg-[#241F3D] rounded-md w-3/4" />
              <div className="h-4 bg-[#F3F0FF]/70 dark:bg-[#241F3D]/70 rounded-md w-1/3" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-20 h-7 rounded-full bg-[#F3F0FF] dark:bg-[#241F3D]" />
            <div className="w-8 h-8 rounded-xl bg-[#F3F0FF] dark:bg-[#241F3D]" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 w-full bg-[#F3F0FF] dark:bg-[#241F3D] h-1.5 rounded-full" />

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
          <div className="h-8 bg-[#F8F7FF] dark:bg-[#131122] rounded-xl" />
          <div className="h-8 bg-[#F8F7FF] dark:bg-[#131122] rounded-xl" />
          <div className="h-8 bg-[#F8F7FF] dark:bg-[#131122] rounded-xl" />
          <div className="h-8 bg-[#F8F7FF] dark:bg-[#131122] rounded-xl" />
        </div>

        {/* Description lines */}
        <div className="space-y-2 mt-4">
          <div className="h-3.5 bg-[#F3F0FF]/70 dark:bg-[#241F3D]/60 rounded w-full" />
          <div className="h-3.5 bg-[#F3F0FF]/70 dark:bg-[#241F3D]/60 rounded w-4/5" />
        </div>

        {/* Tags */}
        <div className="flex items-center gap-2 mt-4">
          <div className="h-5 w-16 bg-[#F3E8FF] dark:bg-[#241F3D] rounded-lg" />
          <div className="h-5 w-20 bg-[#F3E8FF] dark:bg-[#241F3D] rounded-lg" />
          <div className="h-5 w-16 bg-[#F3E8FF] dark:bg-[#241F3D] rounded-lg" />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 pt-4 border-t border-[#E9E5F5] dark:border-violet-400/15 flex items-center justify-between">
        <div className="h-3 w-28 bg-[#F3F0FF] dark:bg-[#241F3D] rounded" />
        <div className="h-9 w-36 bg-[#F3E8FF] dark:bg-[#241F3D] rounded-xl" />
      </div>
    </div>
  )
}
