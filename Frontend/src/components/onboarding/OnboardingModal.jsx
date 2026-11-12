import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'sonner'
import {
  Sparkles,
  Upload,
  FileText,
  AlertCircle,
  Loader2,
  Bot,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react'

export default function OnboardingModal({ isOpen, onComplete }) {
  const { user, refreshProfile } = useAuth()
  const navigate = useNavigate()

  const [file, setFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStep, setUploadStep] = useState(0)
  const [errorMessage, setErrorMessage] = useState('')
  const fileInputRef = useRef(null)

  if (!isOpen) return null

  const steps = [
    'Uploading document securely to Supabase Storage...',
    'Extracting text & formatting with document parser...',
    'Analyzing background & structuring skills with Google Gemini AI...',
    'Populating candidate profile...',
  ]

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false
    const name = selectedFile.name.toLowerCase()
    if (!name.endsWith('.pdf') && !name.endsWith('.docx') && !name.endsWith('.doc')) {
      setErrorMessage('Invalid file format. Please upload a PDF or DOCX file.')
      return false
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 10MB limit.')
      return false
    }
    setErrorMessage('')
    return true
  }

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0]
    if (selected && validateFile(selected)) {
      setFile(selected)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile && validateFile(droppedFile)) {
      setFile(droppedFile)
    }
  }

  const handleUploadAndParse = async () => {
    if (!file || !user?.id) return

    setErrorMessage('')
    setIsUploading(true)
    setUploadStep(1)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('user_id', user.id)
    formData.append('is_primary', 'true')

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
        throw new Error(errorData.detail || 'Resume parsing failed. Please try again.')
      }

      await response.json()
      setUploadStep(4)
      toast.success('Resume analyzed & profile generated with Gemini AI!')

      await refreshProfile()

      setTimeout(() => {
        setIsUploading(false)
        if (onComplete) onComplete()
        navigate('/dashboard/profile')
      }, 1000)
    } catch (err) {
      console.error('Onboarding resume upload error:', err)
      setErrorMessage(err.message || 'An error occurred during resume parsing.')
      setIsUploading(false)
      setUploadStep(0)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F0D1A]/80 backdrop-blur-md animate-in fade-in duration-300"
    >
      <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 shadow-2xl overflow-hidden relative selection:bg-[#7C3AED]/20 selection:text-[#7C3AED]">
        {/* Top Gradient Bar */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899]" />

        <div className="p-6 sm:p-8 relative z-10">
          {/* Header Badge */}
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/20 text-[#7C3AED] dark:text-[#C4B5FD] text-xs font-semibold">
              <Bot className="w-3.5 h-3.5" />
              <span>Step 1 of 1: Initial Setup</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
              <span>Required to continue</span>
            </div>
          </div>

          {/* Title & Description */}
          <h2 id="onboarding-title" className="text-2xl font-extrabold text-[#1F2937] dark:text-white tracking-tight">
            Upload your resume to activate{' '}
            <span className="text-[#7C3AED] dark:text-[#A78BFA]">AppliBot</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-2 leading-relaxed">
            Our Google Gemini AI engine will parse your work experience, education, and technical skills to automatically build your candidate profile and match high-relevance jobs.
          </p>

          {/* Error Banner */}
          {errorMessage && (
            <div role="alert" className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start gap-3 text-rose-600 dark:text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="leading-snug">{errorMessage}</div>
            </div>
          )}

          {/* Drag & Drop Area / Active Progress State */}
          {!isUploading && uploadStep === 0 ? (
            <div className="mt-6 space-y-4">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 group ${
                  isDragging
                    ? 'border-[#7C3AED] bg-[#F3E8FF]/60 dark:bg-[#8B5CF6]/15 scale-[1.01]'
                    : file
                      ? 'border-emerald-500/50 bg-emerald-500/5'
                      : 'border-[#E9E5F5] dark:border-violet-400/25 hover:border-[#7C3AED]/60 bg-[#F8F7FF] dark:bg-[#131122]'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.doc"
                  className="hidden"
                />

                {file ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1F2937] dark:text-white truncate max-w-xs">{file.name}</p>
                      <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready for AI Extraction
                      </p>
                    </div>
                    <span className="text-xs text-[#7C3AED] dark:text-[#A78BFA] font-semibold hover:underline mt-1">
                      Click to choose another file
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD] group-hover:scale-110 transition-transform">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1F2937] dark:text-white">
                        Drop your resume here, or <span className="text-[#7C3AED] dark:text-[#A78BFA] underline underline-offset-2">browse</span>
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-1">
                        Supports PDF and DOCX documents (Up to 10MB)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Guarantees */}
              <div className="grid grid-cols-2 gap-3 text-[11px] text-[#6B7280] dark:text-[#A19EB8] pt-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Encrypted in Supabase Storage</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0" />
                  <span>Parsed via Google Gemini AI</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleUploadAndParse}
                disabled={!file}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-violet-600/25 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed group"
              >
                <span>Upload &amp; Extract Profile with Gemini</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          ) : (
            <div className="mt-8 p-6 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18 text-center space-y-5">
              <div className="relative inline-flex items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/25 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
                  <Sparkles className="w-8 h-8 animate-pulse" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/25 flex items-center justify-center">
                  <Loader2 className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA] animate-spin" />
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#1F2937] dark:text-white">AI Agent Parsing in Progress</h3>
                <p className="text-xs text-[#7C3AED] dark:text-[#C4B5FD] mt-1 min-h-[1.5rem] font-medium transition-all">
                  {uploadStep > 0 && uploadStep <= steps.length ? steps[uploadStep - 1] : 'Processing...'}
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2">
                {[1, 2, 3, 4].map((s) => (
                  <div
                    key={s}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      s < uploadStep
                        ? 'w-8 bg-emerald-500'
                        : s === uploadStep
                          ? 'w-10 bg-[#7C3AED] animate-pulse'
                          : 'w-4 bg-[#E9E5F5] dark:bg-[#241F3D]'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
