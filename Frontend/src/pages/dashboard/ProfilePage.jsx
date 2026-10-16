import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabaseClient'
import { toast } from 'sonner'
import {
  User,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Award,
  Sparkles,
  Save,
  Plus,
  Trash2,
  ExternalLink,
  MapPin,
  Mail,
  Phone,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Tag,
  Clock,
  Layers,
  Link2,
  ShieldAlert,
  ArrowRight,
  Edit3,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { getMissingInfoApplications, resumeApplication } from '../../services/jobsService'
import MissingFieldsModal from '../../components/jobs/MissingFieldsModal'
import { calculateProfileCompleteness } from '../../lib/profileCompleteness'

// Inline SVG icons for external brand links to avoid dependency discrepancies
function LinkedInIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" {...props}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.8v8.37h-2.8v-8.37M7.86 6.55a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26Z" />
    </svg>
  )
}

function GitHubIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" {...props}>
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
    </svg>
  )
}

const COMMON_SKILLS_SUGGESTIONS = [
  'Python', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'FastAPI',
  'Node.js', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git',
  'Tailwind CSS', 'GraphQL', 'REST APIs', 'CI/CD', 'Linux', 'Kubernetes'
]

const COMMON_JOB_ROLE_SUGGESTIONS = [
  'Full Stack Engineer',
  'Frontend Developer',
  'Backend Developer',
  'DevOps Engineer',
  'Software Architect',
  'Cloud Engineer',
  'Data Scientist',
  'AI / Machine Learning Engineer',
  'Mobile Developer',
  'QA Automation Engineer',
  'Site Reliability Engineer',
  'Product Manager'
]

