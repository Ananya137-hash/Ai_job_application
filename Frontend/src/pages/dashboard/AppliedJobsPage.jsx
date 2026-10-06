import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import { Send, Briefcase, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import ApplicationStatusTabs from '../../components/layout/ApplicationStatusTabs'
import JobCard from '../../components/jobs/JobCard'
import JobCardSkeleton from '../../components/jobs/JobCardSkeleton'
import JobsErrorState from '../../components/jobs/JobsErrorState'
import {
  getAppliedJobs,
  toggleJobSaved,
} from '../../services/jobsService'

export default function AppliedJobsPage() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadApplied = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getAppliedJobs(user?.id)
      setJobs(data || [])
    } catch (err) {
      console.error('Error loading applied jobs:', err)
      setError(err.message || 'Failed to load applied jobs.')
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    loadApplied()
  }, [loadApplied])

  const handleSaveToggle = async (job, newSavedStatus) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, saved_status: newSavedStatus } : j))
    )
    toast[newSavedStatus ? 'success' : 'info'](
      newSavedStatus ? 'Job bookmarked!' : 'Removed from bookmarks.'
    )
    await toggleJobSaved(job.id, newSavedStatus, user?.id)
  }

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold mb-2">
            <Send className="w-3.5 h-3.5" />
            <span>Applications Tracker</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Applied Jobs
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Jobs you have applied to via manual submission or AI autopilot.
          </p>
        </div>

        <ApplicationStatusTabs />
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
        <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-slate-100 mb-2">
            No Applied Jobs Yet
          </h3>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
            When you click "Apply Now" on any job card and confirm submission, your application will appear here for tracking.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
          >
            <Briefcase className="w-4 h-4" />
            <span>View Job Matches</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-slate-400">
            <span>You have submitted <strong className="text-slate-200">{jobs.length}</strong> {jobs.length === 1 ? 'application' : 'applications'}</span>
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
