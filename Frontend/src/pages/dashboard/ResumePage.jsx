import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabaseClient'
import { toast } from 'sonner'
import {
  FileText,
  Upload,
  Star,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Layers,
  X,
  ArrowRight,
} from 'lucide-react'
import { calculateProfileCompleteness } from '../../lib/profileCompleteness'

export default function ResumePage() {
  const { user, profile, refreshProfile } = useAuth()
  const userId = user?.id
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoadingId, setActionLoadingId] = useState(null)

  // Upload Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState(null)
  const [isPrimaryChecked, setIsPrimaryChecked] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStep, setUploadStep] = useState(0)
  const [uploadError, setUploadError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchResumes = useCallback(async () => {
    if (!userId) return
    try {
      let fetchedResumes = null

      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
        const response = await fetch(`${backendUrl}/api/resume/list/${userId}`)
        if (response.ok) {
          const result = await response.json()
          if (result.data && Array.isArray(result.data)) {
            fetchedResumes = result.data
          }
        }
      } catch (backendErr) {
        console.warn('Backend resume fetch failed, falling back to direct Supabase query:', backendErr)
      }

      if (!fetchedResumes) {
        const { data: dbResumes, error: dbError } = await supabase
          .from('resumes')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (dbError) throw dbError

        if (dbResumes) {
          fetchedResumes = await Promise.all(
            dbResumes.map(async (r) => {
              const path = r.storage_path || r.file_path
              let download_url = null
              if (path) {
                try {
                  const { data: signedData } = await supabase.storage
                    .from('resumes')
                    .createSignedUrl(path, 3600)
                  download_url = signedData?.signedUrl || null
                } catch (urlErr) {
                  console.warn('Signed URL generation error for', path, urlErr)
                }
              }
              return { ...r, download_url }
            })
          )
        }
      }

      setResumes(fetchedResumes || [])
    } catch (err) {
      console.error('Error fetching resumes:', err)
      toast.error('Could not load resumes. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) fetchResumes()
    })
    return () => {
      active = false
    }
  }, [fetchResumes])

  // Close modals on Escape
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (deleteTarget && !isDeleting) setDeleteTarget(null)
        else if (isUploadModalOpen && !isUploading) setIsUploadModalOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [deleteTarget, isDeleting, isUploadModalOpen, isUploading])

  const handleSetPrimary = async (resumeId) => {
    if (!userId || actionLoadingId) return
    setActionLoadingId(resumeId)

    try {
      let backendSuccess = false
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

      try {
        const response = await fetch(`${backendUrl}/api/resume/set-primary`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: userId,
            resume_id: resumeId,
          }),
        })
        if (response.ok) {
          backendSuccess = true
        }
      } catch {
        // Backend offline or unreachable
      }

      if (!backendSuccess) {
        await supabase.from('resumes').update({ is_primary: false }).eq('user_id', userId)
        await supabase.from('resumes').update({ is_primary: true }).eq('id', resumeId)
        await supabase.from('profiles').update({ primary_resume_id: resumeId }).eq('id', userId)
      }

      setResumes((prev) =>
        prev.map((r) => ({
          ...r,
          is_primary: r.id === resumeId,
        }))
      )

      toast.success('Primary resume updated! Auto-Apply will use this resume.')
      await refreshProfile()
    } catch (err) {
      console.error('Error setting primary resume:', err)
      toast.error(err.message || 'Failed to update primary resume')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleDeleteResume = async () => {
    if (!deleteTarget || !userId) return
    setIsDeleting(true)

    try {
      let backendSuccess = false
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

      try {
        const response = await fetch(
          `${backendUrl}/api/resume/${deleteTarget.id}?user_id=${userId}`,
          { method: 'DELETE' }
        )
        if (response.ok) {
          backendSuccess = true
        }
      } catch {
        // Backend offline
      }

      if (!backendSuccess) {
        const storagePath = deleteTarget.storage_path || deleteTarget.file_path
        if (storagePath) {
          try {
            await supabase.storage.from('resumes').remove([storagePath])
          } catch (e) {
            console.warn('Storage remove error:', e)
          }
        }

        await supabase.from('resumes').delete().eq('id', deleteTarget.id)

        if (deleteTarget.is_primary) {
          const { data: remaining } = await supabase
            .from('resumes')
            .select('id')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(1)

          if (remaining && remaining.length > 0) {
            const newPrimaryId = remaining[0].id
            await supabase.from('resumes').update({ is_primary: true }).eq('id', newPrimaryId)
            await supabase.from('profiles').update({ primary_resume_id: newPrimaryId }).eq('id', userId)
          } else {
            await supabase.from('profiles').update({ primary_resume_id: null }).eq('id', userId)
          }
        }
      }

      toast.success('Resume deleted successfully.')
      setDeleteTarget(null)
      await fetchResumes()
      await refreshProfile()
    } catch (err) {
      console.error('Error deleting resume:', err)
      toast.error(err.message || 'Could not delete resume.')
    } finally {
      setIsDeleting(false)
    }
  }

  const validateFile = (selected) => {
    if (!selected) return false
    const name = selected.name.toLowerCase()
    if (!name.endsWith('.pdf') && !name.endsWith('.docx') && !name.endsWith('.doc')) {
      setUploadError('Invalid file type. Please upload a PDF or DOCX file.')
      return false
    }
    if (selected.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds the 10MB limit.')
      return false
    }
    setUploadError('')
    return true
  }

  const handleUploadSubmit = async () => {
    if (!uploadFile || !userId) return
    setUploadError('')
    setIsUploading(true)
    setUploadStep(1)

    const formData = new FormData()
    formData.append('file', uploadFile)
    formData.append('user_id', userId)
    formData.append('is_primary', isPrimaryChecked ? 'true' : 'false')

    try {
      const stepTimer1 = setTimeout(() => setUploadStep(2), 1200)
      const stepTimer2 = setTimeout(() => setUploadStep(3), 2800)

      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
      const response = await fetch(`${backendUrl}/api/resume/upload`, {
        method: 'POST',
        body: formData,
      })

      clearTimeout(stepTimer1)
      clearTimeout(stepTimer2)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Resume upload failed')
      }

      setUploadStep(4)
      toast.success('Resume uploaded and parsed with Google Gemini AI!')

      await fetchResumes()
      await refreshProfile()

      setTimeout(() => {
        setIsUploading(false)
        setUploadStep(0)
        setUploadFile(null)
        setIsUploadModalOpen(false)
      }, 1000)
    } catch (err) {
      console.error('Upload error:', err)
      setUploadError(err.message || 'An error occurred during resume processing.')
      setIsUploading(false)
      setUploadStep(0)
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 KB'
    const k = 1024
    if (bytes < k * k) {
      return (bytes / k).toFixed(1) + ' KB'
    }
    return (bytes / (k * k)).toFixed(2) + ' MB'
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    try {
      const d = new Date(dateString)
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return dateString
    }
  }

  const primaryResume = resumes.find((r) => r.is_primary) || resumes[0] || null
  const completeness = calculateProfileCompleteness(profile)
  const readinessScore = completeness.score
  const extractedSkillsCount = primaryResume?.parsed_data?.skills?.length || profile?.skills?.length || 0
  const suggestions = completeness.incomplete

  // Semicircle gauge arc math (180deg arc)
  const arcRadius = 46
  const halfCircumference = Math.PI * arcRadius
  const arcOffset = halfCircumference - (readinessScore / 100) * halfCircumference

  return (
    <div className="space-y-7 animate-in fade-in duration-300 pb-16">
      {/* Top Banner Card */}
      <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-6 sm:p-7 violet-card-shadow transition-colors duration-200">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] dark:text-white tracking-tight">
              Resume Vault
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1 max-w-xl leading-relaxed">
              Manage and store your tailored resumes in secure storage. Designate a primary resume for ATS skill matching and track versions for different roles.
            </p>
          </div>

          <button
            type="button"
            id="open-upload-resume-btn"
            onClick={() => {
              setUploadFile(null)
              setUploadError('')
              setIsUploadModalOpen(true)
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-sm font-semibold shadow-md shadow-violet-600/25 transition cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Resume</span>
          </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-7 pt-6 border-t border-[#E9E5F5] dark:border-violet-400/15">
          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15">
            <div className="w-10 h-10 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-[#6B7280] dark:text-[#A19EB8] font-medium">Uploaded Resumes</div>
              <div className="text-lg font-bold text-[#1F2937] dark:text-white">
                {resumes.length} Document{resumes.length === 1 ? '' : 's'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Star className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-[#6B7280] dark:text-[#A19EB8] font-medium">Auto-Apply Document</div>
              <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300 truncate max-w-[180px]">
                {primaryResume ? primaryResume.file_name : 'None Selected'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-[#6B7280] dark:text-[#A19EB8] font-medium">Storage &amp; Security</div>
              <div className="text-sm font-bold text-[#1F2937] dark:text-white">Supabase Encrypted</div>
            </div>
          </div>
        </div>
      </div>

      {/* ATS / Profile Readiness & Suggestions Card (Matching Infographic Center Card) */}
      <div className="rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-6 violet-card-shadow">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-[#E9E5F5] dark:border-violet-400/15">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-bold text-[#1F2937] dark:text-white">
              ATS Analysis &amp; Profile Readiness
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] font-semibold">
              {extractedSkillsCount} skills indexed
            </span>
            <Link
              to="/dashboard/profile"
              className="text-[#7C3AED] dark:text-[#A78BFA] font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>Improve Profile</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left: Semicircle Gauge */}
          <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15">
            <div className="relative w-36 h-20 flex items-end justify-center">
              <svg className="w-36 h-20 overflow-visible" viewBox="0 0 120 65" aria-hidden="true">
                <path
                  d="M 14 58 A 46 46 0 0 1 106 58"
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  className="stroke-[#E9E5F5] dark:stroke-[#241F3D]"
                />
                <path
                  d="M 14 58 A 46 46 0 0 1 106 58"
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={halfCircumference}
                  strokeDashoffset={arcOffset}
                  className="stroke-emerald-500 transition-all duration-700"
                />
              </svg>
              <div className="absolute bottom-0 text-center">
                <span className="text-2xl font-extrabold text-[#1F2937] dark:text-white leading-none">
                  {readinessScore}%
                </span>
              </div>
            </div>
            <p className="text-xs font-semibold text-[#6B7280] dark:text-[#A19EB8] mt-2">
              Profile Readiness ({completeness.statusTitle})
            </p>
          </div>

          {/* Right: Actionable Suggestions */}
          <div className="md:col-span-8 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#A19EB8]">
              Suggestions ({suggestions.length})
            </h3>

            {suggestions.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Your resume and candidate profile meet all readiness criteria for auto-apply.</span>
              </div>
            ) : (
              <div className="space-y-2">
                {suggestions.slice(0, 3).map((step) => (
                  <Link
                    key={step.id}
                    to="/dashboard/profile"
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/15 transition-colors text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Star className="w-3.5 h-3.5 text-[#F59E0B] shrink-0 fill-[#F59E0B]" />
                      <span className="font-semibold text-[#1F2937] dark:text-white truncate">
                        {step.label}
                      </span>
                      <span className="hidden sm:inline text-[#6B7280] dark:text-[#A19EB8] truncate">
                        — {step.detail}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Resume List Area */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#1F2937] dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
            <span>Your Documents ({resumes.length})</span>
          </h2>
          <span className="text-xs text-[#6B7280] dark:text-[#A19EB8]">
            Click <span className="text-[#7C3AED] dark:text-[#A78BFA] font-semibold">&ldquo;Set as Primary&rdquo;</span> to select which resume AppliBot submits for auto-applications.
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#7C3AED] dark:text-[#A78BFA]" />
            <p className="text-xs text-[#6B7280] dark:text-[#A19EB8]">Fetching your uploaded resumes...</p>
          </div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-3xl bg-white dark:bg-[#181528] border-2 border-dashed border-[#E9E5F5] dark:border-violet-400/20 space-y-4 violet-card-shadow">
            <div className="w-16 h-16 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD] mx-auto">
              <FileText className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1F2937] dark:text-white">No resumes uploaded yet</h3>
              <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-1 max-w-sm mx-auto">
                Upload your resume in PDF or DOCX format to parse candidate skills and activate automated job applications.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-xs font-semibold shadow-md shadow-violet-600/25 transition cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload First Resume</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {resumes.map((resume) => {
              const isPrimary = resume.is_primary
              const isPDF =
                resume.file_type === 'PDF' ||
                (resume.file_name && resume.file_name.toLowerCase().endsWith('.pdf'))

              return (
                <div
                  key={resume.id}
                  className={`p-5 sm:p-6 rounded-2xl border transition-all duration-200 relative overflow-hidden violet-card-shadow ${
                    isPrimary
                      ? 'bg-white dark:bg-[#181528] border-emerald-500/45 ring-1 ring-emerald-500/15'
                      : 'bg-white dark:bg-[#181528] border-[#E9E5F5] dark:border-violet-400/18 hover:border-[#7C3AED]/40'
                  }`}
                >
                  {isPrimary && (
                    <div className="absolute top-0 right-0 w-24 h-24 overflow-hidden pointer-events-none">
                      <div className="absolute transform rotate-45 bg-emerald-500 text-white font-bold text-[9px] py-0.5 right-[-35px] top-[18px] w-[120px] text-center shadow-sm">
                        PRIMARY
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="flex items-start sm:items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                          isPDF
                            ? 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
                            : 'bg-[#F3E8FF] dark:bg-[#241F3D] border-[#E9E5F5] dark:border-violet-400/20 text-[#7C3AED] dark:text-[#C4B5FD]'
                        }`}
                      >
                        <FileText className="w-6 h-6" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-sm sm:text-base font-bold text-[#1F2937] dark:text-white">
                            {resume.file_name}
                          </h3>

                          {isPrimary ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/12 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                              <CheckCircle2 className="w-3 h-3" />
                              Primary for Auto-Apply
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-[#6B7280] dark:text-[#A19EB8]">
                              Alternate
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B7280] dark:text-[#A19EB8]">
                          <span className="font-mono">{formatFileSize(resume.file_size)}</span>
                          <span>•</span>
                          <span>Format: {resume.file_type || 'PDF'}</span>
                          <span>•</span>
                          <span>Uploaded: {formatDate(resume.created_at)}</span>
                          {resume.parsed_data?.skills && (
                            <>
                              <span>•</span>
                              <span className="text-[#7C3AED] dark:text-[#C4B5FD] font-semibold">
                                {resume.parsed_data.skills.length} skills extracted
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2.5 pt-3 md:pt-0 border-t md:border-t-0 border-[#E9E5F5] dark:border-violet-400/15 shrink-0">
                      {!isPrimary && (
                        <button
                          type="button"
                          id={`set-primary-${resume.id}`}
                          onClick={() => handleSetPrimary(resume.id)}
                          disabled={actionLoadingId === resume.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8F7FF] hover:bg-[#F3E8FF] dark:bg-[#241F3D] dark:hover:bg-[#2D274D] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                          {actionLoadingId === resume.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Star className="w-3.5 h-3.5 text-[#F59E0B]" />
                          )}
                          <span>Set as Primary</span>
                        </button>
                      )}

                      {resume.download_url && (
                        <a
                          href={resume.download_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 border border-[#7C3AED]/25 hover:bg-[#E9D5FF] dark:hover:bg-[#8B5CF6]/30 text-[#7C3AED] dark:text-[#C4B5FD] text-xs font-semibold transition cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Preview / Download</span>
                        </a>
                      )}

                      <button
                        type="button"
                        id={`delete-resume-${resume.id}`}
                        onClick={() => setDeleteTarget(resume)}
                        className="p-2 rounded-xl text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                        aria-label={`Delete ${resume.file_name}`}
                        title="Delete resume"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Upload New Resume Modal */}
      {isUploadModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-resume-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F0D1A]/75 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899]" />

            <div className="p-6 border-b border-[#E9E5F5] dark:border-violet-400/15 flex items-center justify-between">
              <div>
                <h3 id="upload-resume-title" className="text-lg font-bold text-[#1F2937] dark:text-white">
                  Upload New Resume
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
                  Uploaded file is stored securely in Supabase Storage and parsed with Google Gemini AI.
                </p>
              </div>
              {!isUploading && (
                <button
                  type="button"
                  aria-label="Close upload dialog"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white p-1.5 rounded-lg hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="p-6 space-y-4">
              {uploadError && (
                <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start gap-2.5 text-rose-600 dark:text-rose-300 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{uploadError}</span>
                </div>
              )}

              {!isUploading ? (
                <>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDragging(true)
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault()
                      setIsDragging(false)
                    }}
                    onDrop={(e) => {
                      e.preventDefault()
                      setIsDragging(false)
                      const dropped = e.dataTransfer.files?.[0]
                      if (dropped && validateFile(dropped)) setUploadFile(dropped)
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${
                      isDragging
                        ? 'border-[#7C3AED] bg-[#F3E8FF]/60 dark:bg-[#8B5CF6]/15'
                        : uploadFile
                          ? 'border-emerald-500/50 bg-emerald-500/5'
                          : 'border-[#E9E5F5] dark:border-violet-400/25 hover:border-[#7C3AED]/60 bg-[#F8F7FF] dark:bg-[#131122]'
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file && validateFile(file)) setUploadFile(file)
                      }}
                      accept=".pdf,.docx,.doc"
                      className="hidden"
                    />

                    {uploadFile ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#1F2937] dark:text-white truncate max-w-xs">{uploadFile.name}</p>
                          <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
                            {formatFileSize(uploadFile.size)} • Ready for upload
                          </p>
                        </div>
                        <span className="text-xs text-[#7C3AED] dark:text-[#A78BFA] font-semibold hover:underline">Choose another file</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
                          <Upload className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#1F2937] dark:text-white">
                            Drop resume here or <span className="text-[#7C3AED] dark:text-[#A78BFA] underline">browse</span>
                          </p>
                          <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] mt-1">PDF or DOCX documents up to 10MB</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPrimaryChecked}
                      onChange={(e) => setIsPrimaryChecked(e.target.checked)}
                      className="w-4 h-4 rounded text-[#7C3AED] focus:ring-[#7C3AED] border-[#E9E5F5]"
                    />
                    <div>
                      <div className="text-xs font-semibold text-[#1F2937] dark:text-white">Set as Primary Resume for Auto-Apply</div>
                      <div className="text-[11px] text-[#6B7280] dark:text-[#A19EB8]">
                        AppliBot will automatically submit this resume to matched job postings.
                      </div>
                    </div>
                  </label>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsUploadModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleUploadSubmit}
                      disabled={!uploadFile}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-xs font-semibold shadow-lg shadow-violet-600/25 transition cursor-pointer disabled:opacity-40"
                    >
                      Upload &amp; Parse Resume
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-8 text-center space-y-4">
                  <div className="relative inline-flex items-center justify-center">
                    <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/25 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/25 flex items-center justify-center">
                      <Loader2 className="w-3 h-3 text-[#7C3AED] dark:text-[#A78BFA] animate-spin" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1F2937] dark:text-white">Processing Document</h4>
                    <p className="text-xs text-[#7C3AED] dark:text-[#C4B5FD] mt-1 font-medium">
                      {uploadStep === 1 && 'Uploading document to Supabase Storage...'}
                      {uploadStep === 2 && 'Extracting text and structure...'}
                      {uploadStep === 3 && 'Analyzing with Google Gemini AI...'}
                      {uploadStep === 4 && 'Complete! Updating resume vault...'}
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 pt-1">
                    {[1, 2, 3, 4].map((s) => (
                      <div
                        key={s}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          s < uploadStep
                            ? 'w-6 bg-emerald-500'
                            : s === uploadStep
                              ? 'w-8 bg-[#7C3AED] animate-pulse'
                              : 'w-3 bg-[#E9E5F5] dark:bg-[#241F3D]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-resume-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F0D1A]/75 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 id="delete-resume-title" className="text-base font-bold text-[#1F2937] dark:text-white">
                Delete Resume?
              </h3>
              <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-1 leading-relaxed">
                Are you sure you want to delete <span className="text-[#1F2937] dark:text-white font-semibold">{deleteTarget.file_name}</span>? This will permanently remove the file from Supabase Storage.
              </p>
            </div>

            {deleteTarget.is_primary && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs">
                This is currently your <strong>primary resume</strong>. Deleting it will automatically designate your most recent remaining resume as primary.
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteResume}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
