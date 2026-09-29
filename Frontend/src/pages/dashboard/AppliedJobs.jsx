import React from 'react'
import { Send } from 'lucide-react'
import BlankPage from '../../components/layout/BlankPage'
import ApplicationStatusTabs from '../../components/layout/ApplicationStatusTabs'

export default function AppliedJobs() {
  return (
    <BlankPage
      title="Applied Jobs"
      subtitle="Track submissions, auto-apply execution status, recruiter responses, and interview schedules."
      icon={Send}
      badgeText="Application Status"
      headerActions={<ApplicationStatusTabs />}
    />
  )
}