export default function ProfilePage() {
  const { user, profile: authProfile, refreshProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('personal')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  const [roleInput, setRoleInput] = useState('')
  const [missingInfoApps, setMissingInfoApps] = useState([])
  const [resumingAppId, setResumingAppId] = useState(null)
  const [selectedMissingApp, setSelectedMissingApp] = useState(null)
  const [isMissingModalOpen, setIsMissingModalOpen] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    full_name: '',
    headline: '',
    email: '',
    phone: '',
    location: '',
    summary: '',
    website: '',
    linkedin_url: '',
    github_url: '',
    skills: [],
    experience_years: 0,
    job_categories: [], // Array of up to 5 roles
    experience_json: [],
    education_json: [],
    projects_json: [],
    certifications_json: [],
    primary_resume_id: null,
    resume_url: null,
    has_resume: false,
    profile_score: 0,
  })

  // Parse job_categories from any format (array, json string, comma-separated string)
  const parseJobCategories = (raw) => {
    if (!raw) return []
    if (Array.isArray(raw)) return raw.slice(0, 5)
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) return parsed.slice(0, 5)
      } catch {
        // Fallback to comma split if not JSON
      }
      return raw.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5)
    }
    return []
  }

  // Load candidate profile from API / Supabase
  const loadProfile = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      let data = null

      // 1. Try Backend API first
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
        const response = await fetch(`${backendUrl}/api/profile/${user.id}`)
        if (response.ok) {
          const json = await response.json()
          data = json.data
        }
      } catch (backendErr) {
        console.warn('Backend profile fetch failed, falling back to Supabase client:', backendErr)
      }

      // 2. Direct Supabase Query Fallback
      if (!data) {
        const { data: dbProfile, error: dbErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle()

        if (!dbErr && dbProfile) {
          data = dbProfile
        } else if (authProfile) {
          data = authProfile
        }
      }

      if (data) {
        let primaryResumeId = data.primary_resume_id || null
        let resumeUrl = data.resume_url || null
        let hasResume = Boolean(primaryResumeId || resumeUrl)

        if (!hasResume && user?.id) {
          try {
            const { data: dbResumes } = await supabase
              .from('resumes')
              .select('id, file_path, is_primary')
              .eq('user_id', user.id)

            if (dbResumes && dbResumes.length > 0) {
              const primary = dbResumes.find((r) => r.is_primary) || dbResumes[0]
              primaryResumeId = primary.id
              resumeUrl = primary.file_path
              hasResume = true
            }
          } catch (resumeErr) {
            console.warn('Failed to query resumes table:', resumeErr)
          }
        }

        setFormData({
          full_name: data.full_name || '',
          headline: data.headline || '',
          email: data.email || user.email || '',
          phone: data.phone || '',
          location: data.location || '',
          summary: data.summary || '',
          website: data.website || '',
          linkedin_url: data.linkedin_url || '',
          github_url: data.github_url || '',
          skills: Array.isArray(data.skills) ? data.skills : [],
          experience_years: typeof data.experience_years === 'number' ? data.experience_years : 0,
          job_categories: parseJobCategories(data.job_categories),
          experience_json: Array.isArray(data.experience_json) ? data.experience_json : [],
          education_json: Array.isArray(data.education_json) ? data.education_json : [],
          projects_json: Array.isArray(data.projects_json) ? data.projects_json : [],
          certifications_json: Array.isArray(data.certifications_json) ? data.certifications_json : [],
          primary_resume_id: primaryResumeId,
          resume_url: resumeUrl,
          has_resume: hasResume,
          profile_score: data.profile_score || 0,
        })
        setIsDirty(false)
      }
    } catch (err) {
      console.error('Failed to load profile:', err)
      if (authProfile) {
        setFormData((prev) => ({
          ...prev,
          ...authProfile,
          job_categories: parseJobCategories(authProfile.job_categories),
        }))
      }
    } finally {
      setLoading(false)
    }
  }, [user?.id, user?.email, authProfile])

  // Load any applications blocked on missing profile info
  const loadMissingInfo = useCallback(async () => {
    if (!user?.id) return
    const apps = await getMissingInfoApplications()
    setMissingInfoApps(apps || [])
  }, [user?.id])

  useEffect(() => {
    loadProfile()
    loadMissingInfo()
  }, [loadProfile, loadMissingInfo])

  // Resume paused auto-apply after candidate updates profile fields
  const handleResumeApplication = async (appId) => {
    setResumingAppId(appId)
    try {
      // 1. First save candidate profile updates
      await handleSaveProfile()
      // 2. Call backend resume endpoint
      const res = await resumeApplication(appId)
      if (res.success) {
        toast.success('Profile saved! AI Auto-Apply resumed in background.', { duration: 4000 })
        // Refresh missing info list
        setMissingInfoApps((prev) => prev.filter((a) => a.id !== appId))
      } else {
        toast.error(res.error || 'Failed to resume application')
      }
    } catch (err) {
      toast.error(err.message || 'Error resuming application')
    } finally {
      setResumingAppId(null)
    }
  }

  // Handle generic input change
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setIsDirty(true)
  }

  // Job Categories / Roles Management (Max 5 roles)
  const handleAddRole = (roleToAdd) => {
    const trimmed = (roleToAdd || roleInput).trim()
    if (!trimmed) return
    if (formData.job_categories.length >= 5) {
      toast.warning('Maximum 5 target job roles allowed.')
      return
    }
    if (!formData.job_categories.some((r) => r.toLowerCase() === trimmed.toLowerCase())) {
      setFormData((prev) => ({
        ...prev,
        job_categories: [...prev.job_categories, trimmed],
      }))
      setIsDirty(true)
    }
    setRoleInput('')
  }

  const handleRemoveRole = (roleToRemove) => {
    setFormData((prev) => ({
      ...prev,
      job_categories: prev.job_categories.filter((r) => r !== roleToRemove),
    }))
    setIsDirty(true)
  }

  // Skills Management
  const handleAddSkill = (skillToAdd) => {
    const trimmed = (skillToAdd || skillInput).trim()
    if (!trimmed) return
    if (!formData.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, trimmed],
      }))
      setIsDirty(true)
    }
    setSkillInput('')
  }

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }))
    setIsDirty(true)
  }

  // Work Experience Management
  const handleAddExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experience_json: [
        {
          company: '',
          title: '',
          duration: '',
          location: '',
          responsibilities: [''],
        },
        ...prev.experience_json,
      ],
    }))
    setIsDirty(true)
  }

  const handleUpdateExperience = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.experience_json]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, experience_json: updated }
    })
    setIsDirty(true)
  }

  const handleRemoveExperience = (index) => {
    setFormData((prev) => ({
      ...prev,
      experience_json: prev.experience_json.filter((_, i) => i !== index),
    }))
    setIsDirty(true)
  }

  const handleAddResponsibility = (expIndex) => {
    setFormData((prev) => {
      const updated = [...prev.experience_json]
      const currentList = Array.isArray(updated[expIndex].responsibilities)
        ? updated[expIndex].responsibilities
        : []
      updated[expIndex] = {
        ...updated[expIndex],
        responsibilities: [...currentList, ''],
      }
      return { ...prev, experience_json: updated }
    })
    setIsDirty(true)
  }

  const handleUpdateResponsibility = (expIndex, respIndex, value) => {
    setFormData((prev) => {
      const updated = [...prev.experience_json]
      const currentList = [...(updated[expIndex].responsibilities || [])]
      currentList[respIndex] = value
      updated[expIndex] = { ...updated[expIndex], responsibilities: currentList }
      return { ...prev, experience_json: updated }
    })
    setIsDirty(true)
  }

  const handleRemoveResponsibility = (expIndex, respIndex) => {
    setFormData((prev) => {
      const updated = [...prev.experience_json]
      const currentList = (updated[expIndex].responsibilities || []).filter((_, i) => i !== respIndex)
      updated[expIndex] = { ...updated[expIndex], responsibilities: currentList }
      return { ...prev, experience_json: updated }
    })
    setIsDirty(true)
  }

  // Education Management
  const handleAddEducation = () => {
    setFormData((prev) => ({
      ...prev,
      education_json: [
        {
          institution: '',
          degree: '',
          year: '',
          grade: '',
        },
        ...prev.education_json,
      ],
    }))
    setIsDirty(true)
  }

  const handleUpdateEducation = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.education_json]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, education_json: updated }
    })
    setIsDirty(true)
  }

  const handleRemoveEducation = (index) => {
    setFormData((prev) => ({
      ...prev,
      education_json: prev.education_json.filter((_, i) => i !== index),
    }))
    setIsDirty(true)
  }

  // Projects Management
  const handleAddProject = () => {
    setFormData((prev) => ({
      ...prev,
      projects_json: [
        {
          title: '',
          description: '',
          technologies: [],
          link: '',
        },
        ...prev.projects_json,
      ],
    }))
    setIsDirty(true)
  }

  const handleUpdateProject = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.projects_json]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, projects_json: updated }
    })
    setIsDirty(true)
  }

  const handleRemoveProject = (index) => {
    setFormData((prev) => ({
      ...prev,
      projects_json: prev.projects_json.filter((_, i) => i !== index),
    }))
    setIsDirty(true)
  }

  // Certifications Management
  const handleAddCertification = () => {
    setFormData((prev) => ({
      ...prev,
      certifications_json: [
        {
          name: '',
          issuer: '',
          date: '',
          link: '',
        },
        ...prev.certifications_json,
      ],
    }))
    setIsDirty(true)
  }

  const handleUpdateCertification = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.certifications_json]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, certifications_json: updated }
    })
    setIsDirty(true)
  }

  const handleRemoveCertification = (index) => {
    setFormData((prev) => ({
      ...prev,
      certifications_json: prev.certifications_json.filter((_, i) => i !== index),
    }))
    setIsDirty(true)
  }

  // Save profile to backend & recalculate score (with Supabase fallback)
  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault()
    if (!user?.id) return

    setSaving(true)
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
      const payload = {
        full_name: formData.full_name,
        headline: formData.headline,
        email: formData.email,
        phone: formData.phone,
        location: formData.location,
        summary: formData.summary,
        website: formData.website,
        linkedin_url: formData.linkedin_url,
        github_url: formData.github_url,
        skills: formData.skills,
        experience_years: parseInt(formData.experience_years) || 0,
        job_categories: formData.job_categories,
        experience_json: formData.experience_json,
        education_json: formData.education_json,
        projects_json: formData.projects_json,
        certifications_json: formData.certifications_json,
      }

      // Compute dynamic profile score across weighted criteria
      const computedScore = calculateProfileCompleteness({
        ...payload,
        primary_resume_id: formData.primary_resume_id || null,
        resume_url: formData.resume_url || null,
        has_resume: formData.has_resume || false,
      }).score
      payload.profile_score = computedScore

      let backendSaved = false
      try {
        const response = await fetch(`${backendUrl}/api/profile/${user.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (response.ok) {
          const result = await response.json()
          const finalScore = result.data?.profile_score !== undefined ? result.data.profile_score : computedScore
          setFormData((prev) => ({ ...prev, profile_score: finalScore }))
          backendSaved = true
        }
      } catch (backendErr) {
        console.warn('Backend profile update failed, using direct Supabase upsert:', backendErr)
      }

      // If backend was not reached or failed, save directly to Supabase
      if (!backendSaved) {
        const { error: dbErr } = await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            ...payload,
            updated_at: new Date().toISOString(),
          })

        if (dbErr) throw dbErr
        setFormData((prev) => ({ ...prev, profile_score: computedScore }))
      }

      toast.success('Profile saved successfully! Target roles updated.')
      setIsDirty(false)
      await refreshProfile()
    } catch (err) {
      console.error('Error saving profile:', err)
      toast.error(err.message || 'Failed to save profile.')
    } finally {
      setSaving(false)
    }
  }

  // Keyboard shortcut Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSaveProfile()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [formData, user?.id])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="relative">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
        </div>
        <p className="text-sm font-medium text-slate-400">Loading your candidate profile...</p>
      </div>
    )
  }

  // Dynamic candidate profile completeness calculation
  const liveCompleteness = calculateProfileCompleteness(formData)
  const score = liveCompleteness.score
  const scoreBadge = liveCompleteness.badge

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-16">
      {/* 0. Missing Profile Info Alert Banner (Triggers when AI Auto-Apply is paused) */}
      {missingInfoApps.length > 0 && (
        <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-amber-500/5 border border-amber-500/30 backdrop-blur-xl shadow-xl shadow-amber-950/20 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-inner mt-0.5">
                <ShieldAlert className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">
                    Action Required: Application Paused ({missingInfoApps.length} Pending)
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider">
                    Missing Profile Info
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Our AI Agent scanned the required form fields on the employer portal and detected missing applicant information. Complete the fields below, then resume the automation.
                </p>
              </div>
            </div>
          </div>

          {/* Missing fields breakdown per paused job */}
          <div className="space-y-3 pt-1">
            {missingInfoApps.map((app) => {
              const missingList = app.missing_fields || ['Phone Number']
              return (
                <div
                  key={app.id}
                  className="p-4 rounded-2xl bg-slate-950/70 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs font-semibold text-slate-200">
                      Required for: <span className="text-amber-300">{app.platform || 'Target Job Board'}</span> Application
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs text-slate-400">Missing fields:</span>
                      {missingList.map((field, idx) => (
                        <span
                          key={idx}
                          onClick={() => {
                            if (field.toLowerCase().includes('resume')) {
                              // Link to resume page
                            } else {
                              setActiveTab('personal')
                            }
                          }}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 cursor-pointer hover:bg-rose-500/25 transition-colors"
                        >
                          {field}
                        </span>
                      ))}
                      {missingList.some((f) => f.toLowerCase().includes('resume')) && (
                        <Link
                          to="/dashboard/resume"
                          className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25 transition-colors"
                        >
                          <span>Go to Resumes Page</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      onClick={() => {
                        setSelectedMissingApp(app)
                        setIsMissingModalOpen(true)
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Fill Missing Data</span>
                    </button>

                    <button
                      onClick={() => handleResumeApplication(app.id)}
                      disabled={resumingAppId === app.id}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition-all cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      {resumingAppId === app.id ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Resuming Auto-Apply...</span>
                        </>
                      ) : (
                        <>
                          <span>Resume Directly</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Top Banner & Header Card */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl shadow-xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Avatar & Basic Info */}
          <div className="flex items-start sm:items-center gap-5">
            <div className="relative group shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 p-0.5 shadow-lg shadow-indigo-500/20">
                <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center text-white font-bold text-2xl sm:text-3xl">
                  {formData.full_name ? formData.full_name.charAt(0).toUpperCase() : 'A'}
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[10px] font-semibold text-indigo-300 shadow">
                AI Ready
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {formData.full_name || 'Candidate Name'}
                </h1>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${scoreBadge.color}`}>
                  {scoreBadge.label}
                </span>
                {isDirty && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 border border-amber-500/30 text-amber-300 animate-pulse">
                    Unsaved changes
                  </span>
                )}
              </div>

              <p className="text-sm font-medium text-indigo-300 mt-1">
                {formData.headline || 'Add a professional headline (e.g. Senior Full Stack Engineer)'}
              </p>

              {/* Quick Metadata Bar */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-slate-400">
                {formData.email && (
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formData.email}</span>
                  </div>
                )}
                {formData.location && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formData.location}</span>
                  </div>
                )}
                {formData.experience_years > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formData.experience_years} {formData.experience_years === 1 ? 'Year' : 'Years'} Exp</span>
                  </div>
                )}
                {formData.job_categories.length > 0 && (
                  <div className="flex items-center gap-1.5 text-indigo-300 font-medium">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{formData.job_categories.length} Target {formData.job_categories.length === 1 ? 'Role' : 'Roles'}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profile Strength & Save Action */}
          <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-slate-800">
            {/* Score Pill */}
            <div className="flex items-center gap-3 bg-slate-950/70 border border-slate-800 px-4 py-2.5 rounded-2xl shadow-inner">
              <div className="text-right">
                <div className="text-xs text-slate-400 font-medium">Profile Completeness</div>
                <div className="text-lg font-black text-white">{score}%</div>
              </div>
              <div className="w-12 h-12 relative flex items-center justify-center">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-800"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-indigo-500 transition-all duration-700 stroke-current"
                    strokeDasharray={`${score}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <Sparkles className="w-4 h-4 text-indigo-400 absolute" />
              </div>
            </div>

            {/* Save Button */}
            <button
              type="button"
              id="save-profile-btn"
              onClick={handleSaveProfile}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/35 transition-all duration-200 cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 overflow-x-auto pb-1 scrollbar-none border-b border-slate-800/80">
          {[
            { id: 'personal', label: 'Personal & Roles', icon: User, count: formData.job_categories.length },
            { id: 'summary', label: 'Summary', icon: Sparkles },
            { id: 'skills', label: 'Skills & Tech', icon: Tag, count: formData.skills.length },
            { id: 'experience', label: 'Experience', icon: Briefcase, count: formData.experience_json.length },
            { id: 'education', label: 'Education', icon: GraduationCap, count: formData.education_json.length },
            { id: 'projects', label: 'Projects & Certs', icon: FolderGit2, count: formData.projects_json.length + formData.certifications_json.length },
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                      isActive ? 'bg-indigo-500/30 text-indigo-200' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Tab Content */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* TAB 1: Personal & Contact + Target Job Categories */}
        {activeTab === 'personal' && (
          <div className="bg-slate-900/70 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-7">
            {/* Main Section Header */}
            <div className="border-b border-slate-800/80 pb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
                <User className="w-5 h-5 text-indigo-400" />
                <span>Personal & Contact Details</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                These contact details are auto-filled by Gemini AI from your resume and used for employer applications.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="full_name" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Legal Name *
                </label>
                <input
                  id="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => handleChange('full_name', e.target.value)}
                  placeholder="e.g. Alex Developer"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="headline" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Target Headline / Professional Title *
                </label>
                <input
                  id="headline"
                  type="text"
                  value={formData.headline}
                  onChange={(e) => handleChange('headline', e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Email Address *
                </label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="applicant@example.com"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Location (City, Country)
                </label>
                <input
                  id="location"
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="San Francisco, CA or Remote"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="experience_years" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Total Professional Experience (Years)
                </label>
                <input
                  id="experience_years"
                  type="number"
                  min="0"
                  max="50"
                  value={formData.experience_years}
                  onChange={(e) => handleChange('experience_years', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                />
              </div>

              {/* TARGET JOB CATEGORIES / ROLES SECTION (ENLARGED & REFINED LAYOUT) */}
              <div className="md:col-span-2 pt-6 border-t border-slate-800/90 space-y-4">
                {/* Section Header with Large Heading and Counter Badge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-indigo-400" />
                      <span>Target Job Roles & Categories</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                      Specify up to 5 job titles or specializations. AppliBot prioritizes these roles for auto-matching and applications.
                    </p>
                  </div>
                  <div className="shrink-0 self-start sm:self-auto">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono border ${
                        formData.job_categories.length >= 5
                          ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                          : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${formData.job_categories.length >= 5 ? 'bg-amber-400' : 'bg-indigo-400 animate-pulse'}`} />
                      <span>{formData.job_categories.length} / 5 Roles Selected</span>
                    </span>
                  </div>
                </div>

                {/* Input Row with Add Button */}
                <div className="flex gap-2.5">
                  <div className="relative flex-1">
                    <Briefcase className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="text"
                      id="role-input"
                      value={roleInput}
                      onChange={(e) => setRoleInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddRole()
                        }
                      }}
                      disabled={formData.job_categories.length >= 5}
                      placeholder={
                        formData.job_categories.length >= 5
                          ? 'Maximum 5 roles reached. Remove a role below to add another.'
                          : 'e.g. Full Stack Developer, DevOps Engineer, Cloud Architect...'
                      }
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-slate-500"
                    />
                  </div>
                  <button
                    type="button"
                    id="add-role-btn"
                    onClick={() => handleAddRole()}
                    disabled={formData.job_categories.length >= 5 || !roleInput.trim()}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-indigo-600/20 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Role</span>
                  </button>
                </div>

                {/* Active Selected Roles Display */}
                {formData.job_categories.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {formData.job_categories.map((role) => (
                      <span
                        key={role}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 group hover:border-indigo-400/60 transition shadow-sm"
                      >
                        <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{role}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveRole(role)}
                          className="text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 p-0.5 rounded transition text-sm leading-none ml-0.5 cursor-pointer"
                          title={`Remove ${role}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-950/40 border border-dashed border-slate-800 text-xs text-slate-400 italic">
                    No target roles selected yet. Add up to 5 target roles above or click from suggestions below.
                  </div>
                )}

                {/* Quick Role Suggestions */}
                {formData.job_categories.length < 5 && (
                  <div className="pt-2 space-y-2">
                    <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Suggested Roles (Click to Add)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {COMMON_JOB_ROLE_SUGGESTIONS.filter((r) => !formData.job_categories.includes(r)).map((suggestedRole) => (
                        <button
                          key={suggestedRole}
                          type="button"
                          onClick={() => handleAddRole(suggestedRole)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800/80 border border-slate-700/70 text-slate-300 hover:text-white hover:bg-slate-700 hover:border-indigo-500/50 transition cursor-pointer"
                        >
                          <Plus className="w-3 h-3 text-indigo-400" />
                          <span>{suggestedRole}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Social & Professional Links */}
            <div className="pt-6 border-t border-slate-800/90">
              <h3 className="text-base sm:text-lg font-bold text-white mb-4">Professional & Social Links</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="website" className="block text-xs font-medium text-slate-400 mb-1">
                    Portfolio / Personal Website
                  </label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="website"
                      type="url"
                      value={formData.website}
                      onChange={(e) => handleChange('website', e.target.value)}
                      placeholder="https://portfolio.dev"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="linkedin_url" className="block text-xs font-medium text-slate-400 mb-1">
                    LinkedIn Profile URL
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-3 text-slate-400">
                      <LinkedInIcon />
                    </div>
                    <input
                      id="linkedin_url"
                      type="url"
                      value={formData.linkedin_url}
                      onChange={(e) => handleChange('linkedin_url', e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="github_url" className="block text-xs font-medium text-slate-400 mb-1">
                    GitHub Profile URL
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-3 text-slate-400">
                      <GitHubIcon />
                    </div>
                    <input
                      id="github_url"
                      type="url"
                      value={formData.github_url}
                      onChange={(e) => handleChange('github_url', e.target.value)}
                      placeholder="https://github.com/username"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Summary */}
        {activeTab === 'summary' && (
          <div className="bg-slate-900/70 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  Professional Summary
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Synthesized by Google Gemini AI from your resume. Used to tailor cover letters and introductory summaries.
                </p>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {formData.summary?.length || 0} characters
              </span>
            </div>

            <div className="relative">
              <textarea
                id="summary-textarea"
                rows={6}
                value={formData.summary}
                onChange={(e) => handleChange('summary', e.target.value)}
                placeholder="Write or review your professional summary..."
                className="w-full p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm leading-relaxed focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition resize-y"
              />
            </div>

            <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/15 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-300 leading-relaxed">
                <span className="font-semibold text-indigo-300">Pro Tip for Auto-Apply:</span> A concise summary of 3–5 sentences highlighting your core technology stack, years of experience, and quantifiable achievements increases recruiter match rates by up to 40%.
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Skills & Expertise */}
        {activeTab === 'skills' && (
          <div className="bg-slate-900/70 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Tag className="w-5 h-5 text-indigo-400" />
                Skills & Technical Competencies
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Extracted technical skills and competencies used by the ATS matching engine. Add or remove skills as needed.
              </p>
            </div>

            {/* Input to add skills */}
            <div className="flex gap-2">
              <input
                type="text"
                id="skill-input"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddSkill()
                  }
                }}
                placeholder="Type a skill and press Enter (e.g. Next.js, Docker, Kubernetes)..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
              />
              <button
                type="button"
                id="add-skill-btn"
                onClick={() => handleAddSkill()}
                disabled={!skillInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
              >
                <Plus className="w-4 h-4" />
                <span>Add Skill</span>
              </button>
            </div>

            {/* Active Skills List */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Current Extracted Skills ({formData.skills.length})
              </label>
              <div className="flex flex-wrap gap-2 min-h-[50px] p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                {formData.skills.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No skills added yet. Type a skill above or click from suggestions below.</p>
                ) : (
                  formData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-indigo-500/10 border border-indigo-500/20 text-indigo-200 group hover:border-indigo-400/40 transition"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-slate-400 hover:text-rose-400 p-0.5 rounded cursor-pointer transition"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Quick Suggestions */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Suggested High-Demand Tech Skills
              </label>
              <div className="flex flex-wrap gap-2">
                {COMMON_SKILLS_SUGGESTIONS.filter((s) => !formData.skills.includes(s)).map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleAddSkill(suggestion)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-normal bg-slate-800/70 border border-slate-700/60 text-slate-300 hover:text-white hover:bg-slate-700 transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-indigo-400" />
                    <span>{suggestion}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Work Experience */}
        {activeTab === 'experience' && (
          <div className="bg-slate-900/70 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-indigo-400" />
                  Work Experience
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Structured career history with company names, positions, duration, and bullet points.
                </p>
              </div>

              <button
                type="button"
                id="add-experience-btn"
                onClick={handleAddExperience}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Position</span>
              </button>
            </div>

            {formData.experience_json.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
                <Briefcase className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium text-slate-400">No work experience entries recorded yet.</p>
                <button
                  type="button"
                  onClick={handleAddExperience}
                  className="mt-3 text-xs text-indigo-400 font-semibold hover:underline"
                >
                  + Add your first position
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {formData.experience_json.map((exp, expIdx) => (
                  <div
                    key={expIdx}
                    className="p-5 sm:p-6 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4 relative group"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                      <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                        Position #{expIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveExperience(expIdx)}
                        className="text-slate-400 hover:text-rose-400 transition p-1 rounded cursor-pointer"
                        title="Remove position"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Job Title *
                        </label>
                        <input
                          type="text"
                          value={exp.title || ''}
                          onChange={(e) => handleUpdateExperience(expIdx, 'title', e.target.value)}
                          placeholder="e.g. Lead Software Engineer"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Company Name *
                        </label>
                        <input
                          type="text"
                          value={exp.company || ''}
                          onChange={(e) => handleUpdateExperience(expIdx, 'company', e.target.value)}
                          placeholder="e.g. Acme Corp"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Duration (Start - End)
                        </label>
                        <input
                          type="text"
                          value={exp.duration || ''}
                          onChange={(e) => handleUpdateExperience(expIdx, 'duration', e.target.value)}
                          placeholder="e.g. Jun 2021 - Present"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Location / Remote Status
                        </label>
                        <input
                          type="text"
                          value={exp.location || ''}
                          onChange={(e) => handleUpdateExperience(expIdx, 'location', e.target.value)}
                          placeholder="e.g. New York, NY / Remote"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    {/* Responsibilities Bullets */}
                    <div className="pt-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-slate-400">
                          Responsibilities & Achievements
                        </label>
                        <button
                          type="button"
                          onClick={() => handleAddResponsibility(expIdx)}
                          className="text-[11px] text-indigo-400 font-medium hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add Bullet Point
                        </button>
                      </div>

                      <div className="space-y-2">
                        {(exp.responsibilities || []).map((bullet, bulletIdx) => (
                          <div key={bulletIdx} className="flex items-start gap-2">
                            <span className="text-indigo-400 mt-2 text-xs">•</span>
                            <textarea
                              rows={2}
                              value={bullet}
                              onChange={(e) => handleUpdateResponsibility(expIdx, bulletIdx, e.target.value)}
                              placeholder="Describe your achievements, technical impact, metrics, or responsibilities..."
                              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none leading-relaxed resize-y"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveResponsibility(expIdx, bulletIdx)}
                              className="text-slate-400 hover:text-rose-400 mt-2 transition cursor-pointer p-0.5"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Education */}
        {activeTab === 'education' && (
          <div className="bg-slate-900/70 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-indigo-400" />
                  Education Details
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Degrees, diplomas, educational institutions, graduation years, and academic standing.
                </p>
              </div>

              <button
                type="button"
                id="add-education-btn"
                onClick={handleAddEducation}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Education</span>
              </button>
            </div>

            {formData.education_json.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
                <GraduationCap className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium text-slate-400">No education entries recorded yet.</p>
                <button
                  type="button"
                  onClick={handleAddEducation}
                  className="mt-3 text-xs text-indigo-400 font-semibold hover:underline"
                >
                  + Add education entry
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.education_json.map((edu, eduIdx) => (
                  <div
                    key={eduIdx}
                    className="p-5 sm:p-6 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                      <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                        Education #{eduIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEducation(eduIdx)}
                        className="text-slate-400 hover:text-rose-400 transition p-1 rounded cursor-pointer"
                        title="Remove education"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Institution / University *
                        </label>
                        <input
                          type="text"
                          value={edu.institution || ''}
                          onChange={(e) => handleUpdateEducation(eduIdx, 'institution', e.target.value)}
                          placeholder="e.g. University of California, Berkeley"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Degree / Major *
                        </label>
                        <input
                          type="text"
                          value={edu.degree || ''}
                          onChange={(e) => handleUpdateEducation(eduIdx, 'degree', e.target.value)}
                          placeholder="e.g. B.S. in Computer Science"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Graduation Year / Duration
                        </label>
                        <input
                          type="text"
                          value={edu.year || ''}
                          onChange={(e) => handleUpdateEducation(eduIdx, 'year', e.target.value)}
                          placeholder="e.g. 2024"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Grade / GPA / Standing
                        </label>
                        <input
                          type="text"
                          value={edu.grade || ''}
                          onChange={(e) => handleUpdateEducation(eduIdx, 'grade', e.target.value)}
                          placeholder="e.g. 3.8 / 4.0 or First Class"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: Projects & Certifications */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            {/* Projects Sub-section */}
            <div className="bg-slate-900/70 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <FolderGit2 className="w-5 h-5 text-indigo-400" />
                    Key Projects
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Showcase noteworthy technical work, applications, research, or open-source repositories.
                  </p>
                </div>

                <button
                  type="button"
                  id="add-project-btn"
                  onClick={handleAddProject}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 text-xs font-semibold transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>

              {formData.projects_json.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-slate-800 rounded-2xl">
                  <FolderGit2 className="w-7 h-7 text-slate-400 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium text-slate-400">No projects added yet.</p>
                  <button
                    type="button"
                    onClick={handleAddProject}
                    className="mt-2 text-xs text-indigo-400 font-semibold hover:underline"
                  >
                    + Add a project
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.projects_json.map((proj, projIdx) => (
                    <div
                      key={projIdx}
                      className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                          Project #{projIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveProject(projIdx)}
                          className="text-slate-400 hover:text-rose-400 transition p-1 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Project Title *
                          </label>
                          <input
                            type="text"
                            value={proj.title || ''}
                            onChange={(e) => handleUpdateProject(projIdx, 'title', e.target.value)}
                            placeholder="e.g. AI Autonomous Job Application Agent"
                            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Live Demo / Repository URL
                          </label>
                          <input
                            type="url"
                            value={proj.link || proj.url || ''}
                            onChange={(e) => handleUpdateProject(projIdx, 'link', e.target.value)}
                            placeholder="https://github.com/..."
                            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Description & Impact
                          </label>
                          <textarea
                            rows={2}
                            value={proj.description || ''}
                            onChange={(e) => handleUpdateProject(projIdx, 'description', e.target.value)}
                            placeholder="Explain the problem solved, architecture, and impact..."
                            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none leading-relaxed resize-y"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Certifications Sub-section */}
            <div className="bg-slate-900/70 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-400" />
                    Certifications & Licenses
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Industry certifications from AWS, Google Cloud, Microsoft, or specialized accreditation bodies.
                  </p>
                </div>

                <button
                  type="button"
                  id="add-cert-btn"
                  onClick={handleAddCertification}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 text-xs font-semibold transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Certificate</span>
                </button>
              </div>

              {formData.certifications_json.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-slate-800 rounded-2xl">
                  <Award className="w-7 h-7 text-slate-400 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium text-slate-400">No certifications recorded yet.</p>
                  <button
                    type="button"
                    onClick={handleAddCertification}
                    className="mt-2 text-xs text-indigo-400 font-semibold hover:underline"
                  >
                    + Add a certification
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.certifications_json.map((cert, certIdx) => (
                    <div
                      key={certIdx}
                      className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                          Certification #{certIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCertification(certIdx)}
                          className="text-slate-400 hover:text-rose-400 transition p-1 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Certificate Name *
                          </label>
                          <input
                            type="text"
                            value={cert.name || ''}
                            onChange={(e) => handleUpdateCertification(certIdx, 'name', e.target.value)}
                            placeholder="e.g. AWS Certified Solutions Architect"
                            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Issuing Organization
                          </label>
                          <input
                            type="text"
                            value={cert.issuer || ''}
                            onChange={(e) => handleUpdateCertification(certIdx, 'issuer', e.target.value)}
                            placeholder="e.g. Amazon Web Services"
                            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Issue Date / Expiry
                          </label>
                          <input
                            type="text"
                            value={cert.date || ''}
                            onChange={(e) => handleUpdateCertification(certIdx, 'date', e.target.value)}
                            placeholder="e.g. 2024"
                            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Credential Link / Verification URL
                          </label>
                          <input
                            type="url"
                            value={cert.link || cert.credential_url || ''}
                            onChange={(e) => handleUpdateCertification(certIdx, 'link', e.target.value)}
                            placeholder="https://..."
                            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:border-indigo-500 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bottom Floating/Sticky Save Action Bar */}
        <div className="sticky bottom-4 z-20 p-4 rounded-2xl bg-slate-900/95 border border-slate-800/90 shadow-2xl backdrop-blur-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            {isDirty ? (
              <span className="flex items-center gap-1.5 text-amber-400 font-medium">
                <AlertCircle className="w-4 h-4" />
                You have unsaved changes. Don't forget to save.
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                All profile changes are synchronized and up to date.
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadProfile}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-slate-300 text-xs font-medium transition cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition cursor-pointer flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Missing Fields Dialog */}
      <MissingFieldsModal
        isOpen={isMissingModalOpen}
        onClose={() => {
          setIsMissingModalOpen(false)
          setSelectedMissingApp(null)
        }}
        missingFields={selectedMissingApp?.missing_fields || []}
        applicationId={selectedMissingApp?.id}
        job={selectedMissingApp?.job}
        onSaved={async () => {
          setIsMissingModalOpen(false)
          setSelectedMissingApp(null)
          await loadMissingInfo()
          await loadProfile()
        }}
      />
    </div>
  )
}
