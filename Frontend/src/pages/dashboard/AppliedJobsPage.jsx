import React from 'react'
import BlankPage from '../../components/layout/BlankPage'
import { Send } from 'lucide-react'

export default function AppliedJobsPage() {
  return (
    <BlankPage
      title="Applied Jobs"
      subtitle="History of all applications submitted autonomously by Browserbase or confirmed manually."
      icon={Send}
      badgeText="Submissions"
    />
  )
}
