import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import type { Application, Listing } from '@/lib/jobs-types'
import StatusButtons from '@/components/jobs/StatusButtons'

export default async function ApplicantsPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: listingRaw } = await supabase
    .from('listings')
    .select('*')
    .eq('id', params.id)
    .eq('posted_by', user.id)
    .single()

  const listing = listingRaw as Listing | null
  if (!listing) notFound()

  const { data: appsRaw } = await supabase
    .from('applications')
    .select('*, student:profiles(id, full_name, college, branch)')
    .eq('listing_id', params.id)
    .order('applied_at', { ascending: false })

  const applications = (appsRaw ?? []) as Application[]

  const statusCounts = {
    applied:     applications.filter(a => a.status === 'applied').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    selected:    applications.filter(a => a.status === 'selected').length,
    rejected:    applications.filter(a => a.status === 'rejected').length,
  }

  return (
    <div className="p-8">
      <Link href="/recruiter/listings" className="text-slate-500 hover:text-white text-sm transition-colors mb-4 inline-block">← My Listings</Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">{listing.title}</h1>
          <p className="text-slate-400 text-sm mt-1">{applications.length} total applicants</p>
        </div>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} className="card text-center">
            <div className="text-xl font-semibold text-white">{count}</div>
            <div className="text-xs text-slate-500 mt-1 capitalize">{status}</div>
          </div>
        ))}
      </div>

      {applications.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-slate-500 text-sm">No applications yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map(app => (
            <div key={app.id} className="card">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <h3 className="text-white font-medium">{app.student?.full_name ?? 'Unknown'}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{app.student?.college} · {app.student?.branch}</p>
                </div>
                <span className={`badge border text-xs shrink-0 ${
                  app.status === 'selected' ? 'bg-green-950/40 border-green-900/40 text-green-400' :
                  app.status === 'shortlisted' ? 'bg-blue-950/40 border-blue-900/40 text-blue-400' :
                  app.status === 'rejected' ? 'bg-red-950/40 border-red-900/40 text-red-400' :
                  'bg-surface-muted border-surface-border text-slate-400'
                }`}>
                  {app.status}
                </span>
              </div>

              {app.cover_letter && (
                <div className="bg-surface-muted rounded-lg p-3 mb-3">
                  <p className="text-xs text-slate-500 mb-1">Cover letter</p>
                  <p className="text-sm text-slate-300">{app.cover_letter}</p>
                </div>
              )}

              {app.answers.length > 0 && (
                <div className="space-y-2 mb-3">
                  {app.answers.map((qa, i) => (
                    <div key={i} className="bg-surface-muted rounded-lg p-3">
                      <p className="text-xs text-slate-500 mb-1">{qa.question}</p>
                      <p className="text-sm text-slate-300">{qa.answer}</p>
                    </div>
                  ))}
                </div>
              )}

              {app.resume_snapshot && (
                <details className="mb-3">
                  <summary className="text-xs text-brand-400 cursor-pointer hover:text-brand-300">View resume details</summary>
                  <div className="bg-surface-muted rounded-lg p-3 mt-2 text-xs text-slate-400 space-y-1">
                    <p><strong className="text-slate-300">Skills:</strong> {[
                      app.resume_snapshot.skills?.languages,
                      app.resume_snapshot.skills?.frameworks,
                    ].filter(Boolean).join(', ')}</p>
                    {app.resume_snapshot.education?.[0] && (
                      <p><strong className="text-slate-300">Education:</strong> {app.resume_snapshot.education[0].institution}</p>
                    )}
                  </div>
                </details>
              )}

              <StatusButtons applicationId={app.id} currentStatus={app.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
