import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Filter,
  RefreshCw,
  Briefcase,
  X,
  MapPin,
  Sparkles,
  Building2,
  Layers,
  AlertCircle,
} from 'lucide-react'
import JobCard from '../../components/jobs/JobCard'
import JobCardSkeleton from '../../components/jobs/JobCardSkeleton'
import JobsEmptyState from '../../components/jobs/JobsEmptyState'
import JobsErrorState from '../../components/jobs/JobsErrorState'
import DualApplyModal from '../../components/jobs/DualApplyModal'
import {
  getJobsForUser,
  toggleJobSaved,
  markJobAsApplied,
} from '../../services/jobsService'
import { SUPPORTED_PLATFORMS } from '../../lib/platforms'

export default function JobsPage() {
  const { user } = useAuth()

  // State
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [syncWarning, setSyncWarning] = useState(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastFetchedAt, setLastFetchedAt] = useState(null)

  // Filters State
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState([]) // empty = all
  const [jobTypeFilter, setJobTypeFilter] = useState('all')
  const [experienceFilter, setExperienceFilter] = useState('all')
  const [sortBy, setSortBy] = useState('match_score') // 'match_score' | 'salary' | 'newest' | 'company'

  // Apply modal
  const [activeApplyingJob, setActiveApplyingJob] = useState(null)
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false)

  // Load jobs from Supabase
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
                toast.info('Jobs are up-to-date (served from cache).')
              } else {
                toast.success(
                  `Fetched ${result.jobs?.length || 0} fresh jobs from job platforms!`
                )
              }
              if (result.warning) {
                toast.warning(`API note: ${result.warning}`)
              }
            }
          }
        }
      } catch (err) {
        console.error('Error fetching jobs:', err)
        setError(err.message || 'Failed to load jobs.')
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

  // Toggle platform filter
  const togglePlatform = (platformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platformId)
        ? prev.filter((p) => p !== platformId)
        : [...prev, platformId]
    )
  }

  // Save / Bookmark handler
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

    await toggleJobSaved(job.id, newSavedStatus, user?.id)
  }

  // Apply Click & Confirmation
  const handleApplyClick = (job) => {
    setActiveApplyingJob(job)
    setIsApplyModalOpen(true)
  }

  const handleConfirmApplied = async (job) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === job.id || (j.title === job.title && j.company === job.company)
          ? { ...j, applied_status: true }
          : j
      )
    )

    toast.success(
      `Marked "${job.title}" at ${job.company} as Applied! View in Application Status.`
    )

    await markJobAsApplied(job, user?.id)
  }

  // Filtered and Sorted Jobs computation
  const filteredJobs = useMemo(() => {
    let result = [...jobs]

    // 1. Text Search Query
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

    // 2. Selected Platform Filter
    if (selectedPlatforms.length > 0) {
      result = result.filter((j) => {
        const plat = (j.platform || j.source_platform || '').toLowerCase()
        return selectedPlatforms.some(
          (sp) => sp.toLowerCase() === plat || sp.toLowerCase() === plat
        )
      })
    }

    // 3. Job Type Filter
    if (jobTypeFilter !== 'all') {
      result = result.filter((j) =>
        (j.job_type || '').toLowerCase().includes(jobTypeFilter.toLowerCase())
      )
    }

    // 4. Experience Level Filter
    if (experienceFilter !== 'all') {
      result = result.filter((j) =>
        (j.experience_level || '').toLowerCase().includes(experienceFilter.toLowerCase())
      )
    }

    // 5. Sorting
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold mb-2">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Opportunities Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Browse Jobs
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Explore verified opportunities across Greenhouse, Indeed, Naukri, and Glassdoor.
          </p>
        </div>

        {/* Sync Button */}
          <div className="flex items-center gap-3">
          {lastFetchedAt && (
              <span className="hidden sm:flex items-center gap-1 text-xs text-slate-500 bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-1">
                Last synced: {new Date(lastFetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          <button
            onClick={() => loadJobs(true)}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-indigo-400 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Jobs'}</span>
          </button>
        </div>
      </div>

      {/* Live Sync Incomplete / Fallback Banner */}
      {syncWarning && (
        <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <p className="font-semibold text-amber-300">
                Live API sync could not finish ({syncWarning.message})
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

      {/* Search & Filter Bar Container */}
      <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        {/* Row 1: Search input + Sort By dropdown */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by role, company, skills (e.g. React, Bangalore, Swiggy)..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort By Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none pl-9 pr-8 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 cursor-pointer"
              >
                <option value="match_score">Highest Match %</option>
                <option value="salary">Salary (High to Low)</option>
                <option value="newest">Recently Posted</option>
                <option value="company">Company (A-Z)</option>
              </select>
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Row 2: Selected Job Platforms Filter Badges with Logos */}
        <div className="pt-2 border-t border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mr-1">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              Platforms:
            </span>

            {SUPPORTED_PLATFORMS.map((plat) => {
              const isSelected = selectedPlatforms.includes(plat.id)
              return (
                <button
                  key={plat.id}
                  onClick={() => togglePlatform(plat.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50 shadow-sm ring-1 ring-indigo-500/30'
                      : 'bg-slate-950/60 hover:bg-slate-950 text-slate-400 hover:text-slate-200 border-slate-800'
                  }`}
                >
                  <img
                    src={plat.logo}
                    alt={plat.name}
                    className="w-3.5 h-3.5 object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none'
                    }}
                  />
                  <span>{plat.name}</span>
                </button>
              )
            })}
          </div>

          {/* Quick Clear Button */}
          {hasActiveFilters && (
            <button
              onClick={resetAllFilters}
              className="text-xs text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1 self-start md:self-auto cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Row 3: Secondary Filters (Job Type & Experience) */}
        <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-slate-800/40 text-xs">
          {/* Job Type Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-medium">Type:</span>
            <select
              value={jobTypeFilter}
              onChange={(e) => setJobTypeFilter(e.target.value)}
              className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="full-time">Full-time</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="internship">Internship</option>
            </select>
          </div>

          {/* Experience Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-medium">Experience:</span>
            <select
              value={experienceFilter}
              onChange={(e) => setExperienceFilter(e.target.value)}
              className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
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
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Showing <strong className="text-slate-200">{filteredJobs.length}</strong> of{' '}
          <strong className="text-slate-200">{jobs.length}</strong> available openings
        </span>
        {hasActiveFilters && (
          <span className="text-indigo-400">Filters applied</span>
        )}
      </div>

      {/* Job Listings List Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <JobsErrorState errorMessage={error} onRetry={() => loadJobs(true)} />
      ) : filteredJobs.length === 0 ? (
        <JobsEmptyState
          title="No opportunities match your search"
          description="Try adjusting your keywords, selecting different job platforms, or clearing filters to view more positions."
          onResetFilters={resetAllFilters}
          onSyncJobs={() => loadJobs(true)}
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

      {/* Dual Apply Dialog (Manual vs AI Auto-Apply) */}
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
