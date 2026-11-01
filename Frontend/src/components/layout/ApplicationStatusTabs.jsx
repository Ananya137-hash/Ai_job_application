import React from 'react'
import { NavLink } from 'react-router-dom'
import { Bookmark, Send } from 'lucide-react'

export default function ApplicationStatusTabs({ savedCount, appliedCount }) {
  return (
    <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-[#13315C] border border-[#8DA9C4]/30 dark:border-[#8DA9C4]/20 rounded-2xl shadow-sm">
      <NavLink
        to="/dashboard/applications/saved"
        className={({ isActive }) =>
          `flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
            isActive
              ? 'bg-[#1D4ED8] text-white shadow-md shadow-[#1D4ED8]/25'
              : 'text-[#50657B] dark:text-[#8DA9C4] hover:text-[#0B2545] dark:hover:text-white hover:bg-[#EEF2F7] dark:hover:bg-[#1E3A5F]'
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
              ? 'bg-[#1D4ED8] text-white shadow-md shadow-[#1D4ED8]/25'
              : 'text-[#50657B] dark:text-[#8DA9C4] hover:text-[#0B2545] dark:hover:text-white hover:bg-[#EEF2F7] dark:hover:bg-[#1E3A5F]'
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
