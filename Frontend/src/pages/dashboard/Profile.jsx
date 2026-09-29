import React from 'react'
import { User } from 'lucide-react'
import BlankPage from '../../components/layout/BlankPage'

export default function Profile() {
  return (
    <BlankPage
      title="Profile"
      subtitle="Candidate details, background summary, verified skills, and work history."
      icon={User}
      badgeText="Profile"
    />
  )
}
