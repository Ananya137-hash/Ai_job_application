import React from 'react'
import { Settings as SettingsIcon } from 'lucide-react'
import BlankPage from '../../components/layout/BlankPage'

export default function Settings() {
  return (
    <BlankPage
      title="Profile Settings"
      subtitle="Configure profile preferences, security authentication, notification alerts, and AI automation triggers."
      icon={SettingsIcon}
      badgeText="Settings"
    />
  )
}
