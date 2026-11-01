/**
 * JobPreferencesCard.jsx
 * ======================
 * Compact card shown in the Home page right sidebar.
 * Lets users set preferred_location and job_type_preference, which are
 * read by the backend to build the RapidAPI job-search query.
 *
 * Supports:
 * - "All India (Any City)" option to maximize nationwide job discovery.
 * - Specific city target (e.g. Bangalore, Kolkata, Mumbai, Pune, Remote).
 * - Full-time, Remote, Part-time, Internship, Contract job types.
 *
 * Data is saved directly to Supabase `profiles` table on change.
 */

import React, { useState, useEffect, useCallback } from 'react'
import {
  MapPin,
  Briefcase,
  CheckCircle2,
  Loader2,
  Settings2,
  Globe,
  Sparkles,
} from 'lucide-react'
import { supabase } from '../../supabaseClient'

const JOB_TYPE_OPTIONS = [
  { value: 'fulltime', label: 'Full-time' },
  { value: 'remote', label: 'Remote' },
  { value: 'parttime', label: 'Part-time' },
  { value: 'internship', label: 'Internship' },
  { value: 'contract', label: 'Contract' },
]

const QUICK_CITIES = ['Bangalore', 'Kolkata', 'Mumbai', 'Pune', 'Delhi NCR', 'Remote']

export default function JobPreferencesCard({ user, profile, onPreferencesUpdated }) {
  const [preferredLocation, setPreferredLocation] = useState('All India')
  const [jobTypePreference, setJobTypePreference] = useState('fulltime')
  const [saving, setSaving] = useState(false)
  const [savedIndicator, setSavedIndicator] = useState(false)

  // Initialize from profile
  useEffect(() => {
    if (profile) {
      const loc = profile.preferred_location || profile.location || 'All India'
      setPreferredLocation(loc)
      setJobTypePreference(profile.job_type_preference || 'fulltime')
    }
  }, [profile])

  const isAllIndia =
    !preferredLocation ||
    ['all india', 'india', 'pan india', 'any', 'any city'].includes(
      preferredLocation.trim().toLowerCase()
    )

  const savePreferences = useCallback(
    async (locationToSave, typeToSave) => {
      if (!user?.id) return
      setSaving(true)
      const loc = (locationToSave !== undefined ? locationToSave : preferredLocation).trim()
      const jt = typeToSave !== undefined ? typeToSave : jobTypePreference

      try {
        let updateResult = await supabase
          .from('profiles')
          .update({
            location: loc,
            preferred_location: loc,
            job_type_preference: jt,
          })
          .eq('id', user.id)

        if (updateResult.error) {
          // If preferred_location column doesn't exist yet, fallback to updating location
          const fallback = await supabase
            .from('profiles')
            .update({ location: loc })
            .eq('id', user.id)
          if (fallback.error) throw fallback.error
        }

        setSavedIndicator(true)
        setTimeout(() => setSavedIndicator(false), 2500)

        if (onPreferencesUpdated) {
          onPreferencesUpdated({ preferred_location: loc, location: loc, job_type_preference: jt })
        }
      } catch (err) {
        console.error('Failed to save job preferences:', err)
      } finally {
        setSaving(false)
      }
    },
    [user?.id, preferredLocation, jobTypePreference, onPreferencesUpdated]
  )

  const handleSelectAllIndia = () => {
    setPreferredLocation('All India')
    savePreferences('All India', jobTypePreference)
  }

  const handleSelectCity = (city) => {
    setPreferredLocation(city)
    savePreferences(city, jobTypePreference)
  }

  const handleBlurSave = () => {
    if (!saving) savePreferences()
  }

  return (
    <div className="bg-white dark:bg-[#13315C] border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/20 rounded-2xl p-5 shadow-sm dark:shadow-xl relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-[#1D4ED8]" />
          <h3 className="text-sm font-semibold text-[#0B2545] dark:text-[#F7F9FC]">Job Preferences</h3>
        </div>
        {savedIndicator && (
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium animate-in fade-in duration-300">
            <CheckCircle2 className="w-3 h-3" />
            Saved & Refreshed
          </span>
        )}
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
        Customise your search criteria to filter opportunities across all platforms.
      </p>

      <div className="space-y-3.5">
        {/* Preferred Location Section */}
        <div>
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            Search Region / City
          </label>

          {/* All India (Any City) Toggle Button */}
          <button
            type="button"
            onClick={handleSelectAllIndia}
            className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs font-medium transition-all mb-2 cursor-pointer ${
              isAllIndia
                ? 'bg-[#1D4ED8]/10 border-[#1D4ED8]/40 text-[#1D4ED8] dark:text-[#8DA9C4] shadow-sm'
                : 'bg-[#F7F9FC] dark:bg-[#0B2545]/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <Globe className={`w-3.5 h-3.5 ${isAllIndia ? 'text-[#1D4ED8]' : 'text-slate-400'}`} />
              <span className="font-semibold">All India (Any City)</span>
            </div>
            {isAllIndia ? (
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#1D4ED8]/15 text-[#1D4ED8] dark:text-[#8DA9C4] border border-[#1D4ED8]/30 font-semibold">
                Active
              </span>
            ) : (
              <span className="text-[10px] text-slate-400">Maximize listings</span>
            )}
          </button>

          {/* Quick city chips */}
          <div className="flex flex-wrap gap-1.5 mb-2">
            {QUICK_CITIES.map((city) => {
              const active = !isAllIndia && preferredLocation.toLowerCase() === city.toLowerCase()
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleSelectCity(city)}
                  className={`text-[10px] font-medium px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8]/15 text-[#1D4ED8] dark:text-[#8DA9C4] border-[#1D4ED8]/40 font-semibold'
                      : 'bg-[#F7F9FC] dark:bg-[#0B2545]/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {city}
                </button>
              )
            })}
          </div>

          {/* Custom Location input */}
          <input
            type="text"
            value={preferredLocation}
            onChange={(e) => setPreferredLocation(e.target.value)}
            onBlur={handleBlurSave}
            placeholder="Or type city: e.g. Bengaluru, Kolkata..."
            className="w-full px-3 py-2 rounded-xl bg-[#F7F9FC] dark:bg-[#0B2545]/80 border border-slate-200 dark:border-slate-800 text-[#0B2545] dark:text-slate-100 text-xs placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/40 focus:border-[#1D4ED8] transition-all"
          />
        </div>

        {/* Job Type Preference */}
        <div>
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            Job Type
          </label>
          <div className="flex flex-wrap gap-1.5">
            {JOB_TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setJobTypePreference(opt.value)
                  savePreferences(preferredLocation, opt.value)
                }}
                className={`text-[11px] font-medium px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  jobTypePreference === opt.value
                    ? 'bg-[#1D4ED8]/15 text-[#1D4ED8] dark:text-[#8DA9C4] border-[#1D4ED8]/40 shadow-sm'
                    : 'bg-[#F7F9FC] dark:bg-[#0B2545]/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Manual Save Button */}
        <button
          onClick={() => savePreferences()}
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1D4ED8]/90 text-white text-xs font-medium transition-all cursor-pointer disabled:opacity-50 mt-1 shadow-sm"
        >
          {saving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          )}
          {saving ? 'Saving & Refreshing…' : 'Save Preferences'}
        </button>
      </div>
    </div>
  )
}
