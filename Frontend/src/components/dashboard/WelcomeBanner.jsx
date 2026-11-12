import { Link } from 'react-router-dom'
import { RefreshCw, ArrowRight, Briefcase } from 'lucide-react'

export default function WelcomeBanner({
  userName,
  onSyncJobs,
  isSyncing = false,
}) {
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-6 sm:p-7 violet-card-shadow mb-6 transition-colors duration-200">
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] dark:text-[#F8F7FF] tracking-tight">
            {getGreeting()},{' '}
            <span className="text-[#7C3AED] dark:text-[#A78BFA]">
              {userName || 'Applicant'}
            </span>{' '}
            <span aria-hidden="true">👋</span>
          </h1>

          <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#A19EB8] leading-relaxed">
            Here&apos;s your job search overview and latest matching opportunities across verified platforms.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={onSyncJobs}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F3E8FF]/60 dark:bg-[#241F3D] dark:hover:bg-[#2D274D] border border-[#E9E5F5] dark:border-violet-400/25 text-[#7C3AED] dark:text-[#C4B5FD] text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:opacity-50 shadow-2xs"
            title="Fetch latest jobs from supported platforms"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Jobs'}</span>
          </button>

          <Link
            to="/dashboard/jobs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-xs sm:text-sm font-semibold transition-all shadow-md shadow-violet-600/25 cursor-pointer"
          >
            <Briefcase className="w-4 h-4" />
            <span>Browse All Jobs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
