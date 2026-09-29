import React from 'react'
import { CreditCard, Zap } from 'lucide-react'
import BlankPage from '../../components/layout/BlankPage'

export default function Billing() {
  return (
    <BlankPage
      title="Billing & Credits"
      subtitle="Manage your subscription plan, view AI credits allocation (out of 200 credits), and payment methods."
      icon={CreditCard}
      badgeText="200 Credits Tier"
    />
  )
}
