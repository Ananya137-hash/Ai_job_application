import React from 'react'
import { NavLink } from 'react-router-dom'
import { Bookmark, Send } from 'lucide-react'

export default function ApplicationStatusTabs({ savedCount, appliedCount }) {
  return (
    <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 border border-slate-800/90 rounded-2xl backdrop-blur-xl">
      <NavLink
        to="/dashboard/applications/saved"
        className={({ isActive }) =>
          `flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
            isActive
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`
        }
      >
        <Bookmark className="w-3.5 h-3.5" />
        <span>Saved Jobs</span>
        {savedCount !== undefined && (
          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white/20 text-white font-mono">
            {savedCount}
          </span>
        )}
      </NavLink>

      <NavLink
        to="/dashboard/applications/applied"
        className={({ isActive }) =>
          `flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
            isActive
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`
        }
      >
        <Send className="w-3.5 h-3.5" />
        <span>Applied Jobs</span>
        {appliedCount !== undefined && (
          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white/20 text-white font-mono">
            {appliedCount}
          </span>
        )}
      </NavLink>
    </div>
  )
}
