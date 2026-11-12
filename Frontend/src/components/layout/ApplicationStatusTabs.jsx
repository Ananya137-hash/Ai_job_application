import { NavLink } from 'react-router-dom'
import { Bookmark, Send } from 'lucide-react'

export default function ApplicationStatusTabs({ savedCount, appliedCount }) {
  return (
    <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/20 rounded-2xl shadow-xs">
      <NavLink
        to="/dashboard/applications/saved"
        className={({ isActive }) =>
          `flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
            isActive
              ? 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white shadow-md shadow-violet-600/25'
              : 'text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D]'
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
              ? 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white shadow-md shadow-violet-600/25'
              : 'text-[#6B7280] dark:text-[#A19EB8] hover:text-[#1F2937] dark:hover:text-white hover:bg-[#F3F0FF] dark:hover:bg-[#241F3D]'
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
