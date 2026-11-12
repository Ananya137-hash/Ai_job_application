import { useState, useEffect, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import {
  Sparkles,
  CheckCircle2,
  RefreshCw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
  Briefcase,
  Send,
  Bookmark,
  Target,
  ArrowRight,
  ArrowUpRight,
  FileText,
  UserCheck,
  Clock,
} from 'lucide-react'
import { PieChart, Pie, Cell } from 'recharts'
import { startOfWeek, addDays, subWeeks, addWeeks, format, isSameDay } from 'date-fns'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '../../components/ui/chart'
import WelcomeBanner from '../../components/dashboard/WelcomeBanner'
import PlatformSelector from '../../components/jobs/PlatformSelector'
import JobCard from '../../components/jobs/JobCard'
import JobCardSkeleton from '../../components/jobs/JobCardSkeleton'
import JobsEmptyState from '../../components/jobs/JobsEmptyState'
import JobsErrorState from '../../components/jobs/JobsErrorState'
import HomeRightSidebar from '../../components/dashboard/HomeRightSidebar'
import DualApplyModal from '../../components/jobs/DualApplyModal'
import {
  getJobsForUser,
  getUserApplications,
  toggleJobSaved,
} from '../../services/jobsService'
import { SUPPORTED_PLATFORMS } from '../../lib/platforms'
import { calculateProfileCompleteness } from '../../lib/profileCompleteness'
import {
  MANUAL_APPLY_CONFIRMED_EVENT,
  JOB_SAVED_EVENT,
} from '../../lib/manualApplyTracker'

const CHART_CONFIG = {
  applied: { label: 'Applied', color: '#7C3AED' },
  active: { label: 'In Progress / Scanning', color: '#06B6D4' },
  needs_info: { label: 'Needs Info / Review', color: '#F59E0B' },
  failed: { label: 'Failed', color: '#EC4899' },
}

export default function HomePage() {
  const { user, profile } = useAuth()

  // Jobs & Applications State
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [syncWarning, setSyncWarning] = useState(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastFetchedAt, setLastFetchedAt] = useState(null)
  const [sortBy, setSortBy] = useState('match_score')

  // Calendar strip state
  const [weekAnchor, setWeekAnchor] = useState(() => new Date())
  const today = useMemo(() => new Date(), [])

  // Selected platforms for multi-select (default: all supported platforms selected)
  const [selectedPlatforms, setSelectedPlatforms] = useState(
    SUPPORTED_PLATFORMS.map((p) => p.id)
  )

  // Interactive apply confirmation modal state
  const [activeApplyingJob, setActiveApplyingJob] = useState(null)
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false)

  // Recent activity stream
  const [recentActivities, setRecentActivities] = useState([])

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Applicant'

  const userId = user?.id

  const fetchDashboardData = useCallback(
    async (forceRefresh = false) => {
      try {
        const [result, appsData] = await Promise.all([
          getJobsForUser(userId, forceRefresh),
          userId ? getUserApplications().catch(() => []) : Promise.resolve([]),
        ])

        setApplications(Array.isArray(appsData) ? appsData : [])

        if (result.error && (!result.jobs || result.jobs.length === 0)) {
          setError('Job listings are temporarily unavailable. Please retry after some time.')
          setSyncWarning(null)
          setJobs([])
        } else {
          setError(null)
          setJobs(result.jobs || [])
          setLastFetchedAt(result.lastFetchedAt)

          if (result.isFallback || (result.error && result.jobs && result.jobs.length > 0)) {
            setSyncWarning({
              cachedDate: result.lastFetchedAt,
            })
            if (forceRefresh) {
              toast.info('Please retry after some time.')
            }
          } else {
            setSyncWarning(null)
            if (forceRefresh) {
              if (result.fromCache) {
                toast.info('Listings are up to date.')
              } else {
                toast.success('Synced latest matching opportunities!')
                setRecentActivities((prev) => [
                  {
                    id: `sync-${Date.now()}`,
                    title: 'Synced job discovery feed',
                    desc: 'Updated verified listings across 4 platforms',
                    time: 'Just now',
                    icon: RefreshCw,
                    iconClass: 'text-[#7C3AED] dark:text-[#C4B5FD] bg-[#F3E8FF] dark:bg-[#241F3D] border-[#E9E5F5] dark:border-violet-400/20',
                  },
                  ...prev.slice(0, 3),
                ])
              }
            }
          }
        }
      } catch (err) {
        console.error('Error fetching jobs:', err)
        setError('Job listings are temporarily unavailable. Please retry after some time.')
        setSyncWarning(null)
      } finally {
        setLoading(false)
        setIsSyncing(false)
      }
    },
    [userId]
  )

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) {
        fetchDashboardData(false)
      }
    })
    return () => {
      active = false
    }
  }, [fetchDashboardData])

  useEffect(() => {
    const handleManualConfirmed = (e) => {
      const confirmedJob = e?.detail?.job
      if (!confirmedJob) return
      setJobs((prev) =>
        prev.map((j) =>
          j.id === confirmedJob.id ||
          (j.title === confirmedJob.title && j.company === confirmedJob.company)
            ? { ...j, applied_status: true }
            : j
        )
      )
      setRecentActivities((prev) => [
        {
          id: `apply-${Date.now()}`,
          title: `Applied to ${confirmedJob.company}`,
          desc: `${confirmedJob.title} (Manual)`,
          time: 'Just now',
          icon: CheckCircle2,
          iconClass: 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
        },
        ...prev.slice(0, 3),
      ])
      if (userId) {
        getUserApplications()
          .then((appsData) => setApplications(Array.isArray(appsData) ? appsData : []))
          .catch(() => {})
      }
    }

    const handleJobSaved = (e) => {
      const savedJob = e?.detail?.job
      const savedStatus = e?.detail?.savedStatus
      if (!savedJob) return
      setJobs((prev) =>
        prev.map((j) =>
          j.id === savedJob.id ||
          (j.title === savedJob.title && j.company === savedJob.company)
            ? { ...j, saved_status: savedStatus }
            : j
        )
      )
    }

    window.addEventListener(MANUAL_APPLY_CONFIRMED_EVENT, handleManualConfirmed)
    window.addEventListener(JOB_SAVED_EVENT, handleJobSaved)
    return () => {
      window.removeEventListener(MANUAL_APPLY_CONFIRMED_EVENT, handleManualConfirmed)
      window.removeEventListener(JOB_SAVED_EVENT, handleJobSaved)
    }
  }, [userId])

  const handleSyncJobs = () => {
    setIsSyncing(true)
    fetchDashboardData(true)
  }

  const handlePreferencesUpdated = () => {
    setIsSyncing(true)
    fetchDashboardData(true)
  }

  // Count jobs available per platform
  const platformJobCounts = useMemo(() => {
    const counts = {}
    jobs.forEach((job) => {
      const plat = (job.platform || job.source_platform || '').toLowerCase()
      counts[plat] = (counts[plat] || 0) + 1
      SUPPORTED_PLATFORMS.forEach((p) => {
        if (p.id.toLowerCase() === plat || p.name.toLowerCase() === plat) {
          counts[p.name] = (counts[p.name] || 0) + 1
          counts[p.id] = (counts[p.id] || 0) + 1
        }
      })
    })
    return counts
  }, [jobs])

  // Filter jobs based on multi-selected platforms
  const filteredJobs = useMemo(() => {
    if (selectedPlatforms.length === 0 || selectedPlatforms.length === SUPPORTED_PLATFORMS.length) {
      return jobs
    }
    return jobs.filter((job) => {
      const pName = (job.platform || job.source_platform || '').toLowerCase()
      return selectedPlatforms.some((sel) => sel.toLowerCase() === pName)
    })
  }, [jobs, selectedPlatforms])

  // Sort filtered jobs
  const sortedAndFilteredJobs = useMemo(() => {
    const list = [...filteredJobs]
    if (sortBy === 'match_score') {
      return list.sort((a, b) => (b.match_score || 0) - (a.match_score || 0))
    }
    if (sortBy === 'salary') {
      const parseSalary = (s) => {
        if (!s) return 0
        const matches = s.match(/\d+(\.\d+)?/g)
        return matches ? parseFloat(matches[matches.length - 1]) : 0
      }
      return list.sort((a, b) => parseSalary(b.salary) - parseSalary(a.salary))
    }
    if (sortBy === 'newest') {
      return list.sort(
        (a, b) =>
          new Date(b.created_at || b.fetched_at || 0) -
          new Date(a.created_at || a.fetched_at || 0)
      )
    }
    if (sortBy === 'company') {
      return list.sort((a, b) => (a.company || '').localeCompare(b.company || ''))
    }
    return list
  }, [filteredJobs, sortBy])

  const handleTogglePlatform = (platformId) => {
    setSelectedPlatforms((prev) => {
      if (prev.length === SUPPORTED_PLATFORMS.length) {
        return [platformId]
      }
      if (prev.includes(platformId)) {
        const next = prev.filter((id) => id !== platformId)
        return next.length === 0 ? SUPPORTED_PLATFORMS.map((p) => p.id) : next
      }
      return [...prev, platformId]
    })
  }

  const handleSelectAllPlatforms = () => {
    setSelectedPlatforms(SUPPORTED_PLATFORMS.map((p) => p.id))
  }

  const handleSaveToggle = async (job, newSavedStatus) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === job.id || (j.title === job.title && j.company === job.company)
          ? { ...j, saved_status: newSavedStatus }
          : j
      )
    )

    toast[newSavedStatus ? 'success' : 'info'](
      newSavedStatus
        ? `Saved "${job.title}" at ${job.company} to Saved Jobs!`
        : `Removed "${job.title}" from Saved Jobs.`
    )

    if (newSavedStatus) {
      setRecentActivities((prev) => [
        {
          id: `save-${Date.now()}`,
          title: `Bookmarked ${job.company}`,
          desc: `${job.title} saved to pipeline`,
          time: 'Just now',
          icon: Bookmark,
          iconClass: 'text-[#7C3AED] dark:text-[#C4B5FD] bg-[#F3E8FF] dark:bg-[#241F3D] border-[#E9E5F5] dark:border-violet-400/20',
        },
        ...prev.slice(0, 3),
      ])
    }

    await toggleJobSaved(job.id, newSavedStatus, userId)
  }

  const handleApplyClick = (job) => {
    setActiveApplyingJob(job)
    setIsApplyModalOpen(true)
  }

  // Client-side derived KPIs
  const savedCount = useMemo(
    () => jobs.filter((j) => Boolean(j.saved_status)).length,
    [jobs]
  )
  const appliedFromJobsCount = useMemo(
    () => jobs.filter((j) => Boolean(j.applied_status) || j.applied_status === 'applied').length,
    [jobs]
  )
  const appliedCount = Math.max(appliedFromJobsCount, applications.length)

  const avgMatchScore = useMemo(() => {
    if (!jobs.length) return 0
    const sum = jobs.reduce((acc, j) => acc + (Number(j.match_score) || 0), 0)
    return Math.round(sum / jobs.length)
  }, [jobs])

  // Donut Chart Breakdown from `applications`
  const appStats = useMemo(() => {
    const applied = applications.filter((a) => a.status === 'applied').length
    const active = applications.filter((a) => ['in_queue', 'scanning', 'filling'].includes(a.status)).length
    const needsInfo = applications.filter((a) => ['missing_info', 'needs_review'].includes(a.status)).length
    const failed = applications.filter((a) => a.status === 'failed').length

    return [
      { key: 'applied', name: 'Applied', value: applied, color: '#7C3AED' },
      { key: 'active', name: 'In Progress', value: active, color: '#06B6D4' },
      { key: 'needs_info', name: 'Needs Review', value: needsInfo, color: '#F59E0B' },
      { key: 'failed', name: 'Failed', value: failed, color: '#EC4899' },
    ]
  }, [applications])

  const nonZeroAppStats = useMemo(() => appStats.filter((d) => d.value > 0), [appStats])

  // Week calendar days (Mon -> Sun)
  const weekDays = useMemo(() => {
    const start = startOfWeek(weekAnchor, { weekStartsOn: 1 })
    return Array.from({ length: 7 }, (_, idx) => addDays(start, idx))
  }, [weekAnchor])

  const completeness = calculateProfileCompleteness(profile)

  const defaultActivities = [
    {
      id: 'act-1',
      title: 'Discovered high-match jobs',
      desc: 'Synced fresh openings on Greenhouse & Glassdoor',
      time: lastFetchedAt ? 'Synced' : 'Ready',
      icon: Sparkles,
      iconClass: 'text-[#7C3AED] dark:text-[#C4B5FD] bg-[#F3E8FF] dark:bg-[#241F3D] border-[#E9E5F5] dark:border-violet-400/20',
    },
    {
      id: 'act-2',
      title: 'Profile analyzed by AI',
      desc: 'Extracted key skills & job role preferences',
      time: `${completeness.score}%`,
      icon: UserCheck,
      iconClass: 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      id: 'act-3',
      title: 'Resume active in storage',
      desc: 'Primary resume configured for application matching',
      time: 'Active',
      icon: FileText,
      iconClass: 'text-cyan-600 dark:text-cyan-300 bg-cyan-500/10 border-cyan-500/20',
    },
  ]

  const displayActivities =
    recentActivities.length > 0 ? recentActivities.slice(0, 3) : defaultActivities

  const kpiCards = [
    {
      label: 'Total Matches',
      value: jobs.length,
      icon: Briefcase,
      iconWrap: 'bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD]',
    },
    {
      label: 'Applied Jobs',
      value: appliedCount,
      icon: Send,
      iconWrap: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-300',
    },
    {
      label: 'Saved Jobs',
      value: savedCount,
      icon: Bookmark,
      iconWrap: 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300',
    },
    {
      label: 'Avg. Match Score',
      value: `${avgMatchScore}%`,
      icon: Target,
      iconWrap: 'bg-amber-500/12 text-amber-600 dark:text-amber-300',
    },
  ]

  return (
    <div className="w-full pb-16">
      {/* 1. Welcome Banner */}
      <WelcomeBanner
        userName={displayName}
        onSyncJobs={handleSyncJobs}
        isSyncing={isSyncing}
      />

      {/* 2. 4-Card KPI Strip (Client-side from jobs & applications) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-4 sm:p-5 flex items-center gap-3.5 violet-card-shadow transition-colors"
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${kpi.iconWrap}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xl sm:text-2xl font-extrabold text-[#1F2937] dark:text-white tracking-tight leading-none">
                  {kpi.value}
                </div>
                <div className="text-xs font-medium text-[#6B7280] dark:text-[#A19EB8] mt-1 truncate">
                  {kpi.label}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 3. Overview Bento Row (Donut + Recent Activity + Week Calendar / Readiness) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-7">
        {/* Card 1: Application Overview Donut */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-5 violet-card-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#1F2937] dark:text-white">
              Application Overview
            </h2>
            <Link
              to="/dashboard/applications"
              className="text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline inline-flex items-center gap-1"
            >
              <span>Details</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-[136px] h-[136px] shrink-0 flex items-center justify-center">
              {nonZeroAppStats.length > 0 ? (
                <ChartContainer config={CHART_CONFIG} className="w-[136px] h-[136px] aspect-square">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie
                      data={nonZeroAppStats}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={42}
                      outerRadius={60}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {nonZeroAppStats.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
              ) : (
                <svg className="w-full h-full" viewBox="0 0 120 120" aria-hidden="true">
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="transparent"
                    strokeWidth="14"
                    className="stroke-[#F3F0FF] dark:stroke-[#241F3D]"
                  />
                </svg>
              )}

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-lg font-extrabold text-[#1F2937] dark:text-white leading-none">
                  {applications.length}
                </span>
                <span className="text-[10px] font-medium text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
                  Applications
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              {appStats.map((item) => (
                <div key={item.key} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[#6B7280] dark:text-[#A19EB8] truncate">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-[#1F2937] dark:text-white ml-2">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Recent Activity */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-5 violet-card-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA]" />
              <h2 className="text-sm font-bold text-[#1F2937] dark:text-white">
                Recent Activity
              </h2>
            </div>
            <Link
              to="/dashboard/applications"
              className="text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {displayActivities.map((act) => {
              const Icon = act.icon || Sparkles
              return (
                <div key={act.id} className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${act.iconClass}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#1F2937] dark:text-white truncate">
                        {act.title}
                      </p>
                      <span className="text-[10px] font-medium text-[#6B7280] dark:text-[#A19EB8] shrink-0">
                        {act.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] mt-0.5 truncate">
                      {act.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Card 3: Week Calendar Strip + Quick Profile Readiness */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-5 violet-card-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#1F2937] dark:text-white">
                {format(weekAnchor, 'MMMM, yyyy')}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous week"
                  onClick={() => setWeekAnchor((d) => subWeeks(d, 1))}
                  className="p-1 rounded-lg border border-[#E9E5F5] dark:border-violet-400/20 text-[#6B7280] dark:text-[#A19EB8] hover:text-[#7C3AED] dark:hover:text-white hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next week"
                  onClick={() => setWeekAnchor((d) => addWeeks(d, 1))}
                  className="p-1 rounded-lg border border-[#E9E5F5] dark:border-violet-400/20 text-[#6B7280] dark:text-[#A19EB8] hover:text-[#7C3AED] dark:hover:text-white hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {weekDays.map((day) => {
                const isToday = isSameDay(day, today)
                return (
                  <div
                    key={day.toISOString()}
                    className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 transition-all ${
                      isToday
                        ? 'bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-white shadow-md shadow-violet-600/25'
                        : 'text-[#6B7280] dark:text-[#A19EB8]'
                    }`}
                  >
                    <span className={`text-[10px] font-medium ${isToday ? 'text-white/90' : ''}`}>
                      {format(day, 'EEE')}
                    </span>
                    <span className={`text-xs font-bold ${isToday ? 'text-white' : 'text-[#1F2937] dark:text-white'}`}>
                      {format(day, 'd')}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-[#E9E5F5] dark:border-violet-400/15 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#A19EB8]">
                Profile Readiness
              </div>
              <div className="text-xs font-bold text-[#1F2937] dark:text-white truncate">
                {completeness.score}% • {completeness.statusTitle}
              </div>
            </div>
            <Link
              to="/dashboard/profile"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] text-xs font-semibold hover:bg-[#E9D5FF] dark:hover:bg-[#2D274D] transition-colors shrink-0"
            >
              <span>Edit Profile</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Main Workspace Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Platform Selector & Top Job Matches */}
        <div className="lg:col-span-8 space-y-5">
          {/* Status Notification Banner */}
          {syncWarning && (
            <div className="p-3.5 rounded-2xl border border-[#E9E5F5] dark:border-violet-400/20 bg-white dark:bg-[#181528] text-[#1F2937] dark:text-[#F8F7FF] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 violet-card-shadow">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center shrink-0">
                  <Info className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#C4B5FD]" />
                </div>
                <div>
                  <p className="font-semibold text-[#1F2937] dark:text-white">
                    Please retry after some time
                  </p>
                  <p className="text-[#6B7280] dark:text-[#A19EB8] text-[11px] mt-0.5">
                    Job listings are up to date. Please retry after some time to check for new updates.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSyncJobs}
                  disabled={isSyncing}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Refreshing...' : 'Refresh'}
                </button>
                <button
                  type="button"
                  onClick={() => setSyncWarning(null)}
                  className="p-1 rounded-lg text-[#6B7280] hover:text-[#1F2937] dark:hover:text-white transition-colors cursor-pointer"
                  aria-label="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Selectable Job Platform Cards */}
          <PlatformSelector
            selectedPlatforms={selectedPlatforms}
            onTogglePlatform={handleTogglePlatform}
            onSelectAll={handleSelectAllPlatforms}
            platformJobCounts={platformJobCounts}
            totalMatches={sortedAndFilteredJobs.length}
          />

          {/* Section Header: Top Job Matches and Sort Dropdown */}
          <div className="flex items-center justify-between gap-4 pt-1 mb-1">
            <h2 className="text-lg font-bold text-[#1F2937] dark:text-[#F8F7FF]">
              Top Job Matches
            </h2>

            <div className="relative shrink-0">
              <select
                aria-label="Sort job matches"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-white dark:bg-[#181528] hover:bg-[#F8F7FF] dark:hover:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] text-xs font-semibold rounded-xl pl-3.5 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 cursor-pointer shadow-2xs transition-colors"
              >
                <option value="match_score">Highest Match %</option>
                <option value="salary">Salary (High to Low)</option>
                <option value="newest">Recently Posted</option>
                <option value="company">Company (A-Z)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#A19EB8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Top Job Matches List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <JobsErrorState errorMessage={error} onRetry={handleSyncJobs} />
          ) : sortedAndFilteredJobs.length === 0 ? (
            <JobsEmptyState
              title="No jobs matching selected platforms"
              description="You have filtered out all current positions. Choose additional platform cards or reset to browse all verified listings."
              onResetFilters={handleSelectAllPlatforms}
              onSyncJobs={handleSyncJobs}
            />
          ) : (
            <div className="space-y-4">
              {sortedAndFilteredJobs.map((job) => (
                <JobCard
                  key={job.id || `${job.company}-${job.title}`}
                  job={job}
                  onSaveToggle={handleSaveToggle}
                  onApplyClick={handleApplyClick}
                  isSaved={Boolean(job.saved_status)}
                  isApplied={Boolean(job.applied_status) || job.applied_status === 'applied'}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar: Job Preferences & Profile Completeness */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <HomeRightSidebar
            profile={profile}
            user={user}
            onPreferencesUpdated={handlePreferencesUpdated}
          />
        </div>
      </div>

      {/* Dual Apply Dialog */}
      <DualApplyModal
        isOpen={isApplyModalOpen}
        job={activeApplyingJob}
        onClose={() => setIsApplyModalOpen(false)}
        onAppliedSuccess={(job, method) => {
          setJobs((prev) =>
            prev.map((j) =>
              j.id === job.id || (j.title === job.title && j.company === job.company)
                ? { ...j, applied_status: true }
                : j
            )
          )
          setRecentActivities((prev) => [
            {
              id: `apply-${Date.now()}`,
              title: `Applied to ${job.company}`,
              desc: `${job.title} (${method === 'auto' ? 'AI Auto-Apply' : 'Manual'})`,
              time: 'Just now',
              icon: CheckCircle2,
              iconClass: 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
            },
            ...prev.slice(0, 3),
          ])
        }}
      />
    </div>
  )
}
