import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import { Briefcase, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import ApplicationStatusTabs from '../../components/layout/ApplicationStatusTabs'
import JobCard from '../../components/jobs/JobCard'
import JobCardSkeleton from '../../components/jobs/JobCardSkeleton'
import JobsErrorState from '../../components/jobs/JobsErrorState'
import {
  getAppliedJobs,
  toggleJobSaved,
} from '../../services/jobsService'
import { MANUAL_APPLY_CONFIRMED_EVENT } from '../../lib/manualApplyTracker'

export default function AppliedJobsPage() {
  const { user } = useAuth()
  const userId = user?.id
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadApplied = useCallback(async () => {
    setError(null)
    try {
      const data = await getAppliedJobs(userId)
      setJobs(data || [])
    } catch (err) {
      console.error('Error loading applied jobs:', err)
      setError(err.message || 'Failed to load applied jobs.')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadApplied()
    })
    const handleManualConfirmed = () => {
      loadApplied()
    }
    window.addEventListener(MANUAL_APPLY_CONFIRMED_EVENT, handleManualConfirmed)
    return () => {
      active = false
      window.removeEventListener(MANUAL_APPLY_CONFIRMED_EVENT, handleManualConfirmed)
    }
  }, [loadApplied])

  const handleSaveToggle = async (job, newSavedStatus) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, saved_status: newSavedStatus } : j))
    )
    toast[newSavedStatus ? 'success' : 'info'](
      newSavedStatus ? 'Job bookmarked!' : 'Removed from bookmarks.'
    )
    await toggleJobSaved(job.id, newSavedStatus, userId)
  }

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9E5F5] dark:border-violet-400/15 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] dark:text-[#F8F7FF] tracking-tight">
            Applied Jobs
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
            Jobs you have applied to and are currently tracking.
          </p>
        </div>

        <ApplicationStatusTabs appliedCount={jobs.length} />
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <JobsErrorState errorMessage={error} onRetry={loadApplied} />
      ) : jobs.length === 0 ? (
        <div className="w-full bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center violet-card-shadow">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#1F2937] dark:text-white mb-2">
            No Applied Jobs Yet
          </h3>
          <p className="text-sm text-[#6B7280] dark:text-[#A19EB8] max-w-md leading-relaxed mb-6">
            When you click &ldquo;Open Job URL to Apply&rdquo; on any job card and submit, your application will appear here for tracking.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-sm font-semibold shadow-md shadow-violet-600/20 transition-all"
          >
            <Briefcase className="w-4 h-4" />
            <span>View Job Matches</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-[#6B7280] dark:text-[#A19EB8]">
            <span>
              You have submitted <strong className="text-[#1F2937] dark:text-white">{jobs.length}</strong>{' '}
              {jobs.length === 1 ? 'application' : 'applications'}
            </span>
          </div>
          {jobs.map((job) => (
            <JobCard
              key={job.id || `${job.company}-${job.title}`}
              job={job}
              onSaveToggle={handleSaveToggle}
              isSaved={Boolean(job.saved_status)}
              isApplied={true}
            />
          ))}
        </div>
      )}
    </div>
  )
}
