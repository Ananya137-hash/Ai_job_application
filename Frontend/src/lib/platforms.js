/**
 * Supported Job Discovery Platforms for AppliBot AI
 * Note: LinkedIn is explicitly excluded per product requirements.
 */
export const SUPPORTED_PLATFORMS = [
  {
    id: 'greenhouse',
    name: 'Greenhouse',
    logo: '/greenhouse.svg',
    accentColor: '#059669',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    dotClass: 'bg-emerald-400',
    tagline: 'Modern ATS & direct tech careers',
  },
  {
    id: 'indeed',
    name: 'Indeed',
    logo: '/indeed.png',
    accentColor: '#1d4ed8',
    badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    dotClass: 'bg-sky-400',
    tagline: 'Worldwide job search aggregator',
  },
  {
    id: 'naukri',
    name: 'Naukri',
    logo: '/naukri.png',
    accentColor: '#2563eb',
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    dotClass: 'bg-blue-400',
    tagline: 'India #1 enterprise & MNC hiring',
  },
  {
    id: 'glassdoor',
    name: 'Glassdoor',
    logo: '/glassdoor.svg',
    accentColor: '#0caa41',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    dotClass: 'bg-emerald-400',
    tagline: 'Verified company reviews & jobs',
  },
]

export const PLATFORM_MAP = SUPPORTED_PLATFORMS.reduce((acc, p) => {
  acc[p.id.toLowerCase()] = p
  acc[p.name.toLowerCase()] = p
  return acc
}, {
  // Legacy platform fallbacks for existing historical records
  lever: {
    id: 'lever',
    name: 'Lever',
    logo: '/lever.png',
    accentColor: '#6366f1',
    badgeClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    dotClass: 'bg-indigo-400',
    tagline: 'Fast-growing startups & unicorns',
  },
  workable: {
    id: 'workable',
    name: 'Workable',
    logo: '/workable.png',
    accentColor: '#0d9488',
    badgeClass: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    dotClass: 'bg-teal-400',
    tagline: 'Global tech & remote opportunities',
  },
  wellfound: {
    id: 'wellfound',
    name: 'Wellfound',
    logo: '/wellfound.png',
    accentColor: '#f43f5e',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    dotClass: 'bg-rose-400',
    tagline: 'AngelList startups & early teams',
  },
})

/**
 * Get platform config safely by name or id
 */
export function getPlatformMeta(platformName) {
  if (!platformName) return SUPPORTED_PLATFORMS[0]
  const key = platformName.toLowerCase().trim()
  return (
    PLATFORM_MAP[key] || {
      id: key,
      name: platformName,
      logo: '/favicon.svg',
      accentColor: '#64748b',
      badgeClass: 'bg-slate-500/10 text-slate-300 border-slate-500/20',
      dotClass: 'bg-slate-400',
      tagline: 'Verified Job Board',
    }
  )
}
