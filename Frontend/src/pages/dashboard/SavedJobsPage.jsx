import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import { Bookmark, RefreshCw, Briefcase, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import ApplicationStatusTabs from '../../components/layout/ApplicationStatusTabs'
import JobCard from '../../components/jobs/JobCard'
import JobCardSkeleton from '../../components/jobs/JobCardSkeleton'
import JobsEmptyState from '../../components/jobs/JobsEmptyState'
import JobsErrorState from '../../components/jobs/JobsErrorState'
import DualApplyModal from '../../components/jobs/DualApplyModal'
import {
  getSavedJobs,
  toggleJobSaved,
  markJobAsApplied,
} from '../../services/jobsService'

export default function SavedJobsPage() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Apply confirmation modal
  const [activeApplyingJob, setActiveApplyingJob] = useState(null)
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false)

  const loadSaved = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getSavedJobs(user?.id)
      setJobs(data || [])
    } catch (err) {
      console.error('Error loading saved jobs:', err)
      setError(err.message || 'Failed to load saved jobs.')
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    loadSaved()
  }, [loadSaved])

  const handleSaveToggle = async (job, newSavedStatus) => {
    // If unsaved, remove from this view
    if (!newSavedStatus) {
      setJobs((prev) => prev.filter((j) => j.id !== job.id))
      toast.info(`Removed "${job.title}" from Saved Jobs.`)
    } else {
      toast.success(`Job saved.`)
    }
    await toggleJobSaved(job.id, newSavedStatus, user?.id)
  }

  const handleApplyClick = (job) => {
    setActiveApplyingJob(job)
    setIsApplyModalOpen(true)
  }

  const handleConfirmApplied = async (job) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, applied_status: true } : j))
    )
    toast.success(`Marked "${job.title}" at ${job.company} as Applied!`)
    await markJobAsApplied(job, user?.id)
  }

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold mb-2">
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved Queue</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Saved Jobs
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Jobs bookmarked for manual application or queued for AI autopilot submissions.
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
        <JobsErrorState errorMessage={error} onRetry={loadSaved} />
      ) : jobs.length === 0 ? (
        <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
            <Bookmark className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-slate-100 mb-2">
            No Saved Jobs Yet
          </h3>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
            When you browse opportunities on the Home or Jobs page, click the bookmark icon on any job card to save it here.
          </p>
          <Link
            to="/dashboard/jobs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
          >
            <Briefcase className="w-4 h-4" />
            <span>Browse Opportunities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-slate-400">
            <span>You have <strong className="text-slate-200">{jobs.length}</strong> saved {jobs.length === 1 ? 'position' : 'positions'}</span>
          </div>
          {jobs.map((job) => (
            <JobCard
              key={job.id || `${job.company}-${job.title}`}
              job={job}
              onSaveToggle={handleSaveToggle}
              onApplyClick={handleApplyClick}
              isSaved={true}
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
        onAppliedSuccess={(j) => {
          setJobs((prev) =>
            prev.map((item) => (item.id === j.id ? { ...item, applied_status: true } : item))
          )
        }}
      />
    </div>
  )
}
