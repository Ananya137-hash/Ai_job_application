import React, { useState, useEffect } from 'react'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  Save,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  Loader2,
} from 'lucide-react'
import axios from 'axios'
import { toast } from 'sonner'

function LinkedInIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

function GitHubIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  )
}
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabaseClient'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('personal')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  // Form State
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    headline: '',
    location: '',
    summary: '',
    website: '',
    linkedin_url: '',
    github_url: '',
    skills: [],
    experience_json: [],
    education_json: [],
    projects_json: [],
    certifications_json: [],
    profile_score: 0,
  })

  const [newSkillInput, setNewSkillInput] = useState('')

  // Load profile data into local form state
  useEffect(() => {
    async function loadProfile() {
      if (!user) return
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle()

        if (error) {
          console.error('Error fetching profile:', error)
        } else if (data) {
          setFormData({
            full_name: data.full_name || '',
            email: data.email || user.email || '',
            phone: data.phone || '',
            headline: data.headline || '',
            location: data.location || '',
            summary: data.summary || '',
            website: data.website || '',
            linkedin_url: data.linkedin_url || '',
            github_url: data.github_url || '',
            skills: Array.isArray(data.skills) ? data.skills : [],
            experience_json: Array.isArray(data.experience_json) ? data.experience_json : [],
            education_json: Array.isArray(data.education_json) ? data.education_json : [],
            projects_json: Array.isArray(data.projects_json) ? data.projects_json : [],
            certifications_json: Array.isArray(data.certifications_json) ? data.certifications_json : [],
            profile_score: data.profile_score || 0,
          })
        }
      } catch (err) {
        console.error('Profile load error:', err)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [user])

  // Calculate local profile completeness score
  const calculateCompleteness = () => {
    let score = 0
    if (formData.full_name) score += 10
    if (formData.email) score += 10
    if (formData.phone) score += 5
    if (formData.headline) score += 10
    if (formData.location) score += 5
    if (formData.summary) score += 15
    if (formData.skills?.length >= 3) score += 15
    else if (formData.skills?.length > 0) score += 5
    if (formData.experience_json?.length >= 1) score += 15
    if (formData.education_json?.length >= 1) score += 10
    if (formData.linkedin_url || formData.github_url || formData.website) score += 5
    return Math.min(100, score)
  }

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  // Skills handlers
  const handleAddSkill = (e) => {
    if ((e.key === 'Enter' || e.type === 'click') && newSkillInput.trim()) {
      e.preventDefault()
      const trimmed = newSkillInput.trim()
      if (!formData.skills.includes(trimmed)) {
        setFormData((prev) => ({
          ...prev,
          skills: [...prev.skills, trimmed],
        }))
      }
      setNewSkillInput('')
    }
  }

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }))
  }

  // Experience handlers
  const handleAddExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experience_json: [
        ...prev.experience_json,
        {
          company: '',
          title: '',
          duration: '',
          is_current: false,
          responsibilities: [''],
        },
      ],
    }))
  }

  const handleUpdateExperience = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.experience_json]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, experience_json: updated }
    })
  }

  const handleRemoveExperience = (index) => {
    setFormData((prev) => ({
      ...prev,
      experience_json: prev.experience_json.filter((_, i) => i !== index),
    }))
  }

  const handleAddResponsibilityBullet = (expIndex) => {
    setFormData((prev) => {
      const updated = [...prev.experience_json]
      const bullets = [...(updated[expIndex].responsibilities || []), '']
      updated[expIndex] = { ...updated[expIndex], responsibilities: bullets }
      return { ...prev, experience_json: updated }
    })
  }

  const handleUpdateResponsibilityBullet = (expIndex, bulletIndex, value) => {
    setFormData((prev) => {
      const updated = [...prev.experience_json]
      const bullets = [...(updated[expIndex].responsibilities || [])]
      bullets[bulletIndex] = value
      updated[expIndex] = { ...updated[expIndex], responsibilities: bullets }
      return { ...prev, experience_json: updated }
    })
  }

  const handleRemoveResponsibilityBullet = (expIndex, bulletIndex) => {
    setFormData((prev) => {
      const updated = [...prev.experience_json]
      const bullets = updated[expIndex].responsibilities.filter((_, bi) => bi !== bulletIndex)
      updated[expIndex] = { ...updated[expIndex], responsibilities: bullets }
      return { ...prev, experience_json: updated }
    })
  }

  // Education handlers
  const handleAddEducation = () => {
    setFormData((prev) => ({
      ...prev,
      education_json: [
        ...prev.education_json,
        {
          institution: '',
          degree: '',
          field_of_study: '',
          graduation_year: '',
          gpa: '',
        },
      ],
    }))
  }

  const handleUpdateEducation = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.education_json]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, education_json: updated }
    })
  }

  const handleRemoveEducation = (index) => {
    setFormData((prev) => ({
      ...prev,
      education_json: prev.education_json.filter((_, i) => i !== index),
    }))
  }

  // Projects handlers
  const handleAddProject = () => {
    setFormData((prev) => ({
      ...prev,
      projects_json: [
        ...prev.projects_json,
        {
          name: '',
          description: '',
          technologies: [],
          link: '',
        },
      ],
    }))
  }

  const handleUpdateProject = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.projects_json]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, projects_json: updated }
    })
  }

  const handleRemoveProject = (index) => {
    setFormData((prev) => ({
      ...prev,
      projects_json: prev.projects_json.filter((_, i) => i !== index),
    }))
  }

  // Certifications handlers
  const handleAddCertification = () => {
    setFormData((prev) => ({
      ...prev,
      certifications_json: [
        ...(prev.certifications_json || []),
        {
          name: '',
          issuer: '',
          issue_date: '',
          credential_url: '',
        },
      ],
    }))
  }

  const handleUpdateCertification = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...(prev.certifications_json || [])]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, certifications_json: updated }
    })
  }

  const handleRemoveCertification = (index) => {
    setFormData((prev) => ({
      ...prev,
      certifications_json: (prev.certifications_json || []).filter((_, i) => i !== index),
    }))
  }

  // Save changes to Supabase
  const handleSaveProfile = async () => {
    if (!user) return
    setSaving(true)

    const currentScore = calculateCompleteness()
    const payload = {
      user_id: user.id,
      ...formData,
      profile_score: currentScore,
    }

    try {
      // 1. Try via FastAPI Backend
      const res = await axios.post(`${BACKEND_URL}/api/profile/update`, payload)
      if (res.data.status === 'success') {
        toast.success('Profile saved successfully!')
        await refreshProfile()
      } else {
        throw new Error(res.data.message || 'Save failed')
      }
    } catch (apiErr) {
      console.warn('Backend update failed, attempting direct Supabase upsert:', apiErr)
      try {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: formData.full_name,
            headline: formData.headline,
            location: formData.location,
            phone: formData.phone,
            summary: formData.summary,
            website: formData.website,
            linkedin_url: formData.linkedin_url,
            github_url: formData.github_url,
            skills: formData.skills,
            experience_json: formData.experience_json,
            education_json: formData.education_json,
            projects_json: formData.projects_json,
            certifications_json: formData.certifications_json,
            profile_score: currentScore,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id)

        if (error) throw error

        toast.success('Profile saved successfully!')
        await refreshProfile()
      } catch (dbErr) {
        console.error('Supabase direct update error:', dbErr)
        toast.error('Failed to save profile changes. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        <p className="text-sm text-slate-400">Loading candidate profile...</p>
      </div>
    )
  }

  const score = calculateCompleteness()

  const tabs = [
    { id: 'personal', label: 'Personal & Contact', icon: User },
    { id: 'summary', label: 'Summary', icon: Sparkles },
    { id: 'skills', label: 'Skills & Tech', icon: Wrench },
    { id: 'experience', label: 'Work Experience', icon: Briefcase },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'projects', label: 'Projects & Certs', icon: FolderGit2 },
  ]

  return (
    <div className="space-y-6 w-full animate-in fade-in-50 duration-300 pb-16">
      {/* Top Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">Candidate Profile</h1>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Parsed & Editable</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Review and adjust your auto-populated details. These fields feed directly into automated job applications.
          </p>
        </div>

        {/* Score & Save Button Bar */}
        <div className="flex items-center gap-4 z-10">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Profile Completeness:</span>
              <span className="font-mono text-sm font-bold text-indigo-400">{score}%</span>
            </div>
            <div className="w-36 bg-slate-800 h-2 rounded-full overflow-hidden mt-1 border border-slate-700/60">
              <div
                className="bg-gradient-to-r from-indigo-500 to-violet-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${score}%` }}
              />
            </div>
          </div>

          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/20 transition-all cursor-pointer hover:scale-[1.02]"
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

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800/80 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* TAB CONTENT */}

      {/* 1. PERSONAL INFORMATION */}
      {activeTab === 'personal' && (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-400" />
              <span>Basic Contact & Online Presence</span>
            </h3>
            <span className="text-xs text-slate-500">Auto-extracted from resume</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Full Name</label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => handleInputChange('full_name', e.target.value)}
                placeholder="e.g. Jane Doe"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Professional Headline</label>
              <input
                type="text"
                value={formData.headline}
                onChange={(e) => handleInputChange('headline', e.target.value)}
                placeholder="e.g. Senior Full Stack Engineer • React, Node.js"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="e.g. jane@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="e.g. +1 (555) 234-5678"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Location</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="e.g. San Francisco, CA or Remote"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Portfolio / Personal Website</label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  placeholder="https://yourportfolio.dev"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">LinkedIn Profile URL</label>
              <div className="relative">
                <LinkedInIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="url"
                  value={formData.linkedin_url}
                  onChange={(e) => handleInputChange('linkedin_url', e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">GitHub Profile URL</label>
              <div className="relative">
                <GitHubIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="url"
                  value={formData.github_url}
                  onChange={(e) => handleInputChange('github_url', e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. PROFESSIONAL SUMMARY */}
      {activeTab === 'summary' && (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Professional Summary / Bio</span>
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              {formData.summary?.length || 0} characters
            </span>
          </div>

          <p className="text-xs text-slate-400">
            This paragraph introduces your expertise in automated cover letters and application summaries.
          </p>

          <textarea
            rows={6}
            value={formData.summary}
            onChange={(e) => handleInputChange('summary', e.target.value)}
            placeholder="Write a compelling summary of your career accomplishments, technical specialties, and problem-solving experience..."
            className="w-full p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors leading-relaxed"
          />
        </div>
      )}

      {/* 3. SKILLS & EXPERTISE */}
      {activeTab === 'skills' && (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-cyan-400" />
              <span>Core Skills & Technologies</span>
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              {formData.skills?.length || 0} skills identified
            </span>
          </div>

          {/* Add Skill Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              onKeyDown={handleAddSkill}
              placeholder="Type a skill and press Enter (e.g. React, Python, PostgreSQL, AWS)..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              onClick={handleAddSkill}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>

          {/* Skill Tag Cloud */}
          <div className="flex flex-wrap gap-2 pt-2">
            {formData.skills && formData.skills.length > 0 ? (
              formData.skills.map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium hover:border-indigo-500/40 transition-colors"
                >
                  <span>{skill}</span>
                  <button
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-indigo-400 hover:text-rose-400 transition-colors ml-0.5 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic">
                No skills added yet. Add skills above to improve job matching.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 4. WORK EXPERIENCE */}
      {activeTab === 'experience' && (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
            <div className="space-y-0.5">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-400" />
                <span>Work Experience</span>
              </h3>
              <p className="text-xs text-slate-400">
                Detailed career history used by auto-apply agents to fill job portal forms.
              </p>
            </div>

            <button
              onClick={handleAddExperience}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-xs font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Position</span>
            </button>
          </div>

          {formData.experience_json?.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-slate-800 rounded-2xl space-y-2">
              <Briefcase className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">No work experience listed yet.</p>
              <button
                onClick={handleAddExperience}
                className="text-xs text-indigo-400 hover:underline font-medium"
              >
                + Add your first position
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {formData.experience_json.map((exp, expIdx) => (
                <div
                  key={expIdx}
                  className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4 relative group"
                >
                  <button
                    onClick={() => handleRemoveExperience(expIdx)}
                    className="absolute top-4 right-4 text-slate-500 hover:text-rose-400 p-1 rounded-lg transition-colors cursor-pointer"
                    title="Remove experience"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pr-8">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-400">Job Title</label>
                      <input
                        type="text"
                        value={exp.title || ''}
                        onChange={(e) => handleUpdateExperience(expIdx, 'title', e.target.value)}
                        placeholder="e.g. Senior Software Engineer"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-400">Company Name</label>
                      <input
                        type="text"
                        value={exp.company || ''}
                        onChange={(e) => handleUpdateExperience(expIdx, 'company', e.target.value)}
                        placeholder="e.g. Acme Corp"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-400">Duration</label>
                      <input
                        type="text"
                        value={exp.duration || ''}
                        onChange={(e) => handleUpdateExperience(expIdx, 'duration', e.target.value)}
                        placeholder="e.g. Jun 2022 - Present"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Bullet points for responsibilities */}
                  <div className="space-y-2 pt-2 border-t border-slate-900">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-medium text-slate-400">
                        Key Responsibilities & Bullet Points
                      </label>
                      <button
                        onClick={() => handleAddResponsibilityBullet(expIdx)}
                        className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Bullet Point</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {(exp.responsibilities || []).map((bullet, bulletIdx) => (
                        <div key={bulletIdx} className="flex items-start gap-2">
                          <span className="text-slate-600 mt-2 text-xs">•</span>
                          <textarea
                            rows={2}
                            value={bullet}
                            onChange={(e) =>
                              handleUpdateResponsibilityBullet(expIdx, bulletIdx, e.target.value)
                            }
                            placeholder="Describe your achievement, technologies used, and metrics..."
                            className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 leading-relaxed"
                          />
                          <button
                            onClick={() => handleRemoveResponsibilityBullet(expIdx, bulletIdx)}
                            className="text-slate-600 hover:text-rose-400 p-1 transition-colors mt-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

      {/* 5. EDUCATION */}
      {activeTab === 'education' && (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
            <div className="space-y-0.5">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-cyan-400" />
                <span>Education Information</span>
              </h3>
              <p className="text-xs text-slate-400">Degrees, universities, and graduation years.</p>
            </div>

            <button
              onClick={handleAddEducation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Education</span>
            </button>
          </div>

          {formData.education_json?.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-slate-800 rounded-2xl space-y-2">
              <GraduationCap className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">No education entries added yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {formData.education_json.map((edu, eduIdx) => (
                <div
                  key={eduIdx}
                  className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3 relative"
                >
                  <button
                    onClick={() => handleRemoveEducation(eduIdx)}
                    className="absolute top-4 right-4 text-slate-500 hover:text-rose-400 p-1 rounded-lg transition-colors cursor-pointer"
                    title="Remove education"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pr-8">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-400">
                        Institution / University
                      </label>
                      <input
                        type="text"
                        value={edu.institution || ''}
                        onChange={(e) => handleUpdateEducation(eduIdx, 'institution', e.target.value)}
                        placeholder="e.g. Stanford University"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-400">Degree</label>
                      <input
                        type="text"
                        value={edu.degree || ''}
                        onChange={(e) => handleUpdateEducation(eduIdx, 'degree', e.target.value)}
                        placeholder="e.g. B.S. or M.S."
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-400">
                        Field of Study / Major
                      </label>
                      <input
                        type="text"
                        value={edu.field_of_study || ''}
                        onChange={(e) =>
                          handleUpdateEducation(eduIdx, 'field_of_study', e.target.value)
                        }
                        placeholder="e.g. Computer Science"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-400">Graduation Year</label>
                      <input
                        type="text"
                        value={edu.graduation_year || ''}
                        onChange={(e) =>
                          handleUpdateEducation(eduIdx, 'graduation_year', e.target.value)
                        }
                        placeholder="e.g. 2024"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. PROJECTS & CERTIFICATIONS */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          {/* Projects Card */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-5 backdrop-blur-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/60 pb-4">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-emerald-400" />
                  <span>Featured Projects</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Project titles are extracted from your resume. Complete your project details below.
                </p>
              </div>

              <button
                onClick={handleAddProject}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            {/* Explanatory AI Banner */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-200 text-xs leading-relaxed">
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white block mb-0.5">Project Titles Auto-Captured</span>
                The AI automatically detects your project names from your resume. Please enter your project descriptions, technologies, and repository or demo links manually below to highlight your best work.
              </div>
            </div>

            {(!formData.projects_json || formData.projects_json.length === 0) ? (
              <div className="text-center py-8 border border-dashed border-slate-800 rounded-2xl space-y-2">
                <FolderGit2 className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">No projects added yet.</p>
                <button
                  onClick={handleAddProject}
                  className="text-xs text-emerald-400 hover:underline font-medium"
                >
                  + Add your first project
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.projects_json.map((proj, pIdx) => (
                  <div
                    key={pIdx}
                    className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4 relative group"
                  >
                    <div className="flex items-center justify-between pb-1 border-b border-slate-900">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                          #{pIdx + 1}
                        </span>
                        <span className="text-xs font-semibold text-slate-200 truncate max-w-xs sm:max-w-md">
                          {proj.name || 'Untitled Project'}
                        </span>
                      </div>
                      <button
                        onClick={() => handleRemoveProject(pIdx)}
                        className="text-slate-500 hover:text-rose-400 p-1 rounded-lg transition-colors cursor-pointer"
                        title="Remove project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-400">
                          Project Title <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={proj.name || ''}
                          onChange={(e) => handleUpdateProject(pIdx, 'name', e.target.value)}
                          placeholder="e.g. AI Resume Builder & Job Tracker"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-400">
                          Repository or Live Demo Link
                        </label>
                        <input
                          type="url"
                          value={proj.link || ''}
                          onChange={(e) => handleUpdateProject(pIdx, 'link', e.target.value)}
                          placeholder="https://github.com/username/project or https://liveapp.dev"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-400">
                        Technologies Used (comma separated)
                      </label>
                      <input
                        type="text"
                        value={Array.isArray(proj.technologies) ? proj.technologies.join(', ') : (proj.technologies || '')}
                        onChange={(e) => {
                          const val = e.target.value
                          const list = val.split(',').map(s => s.trimStart())
                          handleUpdateProject(pIdx, 'technologies', list)
                        }}
                        placeholder="e.g. React, Next.js, FastAPI, PostgreSQL, Tailwind CSS"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-medium text-slate-400">
                          Project Description & Impact <span className="text-slate-500">(Enter details manually)</span>
                        </label>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {proj.description?.length || 0} chars
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={proj.description || ''}
                        onChange={(e) => handleUpdateProject(pIdx, 'description', e.target.value)}
                        placeholder="Detail the architecture, key features you implemented, challenges overcome, and results or performance metrics..."
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 leading-relaxed"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Certifications Card */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-5 backdrop-blur-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/60 pb-4">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>Certifications & Licenses</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Credentials, professional licenses, and accredited courses.
                </p>
              </div>

              <button
                onClick={handleAddCertification}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Certification</span>
              </button>
            </div>

            {(!formData.certifications_json || formData.certifications_json.length === 0) ? (
              <div className="text-center py-8 border border-dashed border-slate-800 rounded-2xl space-y-2">
                <Award className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">No certifications listed yet.</p>
                <button
                  onClick={handleAddCertification}
                  className="text-xs text-amber-400 hover:underline font-medium"
                >
                  + Add certification or license
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.certifications_json.map((cert, cIdx) => (
                  <div
                    key={cIdx}
                    className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3 relative group"
                  >
                    <button
                      onClick={() => handleRemoveCertification(cIdx)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-rose-400 p-1 rounded-lg transition-colors cursor-pointer"
                      title="Remove certification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pr-8">
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-400">
                          Certification Title
                        </label>
                        <input
                          type="text"
                          value={cert.name || ''}
                          onChange={(e) => handleUpdateCertification(cIdx, 'name', e.target.value)}
                          placeholder="e.g. AWS Certified Solutions Architect"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-400">
                          Issuing Organization
                        </label>
                        <input
                          type="text"
                          value={cert.issuer || ''}
                          onChange={(e) => handleUpdateCertification(cIdx, 'issuer', e.target.value)}
                          placeholder="e.g. Amazon Web Services, Google, Coursera"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-400">
                          Issue Date
                        </label>
                        <input
                          type="text"
                          value={cert.issue_date || ''}
                          onChange={(e) => handleUpdateCertification(cIdx, 'issue_date', e.target.value)}
                          placeholder="e.g. Sep 2024"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-400">
                          Credential URL / ID
                        </label>
                        <input
                          type="url"
                          value={cert.credential_url || ''}
                          onChange={(e) => handleUpdateCertification(cIdx, 'credential_url', e.target.value)}
                          placeholder="https://credly.com/..."
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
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
    </div>
  )
}
