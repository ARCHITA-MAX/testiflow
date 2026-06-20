import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Listing } from '@/lib/jobs-types'

export default async function JobsPage({
  searchParams,
}: {
  searchParams: { type?: string; remote?: string; company?: string }
}) {
  const supabase = await createClient()

  let query = supabase
    .from('listings')
    .select('*')
    .eq('is_approved', true)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (searchParams.type)    query = query.eq('type', searchParams.type)
  if (searchParams.remote)  query = query.eq('is_remote', true)
  if (searchParams.company) query = query.ilike('company', `%${searchParams.company}%`)

  const { data: listingsRaw } = await query
  const listings = (listingsRaw ?? []) as Listing[]

  // Check user role for showing the right CTA
  const { data: { user } } = await supabase.auth.getUser()
  let userRole = 'student'
  let appliedListingIds = new Set<string>()

  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    userRole = profile?.role ?? 'student'

    const { data: apps } = await supabase.from('applications').select('listing_id').eq('student_id', user.id)
    appliedListingIds = new Set(apps?.map(a => a.listing_id) ?? [])
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Opportunities</h1>
          <p className="text-slate-400 text-sm mt-1">{listings.length} open internships & placements</p>
        </div>
        {userRole === 'recruiter' && (
          <Link href="/recruiter/listings" className="btn-primary text-sm">My Listings</Link>
        )}
        {userRole === 'student' && (
          <Link href="/profile" className="btn-ghost text-sm">Want to hire? Apply as recruiter →</Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { value: '', label: 'All' },
          { value: 'internship', label: 'Internships' },
          { value: 'placement', label: 'Placements' },
        ].map(t => (
          <Link key={t.value}
            href={buildUrl(searchParams, 'type', t.value)}
            className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
              (searchParams.type ?? '') === t.value
                ? 'bg-brand-600 border-brand-500 text-white'
                : 'bg-surface-card border-surface-border text-slate-500 hover:text-white hover:border-slate-500'
            }`}>
            {t.label}
          </Link>
        ))}
        <Link
          href={buildUrl(searchParams, 'remote', searchParams.remote ? '' : '1')}
          className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
            searchParams.remote
              ? 'bg-brand-900/40 border-brand-700 text-brand-300'
              : 'bg-surface-card border-surface-border text-slate-500 hover:text-white hover:border-slate-500'
          }`}>
          🌐 Remote only
        </Link>
      </div>

      {/* Listings */}
      {listings.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-slate-500 text-sm">No opportunities match this filter right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map(listing => (
            <ListingCard key={listing.id} listing={listing} applied={appliedListingIds.has(listing.id)} />
          ))}
        </div>
      )}
    </div>
  )
}

function buildUrl(params: Record<string, string | undefined>, key: string, value: string) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v && k !== key) p.set(k, v) })
  if (value) p.set(key, value)
  return `/jobs${p.toString() ? '?' + p.toString() : ''}`
}

function ListingCard({ listing, applied }: { listing: Listing; applied: boolean }) {
  const typeColor = listing.type === 'internship'
    ? 'bg-blue-950/40 border-blue-900/40 text-blue-400'
    : 'bg-purple-950/40 border-purple-900/40 text-purple-400'

  const daysLeft = listing.deadline
    ? Math.ceil((new Date(listing.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null

  return (
    <Link href={`/jobs/${listing.id}`} className="card hover:border-slate-600 transition-all group block">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-white font-medium group-hover:text-brand-300 transition-colors">{listing.title}</h3>
            {applied && <span className="badge bg-green-950/40 border border-green-900/40 text-green-400 text-xs">Applied</span>}
          </div>
          <p className="text-sm text-slate-400 mb-2">{listing.company}</p>

          <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
            <span>{listing.is_remote ? '🌐 Remote' : `📍 ${listing.location}`}</span>
            {listing.stipend_salary && <span>· 💰 {listing.stipend_salary}</span>}
            {daysLeft !== null && daysLeft >= 0 && <span>· ⏰ {daysLeft === 0 ? 'Last day' : `${daysLeft} days left`}</span>}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {listing.skills.slice(0, 5).map(skill => (
              <span key={skill} className="badge bg-surface-muted border border-surface-border text-slate-400 text-xs">{skill}</span>
            ))}
          </div>
        </div>

        <span className={`badge border shrink-0 text-xs ${typeColor}`}>
          {listing.type === 'internship' ? 'Internship' : 'Placement'}
        </span>
      </div>
    </Link>
  )
}
