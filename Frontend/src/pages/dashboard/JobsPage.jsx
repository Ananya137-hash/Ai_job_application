import { useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import {
  Search,
  ArrowUpDown,
  RefreshCw,
  X,
  Info,
} from 'lucide-react'
import JobCard from '../../components/jobs/JobCard'
import JobCardSkeleton from '../../components/jobs/JobCardSkeleton'
import JobsEmptyState from '../../components/jobs/JobsEmptyState'
import JobsErrorState from '../../components/jobs/JobsErrorState'
import DualApplyModal from '../../components/jobs/DualApplyModal'
import {
  getJobsForUser,
  toggleJobSaved,
} from '../../services/jobsService'
import { SUPPORTED_PLATFORMS } from '../../lib/platforms'
import {
  MANUAL_APPLY_CONFIRMED_EVENT,
  JOB_SAVED_EVENT,
} from '../../lib/manualApplyTracker'

export default function JobsPage() {
  const { user } = useAuth()
  const userId = user?.id

  // State
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [syncWarning, setSyncWarning] = useState(null)
  const [isSyncing, setIsSyncing] = useState(false)

  // Filters State
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState([]) // empty = all
  const [jobTypeFilter, setJobTypeFilter] = useState('all')
  const [experienceFilter, setExperienceFilter] = useState('all')
  const [sortBy, setSortBy] = useState('match_score')

  // Apply modal
  const [activeApplyingJob, setActiveApplyingJob] = useState(null)
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false)

  const loadJobs = useCallback(
    async (forceRefresh = false) => {
      try {
        const result = await getJobsForUser(userId, forceRefresh)
        if (result.error && (!result.jobs || result.jobs.length === 0)) {
          setError('Job listings are temporarily unavailable. Please retry after some time.')
          setSyncWarning(null)
          setJobs([])
        } else {
          setError(null)
          setJobs(result.jobs || [])

          if (result.isFallback || (result.error && result.jobs && result.jobs.length > 0)) {
            setSyncWarning({ cachedDate: result.lastFetchedAt })
            if (forceRefresh) {
              toast.info('Please retry after some time.')
            }
          } else {
            setSyncWarning(null)
            if (forceRefresh) {
              if (result.fromCache) {
                toast.info('Jobs are up to date.')
              } else {
                toast.success(`Fetched ${result.jobs?.length || 0} fresh jobs from job platforms!`)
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
      if (active) loadJobs(false)
    })
    return () => {
      active = false
    }
  }, [loadJobs])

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
  }, [])

  const handleSync = () => {
    setIsSyncing(true)
    loadJobs(true)
  }

  const togglePlatform = (platformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platformId)
        ? prev.filter((p) => p !== platformId)
        : [...prev, platformId]
    )
  }

  // Count jobs per platform for horizontal tab counts
  const platformCounts = useMemo(() => {
    const counts = {}
    SUPPORTED_PLATFORMS.forEach((p) => {
      counts[p.id] = 0
    })
    jobs.forEach((j) => {
      const plat = (j.platform || j.source_platform || '').toLowerCase()
      SUPPORTED_PLATFORMS.forEach((p) => {
        if (plat === p.id.toLowerCase() || plat === p.name.toLowerCase()) {
          counts[p.id] += 1
        }
      })
    })
    return counts
  }, [jobs])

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
        ? `Saved "${job.title}" to Saved Jobs!`
        : `Removed "${job.title}" from Saved Jobs.`
    )

    await toggleJobSaved(job.id, newSavedStatus, userId)
  }

  const handleApplyClick = (job) => {
    setActiveApplyingJob(job)
    setIsApplyModalOpen(true)
  }

  const filteredJobs = useMemo(() => {
    let result = [...jobs]

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter((j) => {
        const titleMatch = (j.title || '').toLowerCase().includes(q)
        const companyMatch = (j.company || '').toLowerCase().includes(q)
        const locationMatch = (j.location || '').toLowerCase().includes(q)
        const descMatch = (j.description || '').toLowerCase().includes(q)
        const tagsMatch = Array.isArray(j.tags)
          ? j.tags.some((t) => t.toLowerCase().includes(q))
          : false
        return titleMatch || companyMatch || locationMatch || descMatch || tagsMatch
      })
    }

    if (selectedPlatforms.length > 0) {
      result = result.filter((j) => {
        const plat = (j.platform || j.source_platform || '').toLowerCase()
        return selectedPlatforms.some((sp) => sp.toLowerCase() === plat)
      })
    }

    if (jobTypeFilter !== 'all') {
      result = result.filter((j) =>
        (j.job_type || '').toLowerCase().includes(jobTypeFilter.toLowerCase())
      )
    }

    if (experienceFilter !== 'all') {
      result = result.filter((j) =>
        (j.experience_level || '').toLowerCase().includes(experienceFilter.toLowerCase())
      )
    }

    result.sort((a, b) => {
      if (sortBy === 'match_score') {
        return (b.match_score || 0) - (a.match_score || 0)
      }
      if (sortBy === 'salary') {
        const parseMaxSal = (s) => {
          if (!s) return 0
          const matches = s.match(/\d+(\.\d+)?/g)
          return matches ? parseFloat(matches[matches.length - 1]) : 0
        }
        return parseMaxSal(b.salary) - parseMaxSal(a.salary)
      }
      if (sortBy === 'company') {
        return (a.company || '').localeCompare(b.company || '')
      }
      if (sortBy === 'newest') {
        return new Date(b.created_at || b.fetched_at || 0) - new Date(a.created_at || a.fetched_at || 0)
      }
      return 0
    })

    return result
  }, [jobs, searchQuery, selectedPlatforms, jobTypeFilter, experienceFilter, sortBy])

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedPlatforms.length > 0 ||
    jobTypeFilter !== 'all' ||
    experienceFilter !== 'all' ||
    sortBy !== 'match_score'

  const resetAllFilters = () => {
    setSearchQuery('')
    setSelectedPlatforms([])
    setJobTypeFilter('all')
    setExperienceFilter('all')
    setSortBy('match_score')
  }

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Top Header & Sync Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9E5F5] dark:border-violet-400/15 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] dark:text-[#F8F7FF] tracking-tight">
            Browse Jobs
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
            Discover and apply to verified opportunities across Greenhouse, Indeed, Naukri, and Glassdoor.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-xs sm:text-sm font-semibold transition-all shadow-md shadow-violet-600/20 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Jobs'}</span>
          </button>
        </div>
      </div>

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
              onClick={handleSync}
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

      {/* Search & Filter Bar Container */}
      <div className="bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-2xl p-4 sm:p-5 violet-card-shadow space-y-4">
        {/* Row 1: Search input + Sort By dropdown */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF] dark:text-[#A19EB8]" />
            <input
              type="text"
              aria-label="Search job title, company, or skills"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search job title, company, keyword (e.g. React, Bangalore, Swiggy)..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] placeholder-[#9CA3AF] dark:placeholder-[#6B6785] text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#1F2937] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <select
                aria-label="Sort jobs"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none pl-9 pr-8 py-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] cursor-pointer"
              >
                <option value="match_score">Highest Match %</option>
                <option value="salary">Salary (High to Low)</option>
                <option value="newest">Recently Posted</option>
                <option value="company">Company (A-Z)</option>
              </select>
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Row 2: Horizontal Pill Tabs matching Infographic */}
        <div className="pt-3 border-t border-[#E9E5F5] dark:border-violet-400/15 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedPlatforms([])}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                selectedPlatforms.length === 0
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white border-transparent shadow-md shadow-violet-600/20'
                  : 'bg-[#F8F7FF] dark:bg-[#131122] hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] text-[#6B7280] dark:text-[#A19EB8] border-[#E9E5F5] dark:border-violet-400/20'
              }`}
            >
              <span>All Boards ({jobs.length})</span>
            </button>

            {SUPPORTED_PLATFORMS.map((plat) => {
              const isSelected = selectedPlatforms.includes(plat.id)
              return (
                <button
                  key={plat.id}
                  type="button"
                  onClick={() => togglePlatform(plat.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD] border-[#7C3AED]/45 shadow-2xs ring-1 ring-[#7C3AED]/25'
                      : 'bg-[#F8F7FF] dark:bg-[#131122] hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white border-[#E9E5F5] dark:border-violet-400/20'
                  }`}
                >
                  <img
                    src={plat.logo}
                    alt=""
                    className="w-3.5 h-3.5 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                  <span>
                    {plat.name} ({platformCounts[plat.id] || 0})
                  </span>
                </button>
              )
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 font-semibold flex items-center gap-1 self-start md:self-auto cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Row 3: Secondary Filters */}
        <div className="flex items-center gap-4 flex-wrap pt-3 border-t border-[#E9E5F5] dark:border-violet-400/15 text-xs">
          <div className="flex items-center gap-2">
            <label htmlFor="jobs-type-filter" className="text-[#6B7280] dark:text-[#A19EB8] font-medium">
              Type:
            </label>
            <select
              id="jobs-type-filter"
              value={jobTypeFilter}
              onChange={(e) => setJobTypeFilter(e.target.value)}
              className="bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 rounded-xl px-2.5 py-1.5 text-[#1F2937] dark:text-[#F8F7FF] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="full-time">Full-time</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="internship">Internship</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="jobs-exp-filter" className="text-[#6B7280] dark:text-[#A19EB8] font-medium">
              Experience:
            </label>
            <select
              id="jobs-exp-filter"
              value={experienceFilter}
              onChange={(e) => setExperienceFilter(e.target.value)}
              className="bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 rounded-xl px-2.5 py-1.5 text-[#1F2937] dark:text-[#F8F7FF] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 cursor-pointer"
            >
              <option value="all">All Levels</option>
              <option value="fresher">Fresher / 0-1 yr</option>
              <option value="0-2">0-2 yrs</option>
              <option value="1-3">1-3 yrs</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A19EB8] px-1">
        <span>
          <strong className="text-[#1F2937] dark:text-white font-bold">{filteredJobs.length}</strong> job{' '}
          {filteredJobs.length === 1 ? 'match' : 'matches'}{' '}
          <span className="opacity-80">(of {jobs.length} available openings)</span>
        </span>
        {hasActiveFilters && (
          <span className="text-[#7C3AED] dark:text-[#A78BFA] font-semibold">Filters applied</span>
        )}
      </div>

      {/* Job Listings */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <JobsErrorState errorMessage={error} onRetry={handleSync} />
      ) : filteredJobs.length === 0 ? (
        <JobsEmptyState
          title="No opportunities match your search"
          description="Try adjusting your keywords, selecting different job platforms, or clearing filters to view more positions."
          onResetFilters={resetAllFilters}
          onSyncJobs={handleSync}
        />
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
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

      {/* Dual Apply Dialog */}
      <DualApplyModal
        isOpen={isApplyModalOpen}
        job={activeApplyingJob}
        onClose={() => setIsApplyModalOpen(false)}
        onAppliedSuccess={(job) => {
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
