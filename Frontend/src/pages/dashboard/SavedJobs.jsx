import React from 'react'
import { Bookmark } from 'lucide-react'
import BlankPage from '../../components/layout/BlankPage'
import ApplicationStatusTabs from '../../components/layout/ApplicationStatusTabs'

export default function SavedJobs() {
  return (
    <BlankPage
      title="Saved Jobs"
      subtitle="Curated pipeline of jobs saved for review, priority rating, and one-click auto apply."
      icon={Bookmark}
      badgeText="Application Status"
      headerActions={<ApplicationStatusTabs />}
    />
  )
}
