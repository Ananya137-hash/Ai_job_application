import React from 'react'
import BlankPage from '../../components/layout/BlankPage'
import { Settings } from 'lucide-react'

export default function ProfileSettingsPage() {
  return (
    <BlankPage
      title="Profile Settings"
      subtitle="Configure auto-apply preferences, connected email accounts, job search filters, and passwords."
      icon={Settings}
      badgeText="Account & Security"
    />
  )
}
