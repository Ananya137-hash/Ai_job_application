import React from 'react'
import BlankPage from '../../components/layout/BlankPage'
import { Bookmark } from 'lucide-react'

export default function SavedJobsPage() {
  return (
    <BlankPage
      title="Saved Jobs"
      subtitle="Job listings bookmarked for manual application or queued for AI autopilot submission."
      icon={Bookmark}
      badgeText="Saved Queue"
    />
  )
}
