import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import type { Listing } from '@/lib/jobs-types'

export default async function RecruiterListingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: listingsRaw } = await supabase
    .from('listings')
    .select('*')
    .eq('posted_by', user.id)
    .order('created_at', { ascending: false })

  const listings = (listingsRaw ?? []) as Listing[]

  // Get applicant counts per listing
  const { data: appCounts } = await supabase
    .from('applications')
    .select('listing_id')
    .in('listing_id', listings.map(l => l.id))

  const countMap = new Map<string, number>()
  appCounts?.forEach(a => countMap.set(a.listing_id, (countMap.get(a.listing_id) ?? 0) + 1))

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">My Listings</h1>
          <p className="text-slate-400 text-sm mt-1">{listings.length} listings posted</p>
        </div>
        <Link href="/jobs/post" className="btn-primary text-sm">+ Post new listing</Link>
      </div>

      {listings.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-slate-500 text-sm mb-3">You haven't posted any listings yet.</p>
          <Link href="/jobs/post" className="btn-primary inline-block text-sm">Post your first listing</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map(listing => (
            <div key={listing.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-white font-medium">{listing.title}</h3>
                    {!listing.is_approved && (
                      <span className="badge bg-yellow-950/40 border border-yellow-900/40 text-yellow-400 text-xs">Pending review</span>
                    )}
                    {listing.is_approved && (
                      <span className="badge bg-green-950/40 border border-green-900/40 text-green-400 text-xs">Live</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500">{listing.company} · {listing.location}</p>
                </div>
                <Link href={`/recruiter/listings/${listing.id}/applicants`} className="btn-ghost text-xs shrink-0">
                  {countMap.get(listing.id) ?? 0} applicants →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
