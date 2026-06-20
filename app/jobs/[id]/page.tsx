import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Listing } from '@/lib/jobs-types'
import ApplyButton from '@/components/jobs/ApplyButton'

export default async function ListingDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const { data: listingRaw } = await supabase
    .from('listings')
    .select('*')
    .eq('id', params.id)
    .eq('is_approved', true)
    .single()

  const listing = listingRaw as Listing | null
  if (!listing) notFound()

  await supabase.from('listings').update({ view_count: (listing.view_count ?? 0) + 1 }).eq('id', params.id)

  const { data: { user } } = await supabase.auth.getUser()
  let hasResume = false
  let alreadyApplied = false

  if (user) {
    const { data: resume } = await supabase.from('resumes').select('id').eq('user_id', user.id).single()
    hasResume = !!resume

    const { data: app } = await supabase.from('applications').select('id').eq('listing_id', params.id).eq('student_id', user.id).single()
    alreadyApplied = !!app
  }

  const daysLeft = listing.deadline
    ? Math.ceil((new Date(listing.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null

  const typeColor = listing.type === 'internship'
    ? 'bg-blue-950/40 border-blue-900/40 text-blue-400'
    : 'bg-purple-950/40 border-purple-900/40 text-purple-400'

  return (
    <div className="p-8 max-w-4xl">
      <Link href="/jobs" className="text-slate-500 hover:text-white text-sm transition-colors mb-6 inline-block">← All opportunities</Link>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Main content */}
        <div className="card">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <h1 className="text-xl font-semibold text-white">{listing.title}</h1>
              <p className="text-slate-400 mt-1">{listing.company}</p>
            </div>
            <span className={`badge border shrink-0 text-xs ${typeColor}`}>
              {listing.type === 'internship' ? 'Internship' : 'Placement'}
            </span>
          </div>

          <div className="flex items-center gap-3 text-sm text-slate-500 mt-4 mb-5 flex-wrap">
            <span>{listing.is_remote ? '🌐 Remote' : `📍 ${listing.location}`}</span>
            {listing.stipend_salary && <span>· 💰 {listing.stipend_salary}</span>}
            {daysLeft !== null && <span>· ⏰ {daysLeft >= 0 ? `${daysLeft} days left to apply` : 'Deadline passed'}</span>}
          </div>

          <div className="flex flex-wrap gap-1.5 mb-6">
            {listing.skills.map(skill => (
              <span key={skill} className="badge bg-surface-muted border border-surface-border text-slate-400 text-xs">{skill}</span>
            ))}
          </div>

          <Section title="About this role">
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{listing.description}</p>
          </Section>

          {listing.requirements && (
            <Section title="Requirements">
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{listing.requirements}</p>
            </Section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card">
            {alreadyApplied ? (
              <div className="text-center py-2">
                <p className="text-green-400 text-sm font-medium">✓ You've applied</p>
                <p className="text-slate-500 text-xs mt-1">Check your application status in your profile.</p>
              </div>
            ) : daysLeft !== null && daysLeft < 0 ? (
              <p className="text-slate-500 text-sm text-center">Application deadline has passed.</p>
            ) : (
              <ApplyButton listing={listing} hasResume={hasResume} />
            )}
          </div>

          <div className="card text-xs text-slate-500 space-y-1.5">
            <div className="flex justify-between"><span>Views</span><span className="text-slate-300">{listing.view_count}</span></div>
            {listing.deadline && <div className="flex justify-between"><span>Deadline</span><span className="text-slate-300">{new Date(listing.deadline).toLocaleDateString()}</span></div>}
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <h2 className="text-sm font-medium text-white mb-2">{title}</h2>
      {children}
    </div>
  )
}
