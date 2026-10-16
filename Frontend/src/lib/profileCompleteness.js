/**
 * Candidate Profile Completeness Calculator
 * =========================================
 * Evaluates candidate profile data across 7 weighted criteria (Total: 100 points).
 * Used consistently across HomeRightSidebar, ProfilePage, and candidate onboarding.
 */

export function calculateProfileCompleteness(profile) {
  if (!profile) {
    return {
      score: 0,
      checks: [],
      incomplete: [],
      statusTitle: 'Needs Information',
      badge: {
        label: 'Needs Information',
        color: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
      },
      recommendedSteps: []
    }
  }

  // Evaluate individual sections
  const hasName = Boolean(profile.full_name && profile.full_name.trim().length > 1)
  const hasEmail = Boolean(profile.email && profile.email.includes('@'))
  const hasPhone = Boolean(profile.phone && profile.phone.trim().length > 5)
  const hasLocation = Boolean(profile.location && profile.location.trim().length > 1)
  const contactPoints = (hasName ? 5 : 0) + (hasEmail ? 5 : 0) + (hasPhone ? 5 : 0) + (hasLocation ? 5 : 0)
  const isContactDone = contactPoints === 20
  const isContactPartial = contactPoints > 0 && contactPoints < 20

  const isResumeDone = Boolean(
    profile.has_resume ||
    profile.primary_resume_id ||
    profile.resume_url ||
    (profile.resume_file_path && profile.resume_file_path.trim().length > 0)
  )

  const skillsList = Array.isArray(profile.skills) ? profile.skills : []
  const isSkillsDone = skillsList.length >= 3
  const isSkillsPartial = skillsList.length > 0 && skillsList.length < 3

  const hasHeadline = Boolean(profile.headline && profile.headline.trim().length > 3)
  const hasSummary = Boolean(profile.summary && profile.summary.trim().length > 15)
  const isHeadlineSummaryDone = hasHeadline && hasSummary
  const isHeadlineSummaryPartial = hasHeadline || hasSummary

  const expJson = Array.isArray(profile.experience_json) ? profile.experience_json : []
  const expLegacy = Array.isArray(profile.experience) ? profile.experience : []
  const expYears = Number(profile.experience_years) || 0
  const isExperienceDone = expJson.length > 0 || expLegacy.length > 0 || expYears > 0

  const eduJson = Array.isArray(profile.education_json) ? profile.education_json : []
  const eduLegacy = Array.isArray(profile.education) ? profile.education : []
  const isEducationDone = eduJson.length > 0 || eduLegacy.length > 0

  const projJson = Array.isArray(profile.projects_json) ? profile.projects_json : []
  const projLegacy = Array.isArray(profile.projects) ? profile.projects : []
  const certJson = Array.isArray(profile.certifications_json) ? profile.certifications_json : []
  const hasLinks = Boolean(
    (profile.linkedin_url && profile.linkedin_url.trim()) ||
    (profile.github_url && profile.github_url.trim()) ||
    (profile.website && profile.website.trim()) ||
    (profile.portfolio_url && profile.portfolio_url.trim())
  )
  const isProjectsLinksDone = projJson.length > 0 || projLegacy.length > 0 || certJson.length > 0 || hasLinks

  const checks = [
    {
      id: 'contact',
      label: 'Complete contact information',
      weight: 20,
      done: isContactDone,
      partialDone: isContactPartial,
      partialWeight: contactPoints,
      missingDetail: 'Add name, valid email, phone number, and location'
    },
    {
      id: 'resume',
      label: 'Upload primary resume',
      weight: 20,
      done: isResumeDone,
      missingDetail: 'Upload or attach a primary resume PDF'
    },
    {
      id: 'skills',
      label: 'Add core technical skills',
      weight: 15,
      done: isSkillsDone,
      partialDone: isSkillsPartial,
      partialWeight: 8,
      missingDetail: 'Add at least 3 technical or industry skills'
    },
    {
      id: 'headline',
      label: 'Add professional summary & headline',
      weight: 15,
      done: isHeadlineSummaryDone,
      partialDone: isHeadlineSummaryPartial,
      partialWeight: 8,
      missingDetail: 'Add target role headline and summary'
    },
    {
      id: 'experience',
      label: 'Add work experience',
      weight: 15,
      done: isExperienceDone,
      missingDetail: 'Add previous work history or years of experience'
    },
    {
      id: 'education',
      label: 'Add education credentials',
      weight: 10,
      done: isEducationDone,
      missingDetail: 'Add degree, institution, or education history'
    },
    {
      id: 'projects',
      label: 'Add projects or portfolio links',
      weight: 5,
      done: isProjectsLinksDone,
      missingDetail: 'Link LinkedIn, GitHub, portfolio, or add projects'
    }
  ]

  let score = 0
  checks.forEach((c) => {
    if (c.done) {
      score += c.weight
    } else if (c.partialDone && c.partialWeight) {
      score += c.partialWeight
    }
  })

  // Constrain strictly 0 - 100
  score = Math.min(100, Math.max(0, Math.round(score)))

  const incomplete = checks.filter((c) => !c.done)
  const recommendedSteps = incomplete.slice(0, 2).map((c) => ({
    id: c.id,
    label: c.label,
    detail: c.missingDetail
  }))

  let statusTitle = 'Needs Information'
  let badge = {
    label: 'Needs Information',
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
  }

  if (score >= 90) {
    statusTitle = 'Profile Complete'
    badge = {
      label: 'Top Candidate',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    }
  } else if (score >= 70) {
    statusTitle = 'Good Foundation'
    badge = {
      label: 'Strong Profile',
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30'
    }
  } else if (score >= 50) {
    statusTitle = 'Intermediate'
    badge = {
      label: 'Intermediate',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30'
    }
  }

  return {
    score,
    checks,
    incomplete,
    statusTitle,
    badge,
    recommendedSteps
  }
}
