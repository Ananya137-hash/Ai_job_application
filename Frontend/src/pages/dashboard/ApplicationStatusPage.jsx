import React from 'react'
import BlankPage from '../../components/layout/BlankPage'
import { FolderKanban } from 'lucide-react'

export default function ApplicationStatusPage() {
  return (
    <BlankPage
      title="Application Status"
      subtitle="Visual Kanban pipeline tracking applied, in-review, interview scheduled, and saved opportunities."
      icon={FolderKanban}
      badgeText="Applied / Saved Jobs"
    />
  )
}
