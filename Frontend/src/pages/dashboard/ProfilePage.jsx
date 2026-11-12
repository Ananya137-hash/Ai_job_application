import { useState, useEffect, useCallback } from 'react'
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
  MapPin,
  Mail,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Tag,
  Clock,
  ShieldAlert,
  ArrowRight,
  Edit3,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { getMissingInfoApplications, resumeApplication } from '../../services/jobsService'
import MissingFieldsModal from '../../components/jobs/MissingFieldsModal'
import { calculateProfileCompleteness } from '../../lib/profileCompleteness'

function LinkedInIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.8v8.37h-2.8v-8.37M7.86 6.55a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26Z" />
    </svg>
  )
}

function GitHubIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
    </svg>
  )
}

const COMMON_SKILLS_SUGGESTIONS = [
  'Python', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'FastAPI',
  'Node.js', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git',
  'Tailwind CSS', 'GraphQL', 'REST APIs', 'CI/CD', 'Linux', 'Kubernetes',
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
  'Product Manager',
]

const SECTION_CARD_CLASS =
  'bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-3xl p-6 sm:p-8 violet-card-shadow'
const INNER_CARD_CLASS =
  'p-5 sm:p-6 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18 space-y-4'
const INPUT_CLASS =
  'w-full px-4 py-2.5 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] placeholder-[#9CA3AF] dark:placeholder-[#6B6785] text-sm focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/25 outline-none transition'
const SUB_INPUT_CLASS =
  'w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] placeholder-[#9CA3AF] dark:placeholder-[#6B6785] text-xs focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/25 outline-none transition'
