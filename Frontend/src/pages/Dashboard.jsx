import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabaseClient'
import {
  Sparkles,
  LogOut,
  User,
  Briefcase,
  Send,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Plus,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Search,
  MapPin,
  Clock
} from 'lucide-react'

export default function Dashboard() {
  const { user, profile, signOut, refreshProfile } = useAuth()

  const [applications, setApplications] = useState([])
  const [jobs, setJobs] = useState([])
  const [loadingData, setLoadingData] = useState(true)
  const [isAddingJob, setIsAddingJob] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)

  // Edit profile state
  const [headline, setHeadline] = useState(profile?.headline || '')
  const [location, setLocation] = useState(profile?.location || '')
  const [skillsStr, setSkillsStr] = useState(profile?.skills?.join(', ') || '')
  const [isSavingProfile, setIsSavingProfile] = useState(false)

  // New Job state
  const [newTitle, setNewTitle] = useState('')
  const [newCompany, setNewCompany] = useState('')
  const [newLocation, setNewLocation] = useState('Remote')
  const [newSalary, setNewSalary] = useState('$120,000 - $150,000')

  // Load user data from Supabase
  const loadData = async () => {
    try {
      setLoadingData(true)

      // 1. Fetch user applications
      const { data: appData, error: appError } = await supabase
        .from('applications')
        .select(`
          id,
          status,
          applied_at,
          apply_method,
          notes,
          job:jobs(id, title, company, location, salary, source_platform, job_url)
        `)
        .order('created_at', { ascending: false })

      if (appError) {
        console.warn('Error fetching applications:', appError.message)
      } else {
        setApplications(appData || [])
      }

      // 2. Fetch available jobs
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)

      if (jobError) {
        console.warn('Error fetching jobs:', jobError.message)
      } else {
        setJobs(jobData || [])
      }
    } catch (err) {
      console.error('Data load error:', err)
    } finally {
      setLoadingData(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [user])

  useEffect(() => {
    if (profile) {
      setHeadline(profile.headline || '')
      setLocation(profile.location || '')
      setSkillsStr(profile.skills?.join(', ') || '')
    }
  }, [profile])

  // Save profile updates to Supabase
  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!user) return

    try {
      setIsSavingProfile(true)
      const skillsArray = skillsStr.split(',').map((s) => s.trim()).filter(Boolean)

      const { error } = await supabase
        .from('profiles')
        .update({
          headline,
          location,
          skills: skillsArray,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) throw error

      await refreshProfile()
      setShowProfileModal(false)
    } catch (err) {
      alert('Error updating profile: ' + err.message)
    } finally {
      setIsSavingProfile(false)
    }
  }

  // Quick action: Add a test job & application to Supabase
  const handleAddSampleJob = async (e) => {
    e.preventDefault()
    if (!newTitle.trim() || !newCompany.trim()) return

    try {
      setIsAddingJob(true)

      // 1. Insert job
      const { data: job, error: jobErr } = await supabase
        .from('jobs')
        .insert({
          title: newTitle.trim(),
          company: newCompany.trim(),
          location: newLocation.trim(),
          salary: newSalary.trim(),
          source_platform: 'LinkedIn',
          job_url: 'https://linkedin.com/jobs',
        })
        .select()
        .single()

      if (jobErr) throw jobErr

      // 2. Create application linked to user
      const { error: appErr } = await supabase.from('applications').insert({
        user_id: user.id,
        job_id: job.id,
        status: 'saved',
        apply_method: 'manual',
        notes: 'Target application added via dashboard',
      })

      if (appErr) throw appErr

      // Reset & reload
      setNewTitle('')
      setNewCompany('')
      await loadData()
    } catch (err) {
      alert('Error creating sample job: ' + err.message)
    } finally {
      setIsAddingJob(false)
    }
  }

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Applicant'

  const userAvatar =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col relative selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Background ambient lighting */}
      <div className="absolute top-[-5%] left-1/4 w-[600px] h-[300px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-5%] w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-[130px] pointer-events-none" />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-base tracking-tight">JobHunter AI</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                Dashboard
              </span>
            </div>
          </div>

          {/* Right Header: User Menu & Logout */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Supabase Connected</span>
            </div>

            {/* User Pill */}
            <div className="flex items-center gap-2.5 p-1 sm:pr-3 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300">
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={displayName}
                  className="w-7 h-7 rounded-full object-cover border border-slate-700"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-xs">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="font-medium hidden sm:inline-block max-w-[120px] truncate text-slate-200">
                {displayName}
              </span>
            </div>

            {/* Logout Button */}
            <button
              onClick={() => signOut()}
              title="Sign out"
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-rose-400 text-xs font-medium transition-all duration-200 flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 space-y-8">

        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800/80 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-full bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>Welcome back, {displayName}</span>
              <span className="text-xl">👋</span>
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl">
              Your autonomous job application workflow is connected to your Supabase database (<span className="text-indigo-300 font-mono text-xs">llecitlcvymwiykwskpy</span>).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProfileModal(true)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>Edit Profile</span>
            </button>
            <button
              onClick={loadData}
              disabled={loadingData}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Applications</span>
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{applications.length}</div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Synced</span> with Supabase table
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Active Jobs Available</span>
              <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <Search className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white mt-2">{jobs.length}</div>
            <div className="text-[11px] text-slate-500 mt-1">Available in database catalog</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Interview Stage</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white mt-2">
              {applications.filter((a) => a.status === 'interview').length}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Ready for screening</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Profile Readiness</span>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white mt-2">
              {profile?.profile_score || 85}%
            </div>
            <div className="text-[11px] text-slate-500 mt-1">ATS Optimization score</div>
          </div>
        </div>

        {/* Content Section: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Job Applications Pipeline (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">Your Job Applications</h3>
                  <p className="text-xs text-slate-400">Track application stages, auto-applied submissions, and interviews.</p>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  {applications.length} Tracked
                </span>
              </div>

              {loadingData ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-500 text-xs">
                  <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin mb-2" />
                  <span>Loading applications from Supabase...</span>
                </div>
              ) : applications.length === 0 ? (
                <div className="py-12 px-4 rounded-2xl border border-dashed border-slate-800 text-center">
                  <Briefcase className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-slate-300">No applications yet</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                    Add your first target role below or run the job scanner to automatically populate roles.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-800/60 overflow-hidden">
                  {applications.map((app) => (
                    <div key={app.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-xs text-indigo-400 shrink-0">
                          {app.job?.company?.charAt(0) || 'J'}
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-slate-100">{app.job?.title || 'Software Role'}</h4>
                          <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                            <span>{app.job?.company || 'Company'}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {app.job?.location || 'Remote'}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize ${app.status === 'applied' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                            app.status === 'interview' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}>
                          {app.status}
                        </span>
                        {app.job?.job_url && (
                          <a
                            href={app.job.job_url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Add Target Job Form */}
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl">
              <h3 className="text-base font-bold text-white mb-1">Add Target Job to Pipeline</h3>
              <p className="text-xs text-slate-400 mb-4">
                Test live Supabase database writes by creating a job record and tracking it.
              </p>

              <form onSubmit={handleAddSampleJob} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Job Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Senior Full Stack Engineer"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Company</label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. Stripe, Google, Acme Inc."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Location</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Remote, New York, NY"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Salary Range</label>
                  <input
                    type="text"
                    value={newSalary}
                    onChange={(e) => setNewSalary(e.target.value)}
                    placeholder="e.g. $130,000 - $160,000"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="sm:col-span-2 pt-1">
                  <button
                    type="submit"
                    disabled={isAddingJob}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md shadow-indigo-600/30 disabled:opacity-50"
                  >
                    {isAddingJob ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Save to Supabase Pipeline</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: User Profile Summary (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">Candidate Profile</h3>
                <span className="text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Active
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block mb-0.5">Email</span>
                  <span className="text-xs text-slate-200 font-mono break-all">{user?.email}</span>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block mb-0.5">Headline</span>
                  <span className="text-xs text-slate-200">{profile?.headline || 'Full Stack Engineer / AI Specialist'}</span>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block mb-0.5">Location</span>
                  <span className="text-xs text-slate-200">{profile?.location || 'San Francisco, CA (or Remote)'}</span>
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block mb-1.5">Extracted Skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {profile?.skills && profile.skills.length > 0 ? (
                      profile.skills.map((skill, i) => (
                        <span key={i} className="text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                          {skill}
                        </span>
                      ))
                    ) : (
                      ['React', 'TypeScript', 'Node.js', 'Python', 'Supabase', 'PostgreSQL'].map((s, i) => (
                        <span key={i} className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                          {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block mb-1">Auth Metadata</span>
                  <p className="text-[11px] text-slate-400">
                    Provider: <span className="text-slate-200 capitalize font-medium">{user?.app_metadata?.provider || 'Email'}</span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    User ID: <span className="font-mono text-slate-500 text-[10px]">{user?.id?.slice(0, 16)}...</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/20">
              <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Next Workflow Steps</span>
              </div>
              <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside">
                <li>Upload your PDF resume to extract structured skills.</li>
                <li>Connect Browserbase to run auto-apply scrapers.</li>
                <li>Configure Google OAuth in Supabase for 1-click social logins.</li>
              </ul>
            </div>
          </div>

        </div>

      </main>

      {/* Edit Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-1">Edit Candidate Profile</h3>
            <p className="text-xs text-slate-400 mb-4">
              Updates will be saved directly to the Supabase <code className="text-indigo-300">public.profiles</code> table.
            </p>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Professional Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. San Francisco, CA"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Skills (comma separated)</label>
                <input
                  type="text"
                  value={skillsStr}
                  onChange={(e) => setSkillsStr(e.target.value)}
                  placeholder="React, TypeScript, Python, PostgreSQL"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSavingProfile ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
