/**
 * JobPreferencesCard.jsx
 * ======================
 * Compact card shown in the Home page right sidebar.
 * Lets users set preferred_location and job_type_preference, which are
 * read by the backend to build the RapidAPI job-search query.
 *
 * Data is saved directly to Supabase `profiles` table on change.
 */

import { useState, useEffect, useCallback } from 'react'
import {
  MapPin,
  Briefcase,
  CheckCircle2,
  Loader2,
  Settings2,
  Globe,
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
  const [preferredLocation, setPreferredLocation] = useState(
    () => profile?.preferred_location || profile?.location || 'All India'
  )
  const [jobTypePreference, setJobTypePreference] = useState(
    () => profile?.job_type_preference || 'fulltime'
  )
  const [saving, setSaving] = useState(false)
  const [savedIndicator, setSavedIndicator] = useState(false)

  useEffect(() => {
    if (!profile) return
    let active = true
    const loc = profile.preferred_location || profile.location || 'All India'
    const jt = profile.job_type_preference || 'fulltime'
    Promise.resolve().then(() => {
      if (active) {
        setPreferredLocation(loc)
        setJobTypePreference(jt)
      }
    })
    return () => {
      active = false
    }
  }, [profile])

  const isAllIndia =
    !preferredLocation ||
    ['all india', 'india', 'pan india', 'any', 'any city'].includes(
      preferredLocation.trim().toLowerCase()
    )

  const userId = user?.id

  const savePreferences = useCallback(
    async (locationToSave, typeToSave) => {
      if (!userId) return
      setSaving(true)
      const loc = (locationToSave !== undefined ? locationToSave : preferredLocation).trim()
      const jt = typeToSave !== undefined ? typeToSave : jobTypePreference

      try {
        const updateResult = await supabase
          .from('profiles')
          .update({
            location: loc,
            preferred_location: loc,
            job_type_preference: jt,
          })
          .eq('id', userId)

        if (updateResult.error) {
          const fallback = await supabase
            .from('profiles')
            .update({ location: loc })
            .eq('id', userId)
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
    [userId, preferredLocation, jobTypePreference, onPreferencesUpdated]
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
    <div className="bg-white dark:bg-[#181528] border border-[#E9E5F5] dark:border-violet-400/18 rounded-2xl p-5 violet-card-shadow relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#F3E8FF] dark:bg-[#241F3D] text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center">
            <Settings2 className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-[#1F2937] dark:text-[#F8F7FF]">Job Preferences</h3>
        </div>
        {savedIndicator && (
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold animate-in fade-in duration-300">
            <CheckCircle2 className="w-3 h-3" />
            Saved &amp; Refreshed
          </span>
        )}
      </div>

      <p className="text-[11px] text-[#6B7280] dark:text-[#A19EB8] mb-4 leading-relaxed">
        Customise your search criteria to filter opportunities across all platforms.
      </p>

      <div className="space-y-3.5">
        {/* Preferred Location Section */}
        <div>
          <label htmlFor="pref-location-input" className="text-xs font-medium text-[#6B7280] dark:text-[#A19EB8] flex items-center gap-1.5 mb-2">
            <MapPin className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
            <span>Search Region / City</span>
          </label>

          {/* All India (Any City) Toggle Button */}
          <button
            type="button"
            onClick={handleSelectAllIndia}
            className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs font-medium transition-all mb-2 cursor-pointer ${
              isAllIndia
                ? 'bg-[#F3E8FF]/80 dark:bg-[#8B5CF6]/15 border-[#7C3AED]/40 text-[#7C3AED] dark:text-[#C4B5FD] shadow-2xs'
                : 'bg-[#F8F7FF] dark:bg-[#131122] border-[#E9E5F5] dark:border-violet-400/18 text-[#1F2937] dark:text-[#F8F7FF] hover:border-[#7C3AED]/35'
            }`}
          >
            <div className="flex items-center gap-2">
              <Globe className={`w-3.5 h-3.5 ${isAllIndia ? 'text-[#7C3AED] dark:text-[#C4B5FD]' : 'text-[#6B7280] dark:text-[#A19EB8]'}`} />
              <span className="font-semibold">All India (Any City)</span>
            </div>
            {isAllIndia ? (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#7C3AED]/15 text-[#7C3AED] dark:text-[#C4B5FD] border border-[#7C3AED]/25 font-semibold">
                Active
              </span>
            ) : (
              <span className="text-[10px] text-[#6B7280] dark:text-[#A19EB8]">Maximize listings</span>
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
                      ? 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD] border-[#7C3AED]/40 font-semibold'
                      : 'bg-[#F8F7FF] dark:bg-[#131122] text-[#6B7280] dark:text-[#A19EB8] border-[#E9E5F5] dark:border-violet-400/18 hover:border-[#7C3AED]/30 hover:text-[#1F2937] dark:hover:text-white'
                  }`}
                >
                  {city}
                </button>
              )
            })}
          </div>

          {/* Custom Location input */}
          <input
            id="pref-location-input"
            type="text"
            value={preferredLocation}
            onChange={(e) => setPreferredLocation(e.target.value)}
            onBlur={handleBlurSave}
            placeholder="Or type city: e.g. Bengaluru, Kolkata..."
            className="w-full px-3 py-2 rounded-xl bg-[#F8F7FF] dark:bg-[#131122] border border-[#E9E5F5] dark:border-violet-400/20 text-[#1F2937] dark:text-[#F8F7FF] text-xs placeholder-[#9CA3AF] dark:placeholder-[#6B6785] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] transition-all"
          />
        </div>

        {/* Job Type Preference */}
        <div>
          <span className="text-xs font-medium text-[#6B7280] dark:text-[#A19EB8] flex items-center gap-1.5 mb-1.5">
            <Briefcase className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
            <span>Job Type</span>
          </span>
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
                    ? 'bg-[#F3E8FF] dark:bg-[#8B5CF6]/20 text-[#7C3AED] dark:text-[#C4B5FD] border-[#7C3AED]/40 shadow-2xs font-semibold'
                    : 'bg-[#F8F7FF] dark:bg-[#131122] text-[#6B7280] dark:text-[#A19EB8] border-[#E9E5F5] dark:border-violet-400/18 hover:border-[#7C3AED]/30 hover:text-[#1F2937] dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Manual Save Button */}
        <button
          type="button"
          onClick={() => savePreferences()}
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] hover:from-[#6D28D9] hover:to-[#9333EA] text-white text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 mt-1 shadow-md shadow-violet-600/20"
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
