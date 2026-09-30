import React, { useState, useEffect, useRef } from 'react'
import {
  FileText,
  UploadCloud,
  Download,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
  Plus,
  Loader2,
  AlertCircle,
  FileCheck,
  RefreshCw,
} from 'lucide-react'
import axios from 'axios'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabaseClient'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

export default function Resume() {
  const { user, refreshProfile } = useAuth()
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  // Fetch user resumes
  const fetchResumes = async () => {
    if (!user) return
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      // Enrich with public download URLs
      const enriched = (data || []).map((r) => {
        const path = r.storage_path || r.file_path
        const url = path
          ? supabase.storage.from('resumes').getPublicUrl(path).data.publicUrl
          : null
        return { ...r, download_url: url }
      })

      setResumes(enriched)
    } catch (err) {
      console.error('Error fetching resumes:', err)
      toast.error('Failed to load uploaded resumes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResumes()
  }, [user])

  const validateFile = (file) => {
    if (!file) return false
    if (!file.size || file.size === 0) {
      toast.error('The selected file is empty (0 bytes). Please select a valid document.')
      return false
    }
    const validExtensions = ['.pdf', '.docx', '.doc', '.txt']
    const hasValidExt = validExtensions.some((ext) =>
      file.name.toLowerCase().endsWith(ext)
    )
    if (!hasValidExt) {
      toast.error('Please upload a PDF or Word document (.pdf, .docx).')
      return false
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size exceeds the 10MB limit.')
      return false
    }
    return true
  }

  const handleOpenModal = () => {
    setSelectedFile(null)
    setDragActive(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setShowUploadModal(true)
  }

  const handleCloseModal = () => {
    setShowUploadModal(false)
    setSelectedFile(null)
    setDragActive(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (validateFile(file)) {
        setSelectedFile(file)
      } else if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (validateFile(file)) {
        setSelectedFile(file)
      } else if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleUploadResume = async () => {
    if (!selectedFile || !user) return
    if (!validateFile(selectedFile)) return
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('user_id', user.id)

      const response = await axios.post(
        `${BACKEND_URL}/api/resume/upload-and-save`,
        formData
      )

      if (response.data.status === 'success') {
        toast.success('Resume uploaded and parsed successfully!')
        handleCloseModal()
        await fetchResumes()
        await refreshProfile()
      } else {
        throw new Error(response.data.message || 'Upload failed')
      }
    } catch (err) {
      console.error('Upload error:', err)
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        'Failed to upload resume.'
      toast.error(errorMsg)
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteResume = async (resumeId, storagePath) => {
    if (!confirm('Are you sure you want to remove this resume?')) return

    try {
      // 1. Delete storage object if available
      if (storagePath) {
        await supabase.storage.from('resumes').remove([storagePath])
      }

      // 2. Delete database record
      const { error } = await supabase.from('resumes').delete().eq('id', resumeId)
      if (error) throw error

      toast.success('Resume removed successfully.')
      setResumes((prev) => prev.filter((r) => r.id !== resumeId))
    } catch (err) {
      console.error('Error deleting resume:', err)
      toast.error('Failed to delete resume.')
    }
  }

  const handleMakePrimary = async (resumeId) => {
    try {
      // Reset others
      await supabase.from('resumes').update({ is_primary: false }).eq('user_id', user.id)
      // Set chosen one
      await supabase.from('resumes').update({ is_primary: true }).eq('id', resumeId)
      // Update profile
      await supabase.from('profiles').update({ primary_resume_id: resumeId }).eq('id', user.id)

      toast.success('Primary resume updated!')
      fetchResumes()
    } catch (err) {
      console.error('Error setting primary resume:', err)
      toast.error('Failed to update primary resume.')
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB'
    const k = 1024
    if (bytes < k * k) return `${(bytes / k).toFixed(1)} KB`
    return `${(bytes / (k * k)).toFixed(2)} MB`
  }

  const formatDate = (isoString) => {
    if (!isoString) return 'Recently'
    try {
      const d = new Date(isoString)
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return isoString
    }
  }

  const primaryResume = resumes.find((r) => r.is_primary) || resumes[0]

  return (
    <div className="space-y-6 w-full animate-in fade-in-50 duration-300 pb-16">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden">
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">Resume Repository</h1>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>Parsed & Stored</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Manage your master resumes, inspect auto-parsed metadata, and upload updated PDF versions.
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/20 transition-all cursor-pointer hover:scale-[1.02] self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Upload New Version</span>
        </button>
      </div>

      {/* Primary Resume Highlight Card */}
      {primaryResume && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900/80 to-slate-900/80 border border-indigo-500/30 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 shadow-lg shadow-indigo-500/10">
              <FileCheck className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Active for Applications
                </span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs text-slate-400">{formatDate(primaryResume.created_at)}</span>
              </div>
              <h3 className="text-base font-bold text-white break-all">{primaryResume.file_name}</h3>
              <p className="text-xs text-slate-400 font-mono">
                {formatFileSize(primaryResume.file_size)} • {primaryResume.file_type || 'application/pdf'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            {primaryResume.download_url && (
              <a
                href={primaryResume.download_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors shadow-md shadow-indigo-600/20"
              >
                <Download className="w-3.5 h-3.5" />
                <span>View / Download</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Resumes List Table */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">All Uploaded Resumes</h3>
            <span className="text-xs text-slate-500 font-mono">({resumes.length})</span>
          </div>

          <button
            onClick={fetchResumes}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
            <span>Fetching resumes from Supabase storage...</span>
          </div>
        ) : resumes.length === 0 ? (
          <div className="py-12 text-center space-y-3 border border-dashed border-slate-800 rounded-xl">
            <FileText className="w-10 h-10 text-slate-600 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-300">No resumes uploaded yet</p>
              <p className="text-xs text-slate-500">
                Upload your resume in PDF or DOCX format to get started.
              </p>
            </div>
            <button
              onClick={handleOpenModal}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
            >
              Upload Resume
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {resumes.map((item) => (
              <div
                key={item.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group hover:bg-slate-950/30 px-3 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-300 group-hover:text-indigo-400 group-hover:border-indigo-500/40 transition-colors shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{item.file_name}</span>
                      {item.is_primary && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          Primary
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                      <span>{formatDate(item.created_at)}</span>
                      <span>•</span>
                      <span>{formatFileSize(item.file_size)}</span>
                      <span>•</span>
                      <span className="text-emerald-400 flex items-center gap-1 font-sans">
                        <CheckCircle2 className="w-3 h-3" /> Parsed & Synced
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {!item.is_primary && (
                    <button
                      onClick={() => handleMakePrimary(item.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                      Set as Primary
                    </button>
                  )}

                  {item.download_url && (
                    <a
                      href={item.download_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Download file"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  )}

                  <button
                    onClick={() => handleDeleteResume(item.id, item.storage_path || item.file_path)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                    title="Delete resume"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in"
          onClick={handleCloseModal}
        >
          <div
            className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1 text-center">
              <h3 className="text-xl font-bold text-white">Upload New Resume</h3>
              <p className="text-xs text-slate-400">
                Upload an updated resume to re-parse skills and sync your profile.
              </p>
            </div>

            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-7 text-center cursor-pointer flex flex-col items-center justify-center gap-3 transition-all duration-200 ${
                dragActive
                  ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01]'
                  : selectedFile
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-slate-700 hover:border-indigo-500/50 bg-slate-950/40 hover:bg-slate-800/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                className="hidden"
                onChange={handleFileChange}
              />

              {selectedFile ? (
                <div className="space-y-1">
                  <FileText className="w-8 h-8 text-indigo-400 mx-auto" />
                  <p className="text-xs font-semibold text-white break-all">{selectedFile.name}</p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {formatFileSize(selectedFile.size)} • Click to replace
                  </p>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-8 h-8 text-indigo-400" />
                  <p className="text-xs font-medium text-slate-300">
                    Click to select file or drag and drop
                  </p>
                  <p className="text-[10px] text-slate-500">PDF, DOCX (Max 10MB)</p>
                </>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCloseModal}
                className="flex-1 py-2.5 px-4 rounded-xl font-medium text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleUploadResume}
                disabled={!selectedFile || uploading}
                className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  selectedFile && !uploading
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Uploading & Parsing...</span>
                  </>
                ) : (
                  <span>Upload & Parse</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
