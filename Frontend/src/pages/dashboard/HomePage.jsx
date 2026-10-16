import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import {
  Sparkles,
  TrendingUp,
  Filter,
  CheckCircle2,
  RefreshCw,
  Layers,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  AlertCircle,
} from 'lucide-react'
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
  toggleJobSaved,
  markJobAsApplied,
} from '../../services/jobsService'
import { SUPPORTED_PLATFORMS } from '../../lib/platforms'

export default function HomePage() {
  const { user, profile } = useAuth()

  // State
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [syncWarning, setSyncWarning] = useState(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastFetchedAt, setLastFetchedAt] = useState(null)
  const [sortBy, setSortBy] = useState('match_score')

  // Selected platforms for multi-select (default: all supported platforms selected)
  const [selectedPlatforms, setSelectedPlatforms] = useState(
    SUPPORTED_PLATFORMS.map((p) => p.id)
  )

  // Interactive apply confirmation modal state
  const [activeApplyingJob, setActiveApplyingJob] = useState(null)
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false)

  // Recent activity stream for sidebar
  const [recentActivities, setRecentActivities] = useState([])

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Applicant'

  // Load jobs from Supabase with 6-hour caching logic
  const loadJobs = useCallback(
    async (forceRefresh = false) => {
      if (forceRefresh) setIsSyncing(true)
      else setLoading(true)
      setError(null)

      try {
        const result = await getJobsForUser(user?.id, forceRefresh)
        if (result.error && (!result.jobs || result.jobs.length === 0)) {
          setError(result.error)
          setSyncWarning(null)
          setJobs([])
        } else {
          setJobs(result.jobs || [])
          setLastFetchedAt(result.lastFetchedAt)

          // Check if fallback was returned due to live API call failure
          if (result.isFallback || (result.error && result.jobs && result.jobs.length > 0)) {
            const warnMsg = result.error || 'Live search could not finish'
            setSyncWarning({
              message: warnMsg,
              cachedDate: result.lastFetchedAt,
            })
            if (forceRefresh) {
              toast.error(`Live sync failed: ${warnMsg}. Displaying previously cached listings.`)
            }
          } else {
            setSyncWarning(null)
            if (forceRefresh) {
              if (result.fromCache) {
                toast.info('Listings are up to date (served from cache).')
              } else {
                toast.success('Synced latest matching opportunities with Supabase!')
                // Add to activity stream
                setRecentActivities((prev) => [
                  {
                    id: `sync-${Date.now()}`,
                    title: 'Synced job discovery feed',
                    desc: `Updated verified listings across 4 platforms`,
                    time: 'Just now',
                    icon: RefreshCw,
                    iconColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
                  },
                  ...prev.slice(0, 4),
                ])
              }
            }
          }
        }
      } catch (err) {
        console.error('Error fetching jobs:', err)
        setError(err.message || 'Failed to fetch jobs from database.')
        setSyncWarning(null)
      } finally {
        setLoading(false)
        setIsSyncing(false)
      }
    },
    [user?.id]
  )

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  // When preferences change, re-fetch jobs with force refresh
  const handlePreferencesUpdated = () => {
    loadJobs(true)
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
      return selectedPlatforms.some(
        (sel) => sel.toLowerCase() === pName || sel.toLowerCase() === pName
      )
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

  // Multi-select platform toggle handler
  const handleTogglePlatform = (platformId) => {
    setSelectedPlatforms((prev) => {
      if (prev.length === SUPPORTED_PLATFORMS.length) {
        // If all were active, clicking one isolates it
        return [platformId]
      }
      if (prev.includes(platformId)) {
        const next = prev.filter((id) => id !== platformId)
        return next.length === 0 ? SUPPORTED_PLATFORMS.map((p) => p.id) : next
      } else {
        return [...prev, platformId]
      }
    })
  }

  const handleSelectAllPlatforms = () => {
    setSelectedPlatforms(SUPPORTED_PLATFORMS.map((p) => p.id))
  }

  const handleClearAllPlatforms = () => {
    setSelectedPlatforms([])
  }

  // Save / Bookmark toggle handler
  const handleSaveToggle = async (job, newSavedStatus) => {
    // 1. Optimistic UI update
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

    // Add activity
    if (newSavedStatus) {
      setRecentActivities((prev) => [
        {
          id: `save-${Date.now()}`,
          title: `Bookmarked ${job.company}`,
          desc: `${job.title} saved to pipeline`,
          time: 'Just now',
          icon: Sparkles,
          iconColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
        },
        ...prev.slice(0, 4),
      ])
    }

    // 2. Persist to Supabase
    await toggleJobSaved(job.id, newSavedStatus, user?.id)
  }

  // Handle user clicking "Apply Now" on a job card
  const handleApplyClick = (job) => {
    setActiveApplyingJob(job)
    setIsApplyModalOpen(true)
  }

  // Handle user confirming "Yes, I Applied" from the modal
  const handleConfirmApplied = async (job) => {
    // 1. Optimistic UI update
    setJobs((prev) =>
      prev.map((j) =>
        j.id === job.id || (j.title === job.title && j.company === job.company)
          ? { ...j, applied_status: true }
          : j
      )
    )

    toast.success(
      `Marked "${job.title}" at ${job.company} as Applied! Tracked in your pipeline.`
    )

    // Add activity
    setRecentActivities((prev) => [
      {
        id: `apply-${Date.now()}`,
        title: `Applied to ${job.company}`,
        desc: `${job.title} submission tracked in pipeline`,
        time: 'Just now',
        icon: CheckCircle2,
        iconColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      },
      ...prev.slice(0, 4),
    ])

    // 2. Persist to Supabase jobs & applications tables
    await markJobAsApplied(job, user?.id)
  }

  const savedCount = useMemo(
    () => jobs.filter((j) => Boolean(j.saved_status)).length,
    [jobs]
  )
  const appliedCount = useMemo(
    () => jobs.filter((j) => Boolean(j.applied_status) || j.applied_status === 'applied').length,
    [jobs]
  )

  return (
    <div className="w-full pb-16">
      {/* 1. Welcome Banner */}
      <WelcomeBanner
        userName={displayName}
        jobCount={jobs.length}
        onSyncJobs={() => loadJobs(true)}
        isSyncing={isSyncing}
        lastFetchedAt={lastFetchedAt}
      />

      {/* 2. Main Layout: Two Column Responsive Grid (Left: Platform selector & Top Job Matches, Right: Sidebar) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Platform Selector & Top Job Matches (lg:col-span-8 or xl:col-span-9) */}
        <div className="lg:col-span-8 xl:col-span-8 space-y-6">
          {/* Live Sync Incomplete / Fallback Banner */}
          {syncWarning && (
            <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <p className="font-semibold text-amber-300">
                    Live API sync could not complete ({syncWarning.message})
                  </p>
                  <p className="text-amber-400/80 text-[11px] mt-0.5">
                    Displaying cached listings{syncWarning.cachedDate ? ` from ${new Date(syncWarning.cachedDate).toLocaleDateString()} ${new Date(syncWarning.cachedDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ' from previous session'}.
                  </p>
                </div>
              </div>
              <button
                onClick={() => loadJobs(true)}
                disabled={isSyncing}
                className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/30 font-medium text-xs shrink-0 flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Syncing...' : 'Retry Live Sync'}
              </button>
            </div>
          )}

          {/* Selectable Job Platform Cards with Multiple Select Option (Matches Reference Screenshot) */}
          <PlatformSelector
            selectedPlatforms={selectedPlatforms}
            onTogglePlatform={handleTogglePlatform}
            onSelectAll={handleSelectAllPlatforms}
            onClearAll={handleClearAllPlatforms}
            platformJobCounts={platformJobCounts}
            totalMatches={sortedAndFilteredJobs.length}
          />

          {/* Section Header: Top Job Matches with "Ranked by ATS Match" and Sort Pill */}
          <div className="flex items-center justify-between gap-4 pt-1 mb-1">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold text-slate-100">
                Top Job Matches
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-semibold">
                Ranked by ATS Match
              </span>
            </div>

            {/* Sort Dropdown styled as pill matching reference */}
            <div className="relative shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-semibold rounded-xl pl-3.5 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer shadow-sm transition-colors"
              >
                <option value="match_score">Highest Match %</option>
                <option value="salary">Salary (High to Low)</option>
                <option value="newest">Recently Posted</option>
                <option value="company">Company (A-Z)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Top Job Matches List Content State */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <JobsErrorState errorMessage={error} onRetry={() => loadJobs(true)} />
          ) : sortedAndFilteredJobs.length === 0 ? (
            <JobsEmptyState
              title="No jobs matching selected platforms"
              description="You have filtered out all current positions. Choose additional platform cards or reset to browse all verified listings."
              onResetFilters={handleSelectAllPlatforms}
              onSyncJobs={() => loadJobs(true)}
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

        {/* Right Sidebar: Profile Completeness (with Circular SVG Ring & Recommended Steps) and Recent Activity */}
        <div className="lg:col-span-4 xl:col-span-4 lg:sticky lg:top-24">
          <HomeRightSidebar
            profile={profile}
            user={user}
            savedCount={savedCount}
            appliedCount={appliedCount}
            recentActivities={recentActivities}
            onPreferencesUpdated={handlePreferencesUpdated}
          />
        </div>
      </div>

      {/* 3. Dual Apply Dialog (Manual vs AI Auto-Apply) */}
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
        }}
      />
    </div>
  )
}
