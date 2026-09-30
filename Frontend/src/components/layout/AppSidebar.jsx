import React, { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useSidebar } from '../ui/sidebar'
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
} from '../ui/sidebar'
import { Tooltip, TooltipTrigger, TooltipContent } from '../ui/tooltip'
import {
  Bot,
  LayoutDashboard,
  User,
  Search,
  Briefcase,
  FileText,
  Bookmark,
  Send,
  CreditCard,
  Settings,
  LogOut,
  Zap,
  ArrowUpRight,
  FolderKanban,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'

export default function AppSidebar() {
  const { user, profile, signOut } = useAuth()
  const { state, toggleSidebar, isMobile, setOpenMobile } = useSidebar()
  const location = useLocation()
  const navigate = useNavigate()

  const isCollapsed = state === 'collapsed'
  const [searchQuery, setSearchQuery] = useState('')
  const [appStatusExpanded, setAppStatusExpanded] = useState(true)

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

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  // Handle quick job search submission from the sidebar
  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/dashboard/jobs?q=${encodeURIComponent(searchQuery.trim())}`)
      handleLinkClick()
    } else {
      navigate('/dashboard/jobs')
      handleLinkClick()
    }
  }

  // Active state checkers
  const isDashboardActive = location.pathname === '/dashboard'
  const isProfileActive = location.pathname === '/dashboard/profile'
  const isJobsActive = location.pathname === '/dashboard/jobs'
  const isResumeActive = location.pathname === '/dashboard/resume'
  const isApplicationsActive = location.pathname.startsWith('/dashboard/applications')
  const isSavedJobsActive = location.pathname === '/dashboard/applications/saved'
  const isAppliedJobsActive = location.pathname === '/dashboard/applications/applied'
  const isBillingActive = location.pathname === '/dashboard/billing'
  const isSettingsActive = location.pathname === '/dashboard/settings'

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-slate-800/80 bg-slate-950/95 backdrop-blur-2xl text-slate-100 transition-all duration-300"
    >
      {/* 1. Header: Logo & Branding */}
      <SidebarHeader className="border-b border-slate-800/60 p-3">
        <Link
          to="/dashboard"
          onClick={handleLinkClick}
          className="flex items-center gap-3 overflow-hidden group focus:outline-none"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-600/30 shrink-0 transition-transform duration-200 group-hover:scale-105">
            <Bot className="w-5 h-5" />
          </div>

          {!isCollapsed && (
            <div className="flex flex-col min-w-0 transition-opacity duration-200">
              <span className="font-bold text-white text-base tracking-tight truncate leading-none">
                AppliBot
              </span>
              <span className="text-[10px] text-slate-400 font-medium tracking-wide mt-1 truncate">
                AI Job Application
              </span>
            </div>
          )}
        </Link>
      </SidebarHeader>

      {/* 2. Main Navigation Content */}
      <SidebarContent className="px-2 py-4 space-y-4 overflow-y-auto overflow-x-hidden">
        
        {/* OPTION 1: Dashboard (to back again) */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard"
                end
                onClick={handleLinkClick}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isDashboardActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <LayoutDashboard
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isDashboardActive ? 'text-indigo-400' : 'group-hover:scale-110'
                  }`}
                />
                {!isCollapsed && <span className="truncate">Dashboard</span>}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Dashboard (Home)
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* OPTION 2: Profile */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard/profile"
                onClick={handleLinkClick}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isProfileActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <User
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isProfileActive ? 'text-indigo-400' : 'group-hover:scale-110'
                  }`}
                />
                {!isCollapsed && <span className="truncate">Profile</span>}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Profile
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* OPTION 3: Search Bar / Browse Jobs */}
        <div className="space-y-1.5">
          {!isCollapsed ? (
            <div className="space-y-1.5">
              {/* Interactive Search Bar Input */}
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-800/80 rounded-xl pl-8 pr-7 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/80 focus:border-indigo-500/80 transition-all"
                />
                <button
                  type="submit"
                  title="Search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 hover:text-indigo-400 font-mono"
                >
                  ↵
                </button>
              </form>

              {/* Browse Jobs Navigation Link */}
              <NavLink
                to="/dashboard/jobs"
                onClick={handleLinkClick}
                className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isJobsActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Briefcase
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isJobsActive ? 'text-indigo-400' : 'group-hover:scale-110'
                    }`}
                  />
                  <span className="truncate">Browse Jobs</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-slate-800/80 text-slate-400 group-hover:text-slate-300">
                  Browse
                </span>
              </NavLink>
            </div>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <NavLink
                  to="/dashboard/jobs"
                  onClick={handleLinkClick}
                  className={`flex items-center justify-center size-10 mx-auto rounded-xl text-xs font-medium transition-all duration-200 group ${
                    isJobsActive
                      ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                  }`}
                >
                  <Search
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isJobsActive ? 'text-indigo-400' : 'group-hover:scale-110'
                    }`}
                  />
                </NavLink>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                Search / Browse Jobs
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        {/* OPTION 4: Resume */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard/resume"
                onClick={handleLinkClick}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isResumeActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <FileText
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isResumeActive ? 'text-indigo-400' : 'group-hover:scale-110'
                  }`}
                />
                {!isCollapsed && <span className="truncate">Resume</span>}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Resume
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* OPTION 5: Application Status (to navigate saved jobs to applied jobs) */}
        <div className="space-y-1 pt-2 border-t border-slate-800/60">
          {!isCollapsed ? (
            <div className="space-y-1">
              {/* Application Status Header with toggle */}
              <div className="flex items-center justify-between px-3 py-1.5">
                <Link
                  to="/dashboard/applications"
                  onClick={handleLinkClick}
                  className={`flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                    isApplicationsActive ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FolderKanban className="w-3.5 h-3.5" />
                  <span>Application Status</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setAppStatusExpanded(!appStatusExpanded)}
                  className="text-slate-500 hover:text-slate-300 p-0.5 rounded cursor-pointer"
                  title="Toggle section"
                >
                  {appStatusExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* Sub-items: Saved Jobs & Applied Jobs */}
              {appStatusExpanded && (
                <div className="space-y-1 pl-1.5">
                  {/* Saved Jobs */}
                  <NavLink
                    to="/dashboard/applications/saved"
                    onClick={handleLinkClick}
                    className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                      isSavedJobsActive
                        ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Bookmark
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                          isSavedJobsActive ? 'text-indigo-400' : 'group-hover:scale-110'
                        }`}
                      />
                      <span className="truncate">Saved Jobs</span>
                    </div>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                        isSavedJobsActive
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : 'bg-slate-800/90 text-slate-400 group-hover:text-slate-300'
                      }`}
                    >
                      12
                    </span>
                  </NavLink>

                  {/* Applied Jobs */}
                  <NavLink
                    to="/dashboard/applications/applied"
                    onClick={handleLinkClick}
                    className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                      isAppliedJobsActive
                        ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Send
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                          isAppliedJobsActive ? 'text-indigo-400' : 'group-hover:scale-110'
                        }`}
                      />
                      <span className="truncate">Applied Jobs</span>
                    </div>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                        isAppliedJobsActive
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : 'bg-slate-800/90 text-slate-400 group-hover:text-slate-300'
                      }`}
                    >
                      5
                    </span>
                  </NavLink>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to="/dashboard/applications/saved"
                    onClick={handleLinkClick}
                    className={`flex items-center justify-center size-10 mx-auto rounded-xl text-xs font-medium transition-all duration-200 group ${
                      isSavedJobsActive
                        ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                    }`}
                  >
                    <Bookmark
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isSavedJobsActive ? 'text-indigo-400' : 'group-hover:scale-110'
                      }`}
                    />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                  Saved Jobs (12)
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to="/dashboard/applications/applied"
                    onClick={handleLinkClick}
                    className={`flex items-center justify-center size-10 mx-auto rounded-xl text-xs font-medium transition-all duration-200 group ${
                      isAppliedJobsActive
                        ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                    }`}
                  >
                    <Send
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isAppliedJobsActive ? 'text-indigo-400' : 'group-hover:scale-110'
                      }`}
                    />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                  Applied Jobs (5)
                </TooltipContent>
              </Tooltip>
            </div>
          )}
        </div>
      </SidebarContent>

      {/* 3. Footer Section (Credits display out of 200, Billing/Credits, Profile Settings, User Pill) */}
      <SidebarFooter className="border-t border-slate-800/60 p-3 space-y-3">
        
        {/* A PROPER CREDITS DISPLAY SECTION (Out of 200 credits) */}
        {!isCollapsed ? (
          <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800/80 relative overflow-hidden group">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                <span>AI Credits</span>
              </div>
              <span className="text-[11px] font-mono font-medium text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                140 / 200
              </span>
            </div>

            {/* Visual Progress Bar (140 / 200 = 70%) */}
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mb-2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                style={{ width: '70%' }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>140 of 200 remaining</span>
              <Link
                to="/dashboard/billing"
                onClick={handleLinkClick}
                className="text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-0.5 transition-colors"
              >
                <span>Upgrade</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to="/dashboard/billing"
                onClick={handleLinkClick}
                className="flex items-center justify-center size-10 mx-auto rounded-xl bg-slate-900/90 border border-slate-800 text-amber-400 hover:border-amber-400/40 transition-colors"
              >
                <Zap className="w-4 h-4 fill-amber-400/20" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
              140 / 200 Credits remaining (Click for Billing)
            </TooltipContent>
          </Tooltip>
        )}

        {/* BILLING / CREDITS OPTION */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard/billing"
                onClick={handleLinkClick}
                className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isBillingActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CreditCard
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isBillingActive ? 'text-indigo-400' : 'group-hover:scale-110'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">Billing / Credits</span>}
                </div>
                {!isCollapsed && (
                  <span className="text-[10px] font-mono text-slate-500 group-hover:text-slate-400">
                    200 max
                  </span>
                )}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Billing / Credits (out of 200 credits)
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* PROFILE SETTINGS OPTION */}
        <div>
          {(() => {
            const linkContent = (
              <NavLink
                to="/dashboard/settings"
                onClick={handleLinkClick}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isSettingsActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/25 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                } ${isCollapsed ? 'justify-center px-0 size-10 mx-auto' : 'w-full'}`}
              >
                <Settings
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isSettingsActive ? 'text-indigo-400' : 'group-hover:scale-110'
                  }`}
                />
                {!isCollapsed && <span className="truncate">Profile Settings</span>}
              </NavLink>
            )

            if (isCollapsed) {
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>{linkContent}</div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-slate-900 text-slate-100 border border-slate-800 text-xs">
                    Profile Settings
                  </TooltipContent>
                </Tooltip>
              )
            }
            return linkContent
          })()}
        </div>

        {/* USER PROFILE INFO & SIGN OUT */}
        <div
          className={`pt-2 border-t border-slate-800/60 flex items-center ${
            isCollapsed ? 'flex-col gap-2 justify-center' : 'justify-between gap-2'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={displayName}
                className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0 border border-indigo-500/20">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}

            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-slate-200 truncate leading-none">
                  {displayName}
                </span>
                <span className="text-[10px] text-slate-500 truncate mt-1">
                  {user?.email || 'Authenticated'}
                </span>
              </div>
            )}
          </div>

          {!isCollapsed ? (
            <button
              onClick={() => signOut()}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => signOut()}
                  aria-label="Sign out"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-slate-900 border-slate-800 text-xs text-white">
                Sign out
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
