import React from 'react'
import BlankPage from '../../components/layout/BlankPage'
import { Briefcase } from 'lucide-react'

export default function JobsPage() {
  return (
    <BlankPage
      title="Jobs"
      subtitle="Discover and browse matching opportunities aggregated across LinkedIn, Indeed, and top job boards."
      icon={Briefcase}
      badgeText="Job Discovery"
    />
  )
}
