import React from 'react'
import { FolderKanban } from 'lucide-react'
import BlankPage from '../../components/layout/BlankPage'
import ApplicationStatusTabs from '../../components/layout/ApplicationStatusTabs'

export default function Applications() {
  return (
    <BlankPage
      title="Application Status"
      subtitle="Track and manage job opportunities across the application lifecycle—from saved leads to active submissions."
      icon={FolderKanban}
      badgeText="Pipeline Overview"
      headerActions={<ApplicationStatusTabs />}
    />
  )
}
