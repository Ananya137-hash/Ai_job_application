import React from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  Briefcase,
  FileText,
  Bookmark,
  Send,
  CreditCard,
  Settings,
  ArrowUpRight,
  Sparkles,
  Zap,
} from 'lucide-react'

export default function Overview() {
  const navigators = [
    {
      title: 'Profile',
      description: 'Candidate background, target job titles, verified skills, and experience.',
      url: '/dashboard/profile',
      icon: User,
      color: 'from-blue-500 to-indigo-600',
      badge: null,
      iconColor: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10 border-indigo-500/20',
    },
    {
      title: 'Browse Jobs',
      description: 'Search, filter, and discover matching opportunities across top job platforms.',
      url: '/dashboard/jobs',
      icon: Briefcase,
      color: 'from-indigo-500 to-violet-600',
      badge: 'Job Search',
      iconColor: 'text-violet-400',
      bgColor: 'bg-violet-500/10 border-violet-500/20',
    },
    {
      title: 'Resume',
      description: 'Upload PDF resumes, review AI-parsed skills, and manage tailored CV versions.',
      url: '/dashboard/resume',
      icon: FileText,
      color: 'from-cyan-500 to-blue-600',
      badge: 'Parser',
      iconColor: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10 border-cyan-500/20',
    },
    {
      title: 'Saved Jobs',
      description: 'Curated list of bookmarked listings ready for review and automated submission.',
      url: '/dashboard/applications/saved',
      icon: Bookmark,
      color: 'from-emerald-500 to-teal-600',
      badge: '12 Saved',
      iconColor: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      title: 'Applied Jobs',
      description: 'Monitor dispatched applications, recruiter responses, and interview schedules.',
      url: '/dashboard/applications/applied',
      icon: Send,
      color: 'from-amber-500 to-orange-600',
      badge: '5 Applied',
      iconColor: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
    },
    {
      title: 'Billing / Credits',
      description: 'Monitor AI application quota (140 / 200 credits remaining) and upgrade plans.',
      url: '/dashboard/billing',
      icon: Zap,
      color: 'from-violet-500 to-fuchsia-600',
      badge: '140/200 Credits',
      iconColor: 'text-fuchsia-400',
      bgColor: 'bg-fuchsia-500/10 border-fuchsia-500/20',
    },
    {
      title: 'Profile Settings',
      description: 'Manage account credentials, OAuth integrations, security, and notification alerts.',
      url: '/dashboard/settings',
      icon: Settings,
      color: 'from-slate-500 to-slate-700',
      badge: null,
      iconColor: 'text-slate-400',
      bgColor: 'bg-slate-500/10 border-slate-500/20',
    },
  ]

  return (
    <div className="space-y-6 w-full animate-in fade-in-50 duration-300">
      {/* Single, Primary Dashboard Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard</h1>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>Workspace Hub</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Welcome to your AI job application command center. Choose a module below to manage your pipeline.
          </p>
        </div>

        {/* High-level quick status pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-400">AI Credits:</span>
          <span className="font-mono text-indigo-400 font-semibold">140 / 200</span>
        </div>
      </div>

      {/* Main Workspace: Utilized with Quick Navigator Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {navigators.map((nav) => {
          const Icon = nav.icon
          return (
            <Link
              key={nav.url}
              to={nav.url}
              className="group p-5 rounded-2xl bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800/80 hover:border-indigo-500/40 backdrop-blur-xl transition-all duration-200 flex flex-col justify-between shadow-sm hover:shadow-indigo-500/5 relative overflow-hidden"
            >
              {/* Subtle top hover line */}
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/0 to-transparent group-hover:via-indigo-500/40 transition-all duration-300" />

              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl ${nav.bgColor} border flex items-center justify-center ${nav.iconColor} group-hover:scale-105 transition-transform duration-200`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  {nav.badge && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700/80">
                      {nav.badge}
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors flex items-center justify-between">
                  <span>{nav.title}</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200" />
                </h3>

                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {nav.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500 group-hover:text-indigo-400 transition-colors">
                <span>Open module</span>
                <span className="font-mono text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
                  Jump →
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
