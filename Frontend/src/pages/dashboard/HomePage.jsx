import React from 'react'
import BlankPage from '../../components/layout/BlankPage'
import { Home } from 'lucide-react'

export default function HomePage() {
  return (
    <BlankPage
      title="Home Page"
      subtitle="Welcome to your AppliBot command center. Your application metrics and active AI automations will appear here."
      icon={Home}
      badgeText="Dashboard Home"
    />
  )
}
