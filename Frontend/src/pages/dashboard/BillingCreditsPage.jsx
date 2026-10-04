import React from 'react'
import BlankPage from '../../components/layout/BlankPage'
import { CreditCard } from 'lucide-react'

export default function BillingCreditsPage() {
  return (
    <BlankPage
      title="Billing / Credits"
      subtitle="Monitor your monthly AI application credits, view subscription tiers, and top up balance."
      icon={CreditCard}
      badgeText="Credits & Plans"
    />
  )
}
