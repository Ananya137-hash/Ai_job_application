import React from 'react'
import BlankPage from '../../components/layout/BlankPage'
import { User } from 'lucide-react'

export default function ProfilePage() {
  return (
    <BlankPage
      title="Profile"
      subtitle="Candidate background, skills, work experience, education, and AI-extracted profile details."
      icon={User}
      badgeText="Candidate Profile"
    />
  )
}
