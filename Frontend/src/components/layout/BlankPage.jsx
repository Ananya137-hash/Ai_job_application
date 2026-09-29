import React from 'react'
import { Sparkles } from 'lucide-react'

export default function BlankPage({
  title,
  subtitle,
  icon: Icon = Sparkles,
  badgeText = 'Ready for Content',
  headerActions = null,
  children = null,
}) {
  return (
    <div className="space-y-6 w-full animate-in fade-in-50 duration-300">
      {/* Top Banner / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
            {badgeText && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {badgeText}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">{subtitle}</p>
          )}
        </div>

        {headerActions && (
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {headerActions}
          </div>
        )}
      </div>

      {/* Clean, Modern Blank Canvas Container */}
      {children || (
        <div className="min-h-[460px] rounded-3xl bg-slate-900/40 border border-dashed border-slate-800/80 backdrop-blur-xl flex flex-col items-center justify-center p-8 sm:p-12 text-center relative overflow-hidden group">
          {/* Subtle ambient glow in center */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />

          {/* Minimalist Icon Pill */}
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-sm group-hover:scale-105 transition-transform duration-300">
            <Icon className="w-7 h-7" />
          </div>

          <p className="text-xs sm:text-sm text-slate-400 max-w-md mt-2 leading-relaxed">
            This module is ready for implementation. Content and interactive tools will be added here.
          </p>

          <div className="mt-6 flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            <span>Blank Canvas Active</span>
          </div>
        </div>
      )}
    </div>
  )
}
