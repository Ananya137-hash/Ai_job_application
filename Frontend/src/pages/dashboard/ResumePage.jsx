import React from 'react'
import BlankPage from '../../components/layout/BlankPage'
import { FileText } from 'lucide-react'

export default function ResumePage() {
  return (
    <BlankPage
      title="Resume"
      subtitle="Upload, preview, and manage primary and alternate resume documents stored securely in Supabase."
      icon={FileText}
      badgeText="Resume Management"
    />
  )
}
