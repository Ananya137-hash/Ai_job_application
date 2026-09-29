import React from 'react'
import { FileText } from 'lucide-react'
import BlankPage from '../../components/layout/BlankPage'

export default function Resume() {
  return (
    <BlankPage
      title="Resume"
      subtitle="Master resume storage, automated PDF parsing, and targeted CV customizer."
      icon={FileText}
      badgeText="Resume Parser"
    />
  )
}
