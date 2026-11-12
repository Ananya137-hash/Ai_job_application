import { useState, useEffect, useMemo } from 'react'
import {
  X,
  AlertCircle,
  Save,
  Loader2,
  FileText,
  Phone,
  User,
  MapPin,
  Globe,
  Mail,
  Upload,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabaseClient'
import { saveMissingFieldsAndResume } from '../../services/jobsService'
import { toast } from 'sonner'

function LinkedInIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.8v8.37h-2.8v-8.37M7.86 6.55a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26Z" />
    </svg>
  )
}

const FIELD_CONFIGS = {
  phone: {
    label: 'Phone Number',
    icon: Phone,
    type: 'tel',
    placeholder: '+91 98765 43210 or +1 (555) 012-3456',
    helper: 'Used by employers and ATS to contact you for initial phone screens.',
    profileKey: 'phone',
  },
  full_name: {
    label: 'Full Name',
    icon: User,
    type: 'text',
    placeholder: 'e.g. Alex Johnson',
    helper: 'Your first and last name as it should appear on the job application.',
    profileKey: 'full_name',
  },
  location: {
    label: 'Current Location / City',
    icon: MapPin,
    type: 'text',
    placeholder: 'e.g. Bengaluru, India or Remote',
    helper: 'Your current city and country or preferred work location.',
    profileKey: 'location',
  },
  linkedin_url: {
    label: 'LinkedIn Profile URL',
    icon: LinkedInIcon,
    type: 'url',
    placeholder: 'https://linkedin.com/in/yourusername',
    helper: 'Direct link to your verified LinkedIn public profile.',
    profileKey: 'linkedin_url',
  },
  website: {
    label: 'Portfolio / Website URL',
    icon: Globe,
    type: 'url',
    placeholder: 'https://yourportfolio.dev or GitHub profile',
    helper: 'Personal website, portfolio, or GitHub profile link.',
    profileKey: 'website',
  },
  email: {
    label: 'Email Address',
    icon: Mail,
    type: 'email',
    placeholder: 'yourname@example.com',
    helper: 'Primary contact email for application status notifications.',
    profileKey: 'email',
  },
}

function resolveFieldKey(fieldName) {
  const lower = (fieldName || '').toLowerCase().trim()
  if (lower.includes('phone') || lower.includes('mobile') || lower.includes('contact')) return 'phone'
  if (lower.includes('name')) return 'full_name'
  if (lower.includes('email')) return 'email'
  if (lower.includes('location') || lower.includes('city') || lower.includes('address')) return 'location'
  if (lower.includes('linkedin')) return 'linkedin_url'
  if (lower.includes('website') || lower.includes('portfolio') || lower.includes('github')) return 'website'
  if (lower.includes('resume') || lower.includes('cv')) return 'resume'
  return lower.replace(/[^a-z0-9]/g, '_')
}

