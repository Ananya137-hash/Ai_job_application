import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'

export default function PagePlaceholder({
  title,
  subtitle,
  icon: Icon = Sparkles,
  badgeText = 'Coming Soon',
  actionLabel,
  actionLink = '/dashboard',
  features = [],
}) {
  return (
    <div className="space-y-6 w-full animate-in fade-in-50 duration-300">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
            {badgeText && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {badgeText}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">{subtitle}</p>}
        </div>

        {actionLabel && (
          <div>
            <Link
              to={actionLink}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-xs font-medium text-slate-200 transition-all duration-200 shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
              <span>{actionLabel}</span>
            </Link>
          </div>
        )}
      </div>

      {/* Main Glassmorphic Empty State Card */}
      <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl flex flex-col items-center justify-center text-center relative overflow-hidden">
        {/* Subtle radial ambient light inside card */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600/5 rounded-full blur-[90px] pointer-events-none" />

        <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-inner">
          <Icon className="w-7 h-7" />
        </div>

        <h3 className="text-base sm:text-lg font-semibold text-slate-200">{title} Workspace</h3>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mt-1.5 mb-6">
          This module is ready for backend integration. Features and live data feeds will be connected in upcoming updates.
        </p>

        {features.length > 0 && (
          <div className="w-full max-w-md pt-4 border-t border-slate-800/70 text-left">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2.5">
              Planned Capabilities:
            </span>
            <div className="grid grid-cols-1 gap-2">
              {features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 text-xs text-slate-300 p-2 rounded-xl bg-slate-950/40 border border-slate-800/60"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
