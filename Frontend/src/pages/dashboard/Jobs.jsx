import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, Search } from 'lucide-react'
import BlankPage from '../../components/layout/BlankPage'

export default function Jobs() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q')

  return (
    <BlankPage
      title="Browse Jobs"
      subtitle={
        query
          ? `Showing search results for "${query}". Matching listings across top boards.`
          : 'Search, filter, and browse tailored job openings matched to your profile.'
      }
      icon={query ? Search : Briefcase}
      badgeText={query ? `Query: ${query}` : 'Job Search'}
    />
  )
}