const LABEL_CLASS = 'block text-xs font-semibold text-[#1F2937] dark:text-[#F8F7FF] mb-1.5'
const SUB_LABEL_CLASS = 'block text-xs font-semibold text-[#1F2937] dark:text-[#F8F7FF] mb-1'
const ADD_SECTION_BTN_CLASS =
  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/25 text-[#7C3AED] dark:text-[#C4B5FD] hover:bg-[#E9D5FF] dark:hover:bg-[#2D274D] text-xs font-semibold transition cursor-pointer'

export default function ProfilePage() {
  const { user, profile: authProfile, refreshProfile } = useAuth()
  const userId = user?.id
  const userEmail = user?.email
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
    job_categories: [],
    experience_json: [],
    education_json: [],
    projects_json: [],
    certifications_json: [],
    primary_resume_id: null,
    resume_url: null,
    has_resume: false,
    profile_score: 0,
  })

  const parseJobCategories = (raw) => {
    if (!raw) return []
    if (Array.isArray(raw)) return raw.slice(0, 5)
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) return parsed.slice(0, 5)
      } catch {
        // Fallback to comma split
      }
      return raw.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5)
    }
    return []
  }

  const loadProfile = useCallback(async () => {
    if (!userId) return
    try {
      let data = null

      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
        const response = await fetch(`${backendUrl}/api/profile/${userId}`)
        if (response.ok) {
          const json = await response.json()
          data = json.data
        }
      } catch (backendErr) {
        console.warn('Backend profile fetch failed, falling back to Supabase client:', backendErr)
      }

      if (!data) {
        const { data: dbProfile, error: dbErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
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

        if (!hasResume && userId) {
          try {
            const { data: dbResumes } = await supabase
              .from('resumes')
              .select('id, file_path, is_primary')
              .eq('user_id', userId)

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
          email: data.email || userEmail || '',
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
  }, [userId, userEmail, authProfile])

  const loadMissingInfo = useCallback(async () => {
    if (!userId) return
    const apps = await getMissingInfoApplications()
    setMissingInfoApps(apps || [])
  }, [userId])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) {
        loadProfile()
        loadMissingInfo()
      }
    })
    return () => {
      active = false
    }
  }, [loadProfile, loadMissingInfo])

  const handleSaveProfile = useCallback(
    async (e) => {
      if (e) e.preventDefault()
      if (!userId) return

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
          experience_years: parseInt(formData.experience_years, 10) || 0,
          job_categories: formData.job_categories,
          experience_json: formData.experience_json,
          education_json: formData.education_json,
          projects_json: formData.projects_json,
          certifications_json: formData.certifications_json,
        }

        const computedScore = calculateProfileCompleteness({
          ...payload,
          primary_resume_id: formData.primary_resume_id || null,
          resume_url: formData.resume_url || null,
          has_resume: formData.has_resume || false,
        }).score
        payload.profile_score = computedScore

        let backendSaved = false
        try {
          const response = await fetch(`${backendUrl}/api/profile/${userId}`, {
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

        if (!backendSaved) {
          const { error: dbErr } = await supabase
            .from('profiles')
            .upsert({
              id: userId,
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
    },
    [formData, userId, refreshProfile]
  )

  const handleResumeApplication = async (appId) => {
    setResumingAppId(appId)
    try {
      await handleSaveProfile()
      const res = await resumeApplication(appId)
      if (res.success) {
        toast.success('Profile saved! AI Auto-Apply resumed in background.', { duration: 4000 })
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

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setIsDirty(true)
  }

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

  const handleAddExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experience_json: [
        { company: '', title: '', duration: '', location: '', responsibilities: [''] },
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
      updated[expIndex] = { ...updated[expIndex], responsibilities: [...currentList, ''] }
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

  const handleAddEducation = () => {
    setFormData((prev) => ({
      ...prev,
      education_json: [
        { institution: '', degree: '', year: '', grade: '' },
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

  const handleAddProject = () => {
    setFormData((prev) => ({
      ...prev,
      projects_json: [
        { title: '', description: '', technologies: [], link: '' },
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

  const handleAddCertification = () => {
    setFormData((prev) => ({
      ...prev,
      certifications_json: [
        { name: '', issuer: '', date: '', link: '' },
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

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSaveProfile()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleSaveProfile])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#E9E5F5] dark:border-violet-400/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
        <p className="text-sm font-medium text-[#6B7280] dark:text-[#A19EB8]">Loading your candidate profile...</p>
      </div>
    )
  }

  const liveCompleteness = calculateProfileCompleteness(formData)
  const score = liveCompleteness.score
  const scoreBadge = liveCompleteness.badge

  return (
    <div className="space-y-7 animate-in fade-in duration-300 pb-16">
      {/* 0. Missing Profile Info Alert Banner */}
      {missingInfoApps.length > 0 && (
        <div className="p-5 sm:p-6 rounded-3xl bg-amber-500/10 border border-amber-500/30 shadow-md space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-[#F59E0B] shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-[#1F2937] dark:text-white">
                  Action Required: Application Paused ({missingInfoApps.length} Pending)
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider">
                  Missing Profile Info
                </span>
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] mt-1 leading-relaxed">
                Our AI Agent scanned the required form fields on the employer portal and detected missing applicant information. Complete the fields below, then resume the automation.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {missingInfoApps.map((app) => {
              const missingList = app.missing_fields || ['Phone Number']
              return (
                <div
                  key={app.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#181528] border border-amber-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs font-semibold text-[#1F2937] dark:text-white">
                      Required for: <span className="text-[#7C3AED] dark:text-[#C4B5FD]">{app.platform || 'Target Job Board'}</span> Application
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs text-[#6B7280] dark:text-[#A19EB8]">Missing fields:</span>
                      {missingList.map((field, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (!field.toLowerCase().includes('resume')) {
                              setActiveTab('personal')
                            }
                          }}
                          className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/25 cursor-pointer hover:bg-rose-500/20 transition-colors"
                        >
                          {field}
                        </button>
                      ))}
                      {missingList.some((f) => f.toLowerCase().includes('resume')) && (
                        <Link
                          to="/dashboard/resume"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] border border-[#7C3AED]/25 hover:bg-[#E9D5FF] transition-colors"
                        >
                          <span>Go to Resumes Page</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMissingApp(app)
                        setIsMissingModalOpen(true)
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Fill Missing Data</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleResumeApplication(app.id)}
                      disabled={resumingAppId === app.id}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#F3E8FF] dark:bg-[#241F3D] hover:bg-[#E9D5FF] text-[#7C3AED] dark:text-[#C4B5FD] font-semibold text-xs transition-all cursor-pointer shrink-0 disabled:opacity-50"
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

      {/* 1. Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] dark:text-white tracking-tight">
            Profile
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
            Manage your personal details, extracted resume sections, and job preferences.
          </p>
        </div>

        <button
          type="button"
          id="save-profile-btn"
          onClick={handleSaveProfile}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-sm font-semibold shadow-md shadow-violet-600/25 transition-all duration-200 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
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

      {/* 2. 2-Card Summary Header (Matching Infographic Bottom-Left) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Identity Card */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-6 violet-card-shadow flex flex-col justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-18 h-18 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#A855F7] flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-violet-600/25 shrink-0">
              {formData.full_name ? formData.full_name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-extrabold text-[#1F2937] dark:text-white truncate">
                  {formData.full_name || 'Candidate Name'}
                </h2>
                {isDirty && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 animate-pulse">
                    Unsaved
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] truncate mt-0.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{formData.email || 'Add email'}</span>
              </p>
              <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${scoreBadge.color}`}>
                {scoreBadge.label}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15">
            <div>
              <div className="text-xs text-[#6B7280] dark:text-[#A19EB8] font-medium">Profile Completeness</div>
              <div className="text-lg font-black text-[#1F2937] dark:text-white">{score}%</div>
            </div>
            <div className="w-12 h-12 relative flex items-center justify-center shrink-0">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
                <path
                  className="text-[#E9E5F5] dark:text-[#241F3D]"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#7C3AED] dark:text-[#8B5CF6] transition-all duration-700 stroke-current"
                  strokeDasharray={`${score}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <Sparkles className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] absolute" />
            </div>
          </div>
        </div>

        {/* Right Quick Preferences & Overview Card */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-6 violet-card-shadow flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#1F2937] dark:text-white">
              Job Preferences &amp; Snapshot
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('personal')}
              className="text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline cursor-pointer"
            >
              Edit Details
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15 flex items-start gap-2.5">
              <Briefcase className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-bold text-[#1F2937] dark:text-white">Preferred Roles</div>
                <p className="text-[#6B7280] dark:text-[#A19EB8] mt-0.5 line-clamp-2">
                  {formData.job_categories.length > 0
                    ? formData.job_categories.join(', ')
                    : 'Not specified yet'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15 flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-bold text-[#1F2937] dark:text-white">Location</div>
                <p className="text-[#6B7280] dark:text-[#A19EB8] mt-0.5 truncate">
                  {formData.location || 'Any City / Remote'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-bold text-[#1F2937] dark:text-white">Headline</div>
                <p className="text-[#6B7280] dark:text-[#A19EB8] mt-0.5 truncate">
                  {formData.headline || 'Add professional headline'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/15 flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-bold text-[#1F2937] dark:text-white">Experience Level</div>
                <p className="text-[#6B7280] dark:text-[#A19EB8] mt-0.5">
                  {formData.experience_years > 0
                    ? `${formData.experience_years} ${formData.experience_years === 1 ? 'Year' : 'Years'}`
                    : 'Fresher (0 Years)'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Tab Navigation Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 p-2 violet-card-shadow">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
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
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white shadow-md shadow-violet-600/20'
                    : 'text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D]/70'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD]'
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

      {/* 4. Main Tab Content */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* TAB 1: Personal & Roles */}
        {activeTab === 'personal' && (
          <div className={`${SECTION_CARD_CLASS} space-y-7`}>
            <div className="border-b border-[#E9E5F5] dark:border-violet-400/15 pb-4">
              <h2 className="text-xl font-bold text-[#1F2937] dark:text-white flex items-center gap-2.5">
                <User className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
                <span>Personal &amp; Contact Details</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
                These contact details are auto-filled by Gemini AI from your resume and used for employer applications.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="full_name" className={LABEL_CLASS}>Full Legal Name *</label>
                <input
                  id="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => handleChange('full_name', e.target.value)}
                  placeholder="e.g. Alex Developer"
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="headline" className={LABEL_CLASS}>Target Headline / Professional Title *</label>
                <input
                  id="headline"
                  type="text"
                  value={formData.headline}
                  onChange={(e) => handleChange('headline', e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="email" className={LABEL_CLASS}>Email Address *</label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="applicant@example.com"
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="phone" className={LABEL_CLASS}>Phone Number</label>
                <input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="location" className={LABEL_CLASS}>Location (City, Country)</label>
                <input
                  id="location"
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="Bengaluru, India or Remote"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="experience_years" className={LABEL_CLASS}>Total Professional Experience (Years)</label>
                <input
                  id="experience_years"
                  type="number"
                  min="0"
                  max="50"
                  value={formData.experience_years}
                  onChange={(e) => handleChange('experience_years', e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              {/* Target Job Categories / Roles */}
              <div className="md:col-span-2 pt-6 border-t border-[#E9E5F5] dark:border-violet-400/15 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[#1F2937] dark:text-white flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
                      <span>Target Job Roles &amp; Categories</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1 leading-relaxed">
                      Specify up to 5 job titles or specializations. AppliBot prioritizes these roles for auto-matching and applications.
                    </p>
                  </div>
                  <div className="shrink-0 self-start sm:self-auto">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono border ${
                        formData.job_categories.length >= 5
                          ? 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300'
                          : 'bg-[#F3E8FF] dark:bg-[#241F3D] border-[#7C3AED]/25 text-[#7C3AED] dark:text-[#C4B5FD]'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${formData.job_categories.length >= 5 ? 'bg-amber-500' : 'bg-[#7C3AED] animate-pulse'}`} />
                      <span>{formData.job_categories.length} / 5 Roles Selected</span>
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <div className="relative flex-1">
                    <Briefcase className="w-4 h-4 text-[#9CA3AF] dark:text-[#A19EB8] absolute left-3.5 top-3.5 pointer-events-none" />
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
                      className={`${INPUT_CLASS} pl-10 disabled:opacity-50 disabled:cursor-not-allowed`}
                    />
                  </div>
                  <button
                    type="button"
                    id="add-role-btn"
                    onClick={() => handleAddRole()}
                    disabled={formData.job_categories.length >= 5 || !roleInput.trim()}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-violet-600/20 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Role</span>
                  </button>
                </div>

                {formData.job_categories.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {formData.job_categories.map((role) => (
                      <span
                        key={role}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/25 text-[#6D28D9] dark:text-[#C4B5FD] transition"
                      >
                        <Briefcase className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
                        <span>{role}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveRole(role)}
                          className="text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-500 p-0.5 rounded transition text-sm leading-none ml-0.5 cursor-pointer"
                          aria-label={`Remove ${role}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-dashed border-[#E9E5F5] dark:border-violet-400/20 text-xs text-[#6B7280] dark:text-[#A19EB8] italic">
                    No target roles selected yet. Add up to 5 target roles above or click from suggestions below.
                  </div>
                )}

                {formData.job_categories.length < 5 && (
                  <div className="pt-2 space-y-2">
                    <span className="block text-xs font-semibold text-[#6B7280] dark:text-[#A19EB8] uppercase tracking-wider">
                      Suggested Roles (Click to Add)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {COMMON_JOB_ROLE_SUGGESTIONS.filter((r) => !formData.job_categories.includes(r)).map((suggestedRole) => (
                        <button
                          key={suggestedRole}
                          type="button"
                          onClick={() => handleAddRole(suggestedRole)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] hover:border-[#7C3AED]/50 hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition cursor-pointer"
                        >
                          <Plus className="w-3 h-3 text-[#7C3AED] dark:text-[#A78BFA]" />
                          <span>{suggestedRole}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Social & Professional Links */}
            <div className="pt-6 border-t border-[#E9E5F5] dark:border-violet-400/15">
              <h3 className="text-base sm:text-lg font-bold text-[#1F2937] dark:text-white mb-4">
                Professional &amp; Social Links
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="website" className="block text-xs font-medium text-[#6B7280] dark:text-[#A19EB8] mb-1">
                    Portfolio / Personal Website
                  </label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-[#9CA3AF] dark:text-[#A19EB8] absolute left-3.5 top-3" />
                    <input
                      id="website"
                      type="url"
                      value={formData.website}
                      onChange={(e) => handleChange('website', e.target.value)}
                      placeholder="https://portfolio.dev"
                      className={`${INPUT_CLASS} pl-10 text-xs`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="linkedin_url" className="block text-xs font-medium text-[#6B7280] dark:text-[#A19EB8] mb-1">
                    LinkedIn Profile URL
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-3 text-[#9CA3AF] dark:text-[#A19EB8]">
                      <LinkedInIcon />
                    </div>
                    <input
                      id="linkedin_url"
                      type="url"
                      value={formData.linkedin_url}
                      onChange={(e) => handleChange('linkedin_url', e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className={`${INPUT_CLASS} pl-10 text-xs`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="github_url" className="block text-xs font-medium text-[#6B7280] dark:text-[#A19EB8] mb-1">
                    GitHub Profile URL
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-3 text-[#9CA3AF] dark:text-[#A19EB8]">
                      <GitHubIcon />
                    </div>
                    <input
                      id="github_url"
                      type="url"
                      value={formData.github_url}
                      onChange={(e) => handleChange('github_url', e.target.value)}
                      placeholder="https://github.com/username"
                      className={`${INPUT_CLASS} pl-10 text-xs`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Summary */}
        {activeTab === 'summary' && (
          <div className={`${SECTION_CARD_CLASS} space-y-6`}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#1F2937] dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
                  <span>Professional Summary</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
                  Synthesized by Google Gemini AI from your resume. Used to highlight your profile overview.
                </p>
              </div>
              <span className="text-xs text-[#6B7280] dark:text-[#A19EB8] font-mono">
                {formData.summary?.length || 0} characters
              </span>
            </div>

            <textarea
              id="summary-textarea"
              aria-label="Professional Summary"
              rows={6}
              value={formData.summary}
              onChange={(e) => handleChange('summary', e.target.value)}
              placeholder="Write or review your professional summary..."
              className="w-full p-4 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] text-sm leading-relaxed focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/25 outline-none transition resize-y"
            />

            <div className="p-4 rounded-2xl bg-[#F3E8FF]/70 dark:bg-[#241F3D] border border-[#7C3AED]/20 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" />
              <div className="text-xs text-[#1F2937] dark:text-[#F8F7FF] leading-relaxed">
                <span className="font-bold text-[#7C3AED] dark:text-[#C4B5FD]">Pro Tip for Auto-Apply:</span> A concise summary of 3–5 sentences highlighting your core technology stack, years of experience, and quantifiable achievements increases recruiter match rates by up to 40%.
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Skills & Tech */}
        {activeTab === 'skills' && (
          <div className={`${SECTION_CARD_CLASS} space-y-6`}>
            <div>
              <h2 className="text-xl font-bold text-[#1F2937] dark:text-white flex items-center gap-2">
                <Tag className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
                <span>Skills &amp; Technical Competencies</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
                Extracted technical skills and competencies used by the ATS matching engine. Add or remove skills as needed.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                id="skill-input"
                aria-label="Add technical skill"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddSkill()
                  }
                }}
                placeholder="Type a skill and press Enter (e.g. Next.js, Docker, Kubernetes)..."
                className={`flex-1 ${INPUT_CLASS}`}
              />
              <button
                type="button"
                id="add-skill-btn"
                onClick={() => handleAddSkill()}
                disabled={!skillInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-sm font-semibold transition cursor-pointer flex items-center gap-1.5 disabled:opacity-40 shadow-md shadow-violet-600/20"
              >
                <Plus className="w-4 h-4" />
                <span>Add Skill</span>
              </button>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#6B7280] dark:text-[#A19EB8] uppercase tracking-wider">
                Current Extracted Skills ({formData.skills.length})
              </span>
              <div className="flex flex-wrap gap-2 min-h-[50px] p-4 rounded-2xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/18">
                {formData.skills.length === 0 ? (
                  <p className="text-xs text-[#6B7280] dark:text-[#A19EB8] italic">
                    No skills added yet. Type a skill above or click from suggestions below.
                  </p>
                ) : (
                  formData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F3E8FF] dark:bg-[#241F3D] border border-[#7C3AED]/20 text-[#6D28D9] dark:text-[#C4B5FD] transition"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-500 p-0.5 rounded cursor-pointer transition"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="block text-xs font-semibold text-[#6B7280] dark:text-[#A19EB8] uppercase tracking-wider">
                Suggested High-Demand Tech Skills
              </span>
              <div className="flex flex-wrap gap-2">
                {COMMON_SKILLS_SUGGESTIONS.filter((s) => !formData.skills.includes(s)).map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleAddSkill(suggestion)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] hover:border-[#7C3AED]/45 hover:bg-[#F3E8FF]/60 dark:hover:bg-[#241F3D] transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-[#7C3AED] dark:text-[#A78BFA]" />
                    <span>{suggestion}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Work Experience */}
        {activeTab === 'experience' && (
          <div className={`${SECTION_CARD_CLASS} space-y-6`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#1F2937] dark:text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
                  <span>Work Experience</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
                  Structured career history with company names, positions, duration, and bullet points.
                </p>
              </div>

              <button
                type="button"
                id="add-experience-btn"
                onClick={handleAddExperience}
                className={ADD_SECTION_BTN_CLASS}
              >
                <Plus className="w-4 h-4" />
                <span>Add Position</span>
              </button>
            </div>

            {formData.experience_json.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-[#E9E5F5] dark:border-violet-400/20 rounded-2xl">
                <Briefcase className="w-8 h-8 text-[#9CA3AF] dark:text-[#A19EB8] mx-auto mb-2 opacity-70" />
                <p className="text-sm font-medium text-[#6B7280] dark:text-[#A19EB8]">No work experience entries recorded yet.</p>
                <button
                  type="button"
                  onClick={handleAddExperience}
                  className="mt-3 text-xs text-[#7C3AED] dark:text-[#A78BFA] font-semibold hover:underline cursor-pointer"
                >
                  + Add your first position
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {formData.experience_json.map((exp, expIdx) => (
                  <div key={expIdx} className={INNER_CARD_CLASS}>
                    <div className="flex items-center justify-between pb-3 border-b border-[#E9E5F5] dark:border-violet-400/15">
                      <span className="text-xs font-bold text-[#7C3AED] dark:text-[#A78BFA] uppercase tracking-wider">
                        Position #{expIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveExperience(expIdx)}
                        className="text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-500 transition p-1 rounded cursor-pointer"
                        aria-label="Remove position"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={SUB_LABEL_CLASS}>Job Title *</label>
                        <input
                          type="text"
                          value={exp.title || ''}
                          onChange={(e) => handleUpdateExperience(expIdx, 'title', e.target.value)}
                          placeholder="e.g. Lead Software Engineer"
                          className={SUB_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={SUB_LABEL_CLASS}>Company Name *</label>
                        <input
                          type="text"
                          value={exp.company || ''}
                          onChange={(e) => handleUpdateExperience(expIdx, 'company', e.target.value)}
                          placeholder="e.g. Acme Corp"
                          className={SUB_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={SUB_LABEL_CLASS}>Duration (Start - End)</label>
                        <input
                          type="text"
                          value={exp.duration || ''}
                          onChange={(e) => handleUpdateExperience(expIdx, 'duration', e.target.value)}
                          placeholder="e.g. Jun 2021 - Present"
                          className={SUB_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={SUB_LABEL_CLASS}>Location / Remote Status</label>
                        <input
                          type="text"
                          value={exp.location || ''}
                          onChange={(e) => handleUpdateExperience(expIdx, 'location', e.target.value)}
                          placeholder="e.g. Bengaluru / Remote"
                          className={SUB_INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="pt-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="block text-xs font-semibold text-[#6B7280] dark:text-[#A19EB8]">
                          Responsibilities &amp; Achievements
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddResponsibility(expIdx)}
                          className="text-[11px] text-[#7C3AED] dark:text-[#A78BFA] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add Bullet Point
                        </button>
                      </div>

                      <div className="space-y-2">
                        {(exp.responsibilities || []).map((bullet, bulletIdx) => (
                          <div key={bulletIdx} className="flex items-start gap-2">
                            <span className="text-[#7C3AED] dark:text-[#A78BFA] mt-2 text-xs">•</span>
                            <textarea
                              rows={2}
                              value={bullet}
                              onChange={(e) => handleUpdateResponsibility(expIdx, bulletIdx, e.target.value)}
                              placeholder="Describe your achievements, technical impact, metrics, or responsibilities..."
                              className={`flex-1 ${SUB_INPUT_CLASS} leading-relaxed resize-y`}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveResponsibility(expIdx, bulletIdx)}
                              aria-label="Remove bullet"
                              className="text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-500 mt-2 transition cursor-pointer p-0.5"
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
          <div className={`${SECTION_CARD_CLASS} space-y-6`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#1F2937] dark:text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
                  <span>Education Details</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
                  Degrees, diplomas, educational institutions, graduation years, and academic standing.
                </p>
              </div>

              <button
                type="button"
                id="add-education-btn"
                onClick={handleAddEducation}
                className={ADD_SECTION_BTN_CLASS}
              >
                <Plus className="w-4 h-4" />
                <span>Add Education</span>
              </button>
            </div>

            {formData.education_json.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-[#E9E5F5] dark:border-violet-400/20 rounded-2xl">
                <GraduationCap className="w-8 h-8 text-[#9CA3AF] dark:text-[#A19EB8] mx-auto mb-2 opacity-70" />
                <p className="text-sm font-medium text-[#6B7280] dark:text-[#A19EB8]">No education entries recorded yet.</p>
                <button
                  type="button"
                  onClick={handleAddEducation}
                  className="mt-3 text-xs text-[#7C3AED] dark:text-[#A78BFA] font-semibold hover:underline cursor-pointer"
                >
                  + Add education entry
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.education_json.map((edu, eduIdx) => (
                  <div key={eduIdx} className={INNER_CARD_CLASS}>
                    <div className="flex items-center justify-between pb-3 border-b border-[#E9E5F5] dark:border-violet-400/15">
                      <span className="text-xs font-bold text-[#7C3AED] dark:text-[#A78BFA] uppercase tracking-wider">
                        Education #{eduIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEducation(eduIdx)}
                        className="text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-500 transition p-1 rounded cursor-pointer"
                        aria-label="Remove education"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={SUB_LABEL_CLASS}>Institution / University *</label>
                        <input
                          type="text"
                          value={edu.institution || ''}
                          onChange={(e) => handleUpdateEducation(eduIdx, 'institution', e.target.value)}
                          placeholder="e.g. University of California, Berkeley"
                          className={SUB_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={SUB_LABEL_CLASS}>Degree / Major *</label>
                        <input
                          type="text"
                          value={edu.degree || ''}
                          onChange={(e) => handleUpdateEducation(eduIdx, 'degree', e.target.value)}
                          placeholder="e.g. B.S. in Computer Science"
                          className={SUB_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={SUB_LABEL_CLASS}>Graduation Year / Duration</label>
                        <input
                          type="text"
                          value={edu.year || ''}
                          onChange={(e) => handleUpdateEducation(eduIdx, 'year', e.target.value)}
                          placeholder="e.g. 2024"
                          className={SUB_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label className={SUB_LABEL_CLASS}>Grade / GPA / Standing</label>
                        <input
                          type="text"
                          value={edu.grade || ''}
                          onChange={(e) => handleUpdateEducation(eduIdx, 'grade', e.target.value)}
                          placeholder="e.g. 3.8 / 4.0 or First Class"
                          className={SUB_INPUT_CLASS}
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
            <div className={`${SECTION_CARD_CLASS} space-y-6`}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#1F2937] dark:text-white flex items-center gap-2">
                    <FolderGit2 className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
                    <span>Key Projects</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
                    Showcase noteworthy technical work, applications, research, or open-source repositories.
                  </p>
                </div>

                <button
                  type="button"
                  id="add-project-btn"
                  onClick={handleAddProject}
                  className={ADD_SECTION_BTN_CLASS}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>

              {formData.projects_json.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-[#E9E5F5] dark:border-violet-400/20 rounded-2xl">
                  <FolderGit2 className="w-7 h-7 text-[#9CA3AF] dark:text-[#A19EB8] mx-auto mb-2 opacity-70" />
                  <p className="text-sm font-medium text-[#6B7280] dark:text-[#A19EB8]">No projects added yet.</p>
                  <button
                    type="button"
                    onClick={handleAddProject}
                    className="mt-2 text-xs text-[#7C3AED] dark:text-[#A78BFA] font-semibold hover:underline cursor-pointer"
                  >
                    + Add a project
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.projects_json.map((proj, projIdx) => (
                    <div key={projIdx} className={INNER_CARD_CLASS}>
                      <div className="flex items-center justify-between pb-2 border-b border-[#E9E5F5] dark:border-violet-400/15">
                        <span className="text-xs font-bold text-[#7C3AED] dark:text-[#A78BFA] uppercase tracking-wider">
                          Project #{projIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveProject(projIdx)}
                          aria-label="Remove project"
                          className="text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-500 transition p-1 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={SUB_LABEL_CLASS}>Project Title *</label>
                          <input
                            type="text"
                            value={proj.title || ''}
                            onChange={(e) => handleUpdateProject(projIdx, 'title', e.target.value)}
                            placeholder="e.g. AI Autonomous Job Application Agent"
                            className={SUB_INPUT_CLASS}
                          />
                        </div>

                        <div>
                          <label className={SUB_LABEL_CLASS}>Live Demo / Repository URL</label>
                          <input
                            type="url"
                            value={proj.link || proj.url || ''}
                            onChange={(e) => handleUpdateProject(projIdx, 'link', e.target.value)}
                            placeholder="https://github.com/..."
                            className={SUB_INPUT_CLASS}
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className={SUB_LABEL_CLASS}>Description &amp; Impact</label>
                          <textarea
                            rows={2}
                            value={proj.description || ''}
                            onChange={(e) => handleUpdateProject(projIdx, 'description', e.target.value)}
                            placeholder="Explain the problem solved, architecture, and impact..."
                            className={`${SUB_INPUT_CLASS} leading-relaxed resize-y`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Certifications Sub-section */}
            <div className={`${SECTION_CARD_CLASS} space-y-6`}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#1F2937] dark:text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
                    <span>Certifications &amp; Licenses</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A19EB8] mt-1">
                    Industry certifications from AWS, Google Cloud, Microsoft, or specialized accreditation bodies.
                  </p>
                </div>

                <button
                  type="button"
                  id="add-cert-btn"
                  onClick={handleAddCertification}
                  className={ADD_SECTION_BTN_CLASS}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Certificate</span>
                </button>
              </div>

              {formData.certifications_json.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-[#E9E5F5] dark:border-violet-400/20 rounded-2xl">
                  <Award className="w-7 h-7 text-[#9CA3AF] dark:text-[#A19EB8] mx-auto mb-2 opacity-70" />
                  <p className="text-sm font-medium text-[#6B7280] dark:text-[#A19EB8]">No certifications recorded yet.</p>
                  <button
                    type="button"
                    onClick={handleAddCertification}
                    className="mt-2 text-xs text-[#7C3AED] dark:text-[#A78BFA] font-semibold hover:underline cursor-pointer"
                  >
                    + Add a certification
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.certifications_json.map((cert, certIdx) => (
                    <div key={certIdx} className={INNER_CARD_CLASS}>
                      <div className="flex items-center justify-between pb-2 border-b border-[#E9E5F5] dark:border-violet-400/15">
                        <span className="text-xs font-bold text-[#7C3AED] dark:text-[#A78BFA] uppercase tracking-wider">
                          Certification #{certIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCertification(certIdx)}
                          aria-label="Remove certification"
                          className="text-[#6B7280] dark:text-[#A19EB8] hover:text-rose-500 transition p-1 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={SUB_LABEL_CLASS}>Certificate Name *</label>
                          <input
                            type="text"
                            value={cert.name || ''}
                            onChange={(e) => handleUpdateCertification(certIdx, 'name', e.target.value)}
                            placeholder="e.g. AWS Certified Solutions Architect"
                            className={SUB_INPUT_CLASS}
                          />
                        </div>

                        <div>
                          <label className={SUB_LABEL_CLASS}>Issuing Organization</label>
                          <input
                            type="text"
                            value={cert.issuer || ''}
                            onChange={(e) => handleUpdateCertification(certIdx, 'issuer', e.target.value)}
                            placeholder="e.g. Amazon Web Services"
                            className={SUB_INPUT_CLASS}
                          />
                        </div>

                        <div>
                          <label className={SUB_LABEL_CLASS}>Issue Date / Expiry</label>
                          <input
                            type="text"
                            value={cert.date || ''}
                            onChange={(e) => handleUpdateCertification(certIdx, 'date', e.target.value)}
                            placeholder="e.g. 2024"
                            className={SUB_INPUT_CLASS}
                          />
                        </div>

                        <div>
                          <label className={SUB_LABEL_CLASS}>Credential Link / Verification URL</label>
                          <input
                            type="url"
                            value={cert.link || cert.credential_url || ''}
                            onChange={(e) => handleUpdateCertification(certIdx, 'link', e.target.value)}
                            placeholder="https://..."
                            className={SUB_INPUT_CLASS}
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

        {/* Bottom Sticky Save Action Bar */}
        <div className="sticky bottom-4 z-20 p-4 rounded-2xl bg-white/95 dark:bg-[#181528]/95 border border-[#E9E5F5] dark:border-violet-400/20 shadow-xl backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            {isDirty ? (
              <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>You have unsaved changes. Don&apos;t forget to save.</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>All profile changes are synchronized and up to date.</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <button
              type="button"
              onClick={loadProfile}
              className="px-3.5 py-2 rounded-xl bg-[#F8F7FF] dark:bg-[#241F3D] hover:bg-[#F3E8FF] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-xs font-semibold shadow-md shadow-violet-600/25 transition cursor-pointer flex items-center gap-2 disabled:opacity-50"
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
