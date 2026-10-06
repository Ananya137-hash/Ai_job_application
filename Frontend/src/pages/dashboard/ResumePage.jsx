import React, { useState, useEffect, useRef, useCallback } from 'react'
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
  ExternalLink,
  Plus,
  ShieldCheck,
  Sparkles,
  Clock,
  Layers,
  FileCode,
  HardDrive,
  X,
} from 'lucide-react'

export default function ResumePage() {
  const { user, refreshProfile } = useAuth()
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

  // Fetch list of resumes with direct Supabase resilience
  const fetchResumes = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      let fetchedResumes = null

      // 1. Try Backend API first
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
        const response = await fetch(`${backendUrl}/api/resume/list/${user.id}`)
        if (response.ok) {
          const result = await response.json()
          if (result.data && Array.isArray(result.data)) {
            fetchedResumes = result.data
          }
        }
      } catch (backendErr) {
        console.warn('Backend resume fetch failed, falling back to direct Supabase query:', backendErr)
      }

      // 2. Fallback to direct Supabase query
      if (!fetchedResumes) {
        const { data: dbResumes, error: dbError } = await supabase
          .from('resumes')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (dbError) throw dbError

        if (dbResumes) {
          // Generate signed URLs for preview / download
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
  }, [user?.id])

  useEffect(() => {
    fetchResumes()
  }, [fetchResumes])

  // Set resume as primary
  const handleSetPrimary = async (resumeId) => {
    if (!user?.id || actionLoadingId) return
    setActionLoadingId(resumeId)

    try {
      let backendSuccess = false
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

      try {
        const response = await fetch(`${backendUrl}/api/resume/set-primary`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: user.id,
            resume_id: resumeId,
          }),
        })
        if (response.ok) {
          backendSuccess = true
        }
      } catch {
        // Backend offline or unreachable
      }

      // If backend was not reached, update Supabase directly
      if (!backendSuccess) {
        await supabase
          .from('resumes')
          .update({ is_primary: false })
          .eq('user_id', user.id)

        await supabase
          .from('resumes')
          .update({ is_primary: true })
          .eq('id', resumeId)

        await supabase
          .from('profiles')
          .update({ primary_resume_id: resumeId })
          .eq('id', user.id)
      }

      // Update state locally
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

  // Delete resume
  const handleDeleteResume = async () => {
    if (!deleteTarget || !user?.id) return
    setIsDeleting(true)

    try {
      let backendSuccess = false
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

      try {
        const response = await fetch(
          `${backendUrl}/api/resume/${deleteTarget.id}?user_id=${user.id}`,
          { method: 'DELETE' }
        )
        if (response.ok) {
          backendSuccess = true
        }
      } catch {
        // Backend offline
      }

      if (!backendSuccess) {
        // Direct Supabase deletion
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
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(1)

          if (remaining && remaining.length > 0) {
            const newPrimaryId = remaining[0].id
            await supabase.from('resumes').update({ is_primary: true }).eq('id', newPrimaryId)
            await supabase.from('profiles').update({ primary_resume_id: newPrimaryId }).eq('id', user.id)
          } else {
            await supabase.from('profiles').update({ primary_resume_id: null }).eq('id', user.id)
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

  // File Upload Handlers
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
    if (!uploadFile || !user?.id) return
    setUploadError('')
    setIsUploading(true)
    setUploadStep(1)

    const formData = new FormData()
    formData.append('file', uploadFile)
    formData.append('user_id', user.id)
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

  // Format File Size
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 KB'
    const k = 1024
    if (bytes < k * k) {
      return (bytes / k).toFixed(1) + ' KB'
    }
    return (bytes / (k * k)).toFixed(2) + ' MB'
  }

  // Format Date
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

  const primaryResume = resumes.find((r) => r.is_primary)

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-16">
      {/* Top Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl shadow-xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-3">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Resume Management & Storage</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Resume Vault
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl leading-relaxed">
              Store multiple tailored resumes in Supabase Storage. Designate a primary resume to power automated AI job applications and tailor alternate versions for specific niches.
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/35 transition cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Resume</span>
          </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-800">
          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Uploaded Resumes</div>
              <div className="text-lg font-bold text-white">{resumes.length} Document{resumes.length === 1 ? '' : 's'}</div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Star className="w-5 h-5 fill-emerald-400/20" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Auto-Apply Document</div>
              <div className="text-sm font-bold text-emerald-300 truncate max-w-[180px]">
                {primaryResume ? primaryResume.file_name : 'None Selected'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Storage & Security</div>
              <div className="text-sm font-bold text-white">Supabase Encrypted</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Resume List Area */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            Your Documents ({resumes.length})
          </h2>
          <span className="text-xs text-slate-400">
            Click <span className="text-emerald-400 font-medium">"Set as Primary"</span> to select which resume AppliBot submits for auto-applications.
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
            <p className="text-xs text-slate-400">Fetching your uploaded resumes...</p>
          </div>
        ) : resumes.length === 0 ? (
          /* Empty State */
          <div className="text-center py-16 px-4 rounded-3xl bg-slate-900/60 border-2 border-dashed border-slate-800 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
              <FileText className="w-8 h-8 opacity-60" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">No resumes uploaded yet</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Upload your resume in PDF or DOCX format to parse candidate skills and activate automated job applications.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload First Resume</span>
            </button>
          </div>
        ) : (
          /* List of Resumes */
          <div className="grid grid-cols-1 gap-4">
            {resumes.map((resume) => {
              const isPrimary = resume.is_primary
              const isPDF = resume.file_type === 'PDF' || (resume.file_name && resume.file_name.toLowerCase().endsWith('.pdf'))

              return (
                <div
                  key={resume.id}
                  className={`p-5 sm:p-6 rounded-2xl border transition-all duration-200 relative overflow-hidden ${
                    isPrimary
                      ? 'bg-slate-900/90 border-emerald-500/40 shadow-lg shadow-emerald-500/5'
                      : 'bg-slate-900/60 border-slate-800/90 hover:border-slate-700/80'
                  }`}
                >
                  {isPrimary && (
                    <div className="absolute top-0 right-0 w-24 h-24 overflow-hidden pointer-events-none">
                      <div className="absolute transform rotate-45 bg-emerald-500 text-slate-950 font-bold text-[9px] py-0.5 right-[-35px] top-[18px] w-[120px] text-center shadow-sm">
                        PRIMARY
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                    {/* Resume Info */}
                    <div className="flex items-start sm:items-center gap-4">
                      {/* Document Type Badge */}
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm border ${
                          isPDF
                            ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                            : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                        }`}
                      >
                        <FileText className="w-6 h-6" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-sm sm:text-base font-bold text-white hover:text-indigo-300 transition">
                            {resume.file_name}
                          </h3>

                          {isPrimary ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              Primary for Auto-Apply
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 border border-slate-700 text-slate-400">
                              Alternate
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                          <span className="font-mono">{formatFileSize(resume.file_size)}</span>
                          <span>•</span>
                          <span>Format: {resume.file_type || 'PDF'}</span>
                          <span>•</span>
                          <span>Uploaded: {formatDate(resume.created_at)}</span>
                          {resume.parsed_data?.skills && (
                            <>
                              <span>•</span>
                              <span className="text-indigo-300">
                                {resume.parsed_data.skills.length} skills extracted
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2.5 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800 shrink-0">
                      {/* Set Primary Button */}
                      {!isPrimary && (
                        <button
                          type="button"
                          id={`set-primary-${resume.id}`}
                          onClick={() => handleSetPrimary(resume.id)}
                          disabled={actionLoadingId === resume.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                          {actionLoadingId === resume.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Star className="w-3.5 h-3.5 text-amber-400" />
                          )}
                          <span>Set as Primary</span>
                        </button>
                      )}

                      {/* Preview / Download Signed URL */}
                      {resume.download_url && (
                        <a
                          href={resume.download_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/15 border border-indigo-500/25 hover:bg-indigo-600/25 text-indigo-300 text-xs font-semibold transition cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Preview / Download</span>
                        </a>
                      )}

                      {/* Delete Button */}
                      <button
                        type="button"
                        id={`delete-resume-${resume.id}`}
                        onClick={() => setDeleteTarget(resume)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500" />

            {/* Modal Header */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Upload New Resume</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Uploaded file is stored securely in Supabase Storage and parsed with Google Gemini AI.
                </p>
              </div>
              {!isUploading && (
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {uploadError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-2.5 text-rose-300 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{uploadError}</span>
                </div>
              )}

              {!isUploading ? (
                <>
                  {/* Dropzone */}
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
                        ? 'border-indigo-400 bg-indigo-500/10'
                        : uploadFile
                        ? 'border-emerald-500/50 bg-emerald-500/5'
                        : 'border-slate-700 hover:border-indigo-500/60 bg-slate-950/40'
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
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-200 truncate max-w-xs">{uploadFile.name}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {formatFileSize(uploadFile.size)} • Ready for upload
                          </p>
                        </div>
                        <span className="text-xs text-indigo-400 hover:underline">Choose another file</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                          <Upload className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-200">
                            Drop resume here or <span className="text-indigo-400 underline">browse</span>
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1">PDF or DOCX documents up to 10MB</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Primary Toggle Option */}
                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPrimaryChecked}
                      onChange={(e) => setIsPrimaryChecked(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-700 bg-slate-900"
                    />
                    <div>
                      <div className="text-xs font-semibold text-slate-200">Set as Primary Resume for Auto-Apply</div>
                      <div className="text-[11px] text-slate-400">
                        AppliBot will automatically submit this resume to matched job postings.
                      </div>
                    </div>
                  </label>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsUploadModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleUploadSubmit}
                      disabled={!uploadFile}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition cursor-pointer disabled:opacity-40"
                    >
                      Upload & Parse Resume
                    </button>
                  </div>
                </>
              ) : (
                /* Animated Uploading State */
                <div className="py-8 text-center space-y-4">
                  <div className="relative inline-flex items-center justify-center">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center">
                      <Loader2 className="w-3 h-3 text-indigo-400 animate-spin" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Processing Document</h4>
                    <p className="text-xs text-indigo-300 mt-1">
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
                            ? 'w-6 bg-emerald-400'
                            : s === uploadStep
                            ? 'w-8 bg-indigo-500 animate-pulse'
                            : 'w-3 bg-slate-800'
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white">Delete Resume?</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Are you sure you want to delete <span className="text-slate-200 font-semibold">{deleteTarget.file_name}</span>? This will permanently remove the file from Supabase Storage.
              </p>
            </div>

            {deleteTarget.is_primary && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
                This is currently your <strong>primary resume</strong>. Deleting it will automatically designate your most recent remaining resume as primary.
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 transition cursor-pointer"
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