export default function MissingFieldsModal({
  isOpen,
  onClose,
  missingFields = [],
  applicationId = null,
  job = null,
  onSaved,
}) {
  const { user, profile, refreshProfile } = useAuth()
  const userId = user?.id
  const [formData, setFormData] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [resumeFile, setResumeFile] = useState(null)
  const [isUploadingResume, setIsUploadingResume] = useState(false)
  const [existingResumes, setExistingResumes] = useState([])
  const [selectedResumeId, setSelectedResumeId] = useState('')

  const resolvedFieldItems = useMemo(() => {
    const items = []
    const seen = new Set()
    for (const rawName of missingFields) {
      const key = resolveFieldKey(rawName)
      if (!seen.has(key)) {
        seen.add(key)
        items.push({
          rawName,
          key,
          config: FIELD_CONFIGS[key] || {
            label: rawName,
            icon: FileText,
            type: 'text',
            placeholder: `Enter ${rawName}`,
            helper: 'Required field detected on employer portal.',
            profileKey: key,
          },
        })
      }
    }
    return items
  }, [missingFields])

  useEffect(() => {
    if (!isOpen) return
    let active = true

    const initial = {}
    resolvedFieldItems.forEach(({ key, config }) => {
      if (key !== 'resume') {
        initial[key] = profile?.[config.profileKey] || ''
      }
    })

    Promise.resolve().then(() => {
      if (active) setFormData(initial)
    })

    if (userId) {
      supabase
        .from('resumes')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          if (active && data && data.length > 0) {
            setExistingResumes(data)
            const primary = data.find((r) => r.is_primary) || data[0]
            setSelectedResumeId(primary.id)
          }
        })
    }

    return () => {
      active = false
    }
  }, [isOpen, resolvedFieldItems, profile, userId])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, isSaving, onClose])

  if (!isOpen) return null

  const handleInputChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
  }

  const handleResumeUpload = async (file) => {
    if (!file || !userId) return
    setIsUploadingResume(true)
    try {
      const ext = file.name.split('.').pop()
      const storagePath = `${userId}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`

      const { error: uploadErr } = await supabase.storage
        .from('resumes')
        .upload(storagePath, file, { upsert: true })

      if (uploadErr) throw uploadErr

      await supabase.from('resumes').update({ is_primary: false }).eq('user_id', userId)

      const { data: newResume, error: dbErr } = await supabase
        .from('resumes')
        .insert({
          user_id: userId,
          file_name: file.name,
          file_url: storagePath,
          file_type: ext,
          file_size: file.size,
          is_primary: true,
        })
        .select()
        .single()

      if (dbErr) throw dbErr

      await supabase
        .from('profiles')
        .update({ primary_resume_id: newResume.id })
        .eq('id', userId)

      setSelectedResumeId(newResume.id)
      setResumeFile(file)
      toast.success('Resume uploaded and set as primary!')
    } catch (err) {
      console.error('Error uploading resume:', err)
      toast.error(err.message || 'Failed to upload resume')
    } finally {
      setIsUploadingResume(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!userId) {
      toast.error('Authentication required.')
      return
    }

    for (const item of resolvedFieldItems) {
      if (item.key === 'resume') {
        if (!selectedResumeId && !resumeFile && existingResumes.length === 0) {
          toast.error('Please attach or select a primary resume.')
          return
        }
      } else {
        const val = formData[item.key]
        if (!val || !val.toString().trim()) {
          toast.error(`Please provide a value for "${item.config.label}".`)
          return
        }
      }
    }

    setIsSaving(true)
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
      const profileUpdates = {}
      resolvedFieldItems.forEach(({ key, config }) => {
        if (key !== 'resume' && formData[key]) {
          profileUpdates[config.profileKey] = formData[key].toString().trim()
        }
      })

      if (Object.keys(profileUpdates).length > 0) {
        const { error: profErr } = await supabase
          .from('profiles')
          .update({
            ...profileUpdates,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId)

        if (profErr) {
          console.warn('Direct profile update warning:', profErr)
        }
      }

      try {
        await fetch(`${backendUrl}/api/profile/${userId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profileUpdates),
        })
      } catch (err) {
        console.warn('Backend profile PUT notice:', err)
      }

      let resumed = false
      if (applicationId) {
        const res = await saveMissingFieldsAndResume(applicationId, {
          ...profileUpdates,
          ...(selectedResumeId ? { primary_resume_id: selectedResumeId } : {}),
        })
        if (res.success) {
          resumed = true
        }
      }

      if (refreshProfile) {
        await refreshProfile()
      }

      toast.success(
        resumed
          ? 'Information saved to database! Application resumed and submitting in the background.'
          : 'Information saved to database! Now you can submit directly.'
      )

      if (onSaved) {
        onSaved({
          formData: profileUpdates,
          applicationId,
          resumed,
        })
      }

      onClose()
    } catch (err) {
      console.error('Error saving missing fields:', err)
      toast.error(err.message || 'Failed to save information.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="missing-fields-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0F0D1A]/75 backdrop-blur-md transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 rounded-3xl shadow-2xl flex flex-col h-[580px] max-h-[88vh] overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        <div className="h-1 w-full bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899] shrink-0" />

        {/* Header */}
        <div className="p-6 pb-4 border-b border-[#E9E5F5] dark:border-violet-400/15 flex items-start justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[#F59E0B] shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="missing-fields-title" className="text-lg font-bold text-[#1F2937] dark:text-white tracking-tight">
                Complete Missing Information
              </h3>
              <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
                {job
                  ? `Required by ${job.company || 'employer'} for ${job.title || 'this position'}`
                  : 'Fill the required fields below to proceed with your application.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Information Banner */}
        <div className="px-6 pt-3 pb-1 shrink-0">
          <div className="p-3 rounded-xl bg-[#F3E8FF]/70 dark:bg-[#241F3D] border border-[#7C3AED]/20 flex items-center gap-2.5 text-xs text-[#6D28D9] dark:text-[#C4B5FD]">
            <ShieldCheck className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] shrink-0" />
            <span>
              Values will be <strong>saved directly to your database profile</strong> and reused for all future applications.
            </span>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="missing-fields-form"
          onSubmit={handleSave}
          className="flex-1 overflow-y-auto px-6 py-4 space-y-4"
        >
          {resolvedFieldItems.map(({ key, rawName, config }) => {
            if (key === 'resume') {
              return (
                <div key={key} className="space-y-2 p-4 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#1F2937] dark:text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA]" />
                      <span>{rawName || 'Primary Resume / CV'}</span>
                      <span className="text-rose-500 text-xs">*</span>
                    </label>
                    <span className="text-[11px] text-[#6B7280] dark:text-[#A19EB8]">PDF or DOCX</span>
                  </div>

                  {existingResumes.length > 0 && (
                    <div className="space-y-1.5">
                      <label htmlFor="missing-resume-select" className="text-[11px] text-[#6B7280] dark:text-[#A19EB8]">
                        Select from uploaded resumes:
                      </label>
                      <select
                        id="missing-resume-select"
                        value={selectedResumeId}
                        onChange={(e) => setSelectedResumeId(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 rounded-xl text-[#1F2937] dark:text-[#F8F7FF] text-xs focus:outline-none focus:border-[#7C3AED]"
                      >
                        {existingResumes.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.file_name} {r.is_primary ? '(Primary)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="pt-1">
                    <label
                      htmlFor="missing-resume-upload"
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#E9E5F5] dark:border-violet-400/25 hover:border-[#7C3AED]/60 bg-white dark:bg-[#181528] text-xs text-[#1F2937] dark:text-[#F8F7FF] cursor-pointer transition-colors"
                    >
                      {isUploadingResume ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED] dark:text-[#A78BFA]" />
                          <span>Uploading &amp; setting primary...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA]" />
                          <span>Or upload a new resume file</span>
                        </>
                      )}
                    </label>
                    <input
                      id="missing-resume-upload"
                      type="file"
                      accept=".pdf,.docx"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleResumeUpload(file)
                      }}
                    />
                  </div>
                </div>
              )
            }

            const IconComponent = config.icon || FileText
            const currentValue = formData[key] || ''

            return (
              <div key={key} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={`field-${key}`}
                    className="text-xs font-semibold text-[#1F2937] dark:text-[#F8F7FF] flex items-center gap-1.5"
                  >
                    <IconComponent className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
                    <span>{config.label}</span>
                    <span className="text-rose-500 text-xs">*</span>
                  </label>
                  <span className="text-[10px] text-[#6B7280] dark:text-[#A19EB8]">Required</span>
                </div>

                <div className="relative">
                  <input
                    id={`field-${key}`}
                    type={config.type}
                    value={currentValue}
                    onChange={(e) => handleInputChange(key, e.target.value)}
                    placeholder={config.placeholder}
                    required
                    className="w-full px-4 py-2.5 bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 rounded-xl text-[#1F2937] dark:text-[#F8F7FF] placeholder-[#9CA3AF] dark:placeholder-[#6B6785] text-xs sm:text-sm focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/25 transition-colors"
                  />
                  {currentValue && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                </div>

                {config.helper && (
                  <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] leading-normal pl-1">
                    {config.helper}
                  </p>
                )}
              </div>
            )
          })}
        </form>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-[#E9E5F5] dark:border-violet-400/15 bg-[#F8F7FF] dark:bg-[#131122] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="missing-fields-form"
            disabled={isSaving || isUploadingResume}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white font-semibold text-xs sm:text-sm shadow-md shadow-violet-600/25 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving to Database...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Information</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
