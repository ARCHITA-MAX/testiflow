import { createClient } from '@/lib/supabase/server'
import type { Listing } from '@/lib/jobs-types'

export default async function AdminListingsPage() {
  const supabase = await createClient()

  const { data: pendingRaw } = await supabase
    .from('listings')
    .select('*')
    .eq('is_approved', false)
    .order('created_at', { ascending: false })

  const pending = (pendingRaw ?? []) as Listing[]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-white mb-1">Pending listings</h1>
      <p className="text-slate-400 text-sm mb-6">{pending.length} listings awaiting review</p>

      {pending.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-500 text-sm">All caught up!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pending.map(listing => (
            <div key={listing.id} className="card">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <h3 className="text-white font-medium">{listing.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{listing.company} · {listing.location} · {listing.type}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <ApproveButton id={listing.id} />
                  <RejectButton id={listing.id} />
                </div>
              </div>
              <p className="text-sm text-slate-400">{listing.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {listing.skills.map(s => (
                  <span key={s} className="badge bg-surface-muted border border-surface-border text-slate-400 text-xs">{s}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ApproveButton({ id }: { id: string }) {
  return (
    <form action={async () => {
      'use server'
      const supabase = await (await import('@/lib/supabase/server')).createClient()
      await supabase.from('listings').update({ is_approved: true }).eq('id', id)
    }}>
      <button className="px-3 py-1.5 bg-green-900/40 border border-green-800/50 text-green-400 text-xs rounded-lg hover:bg-green-900/70 transition-all">
        ✓ Approve
      </button>
    </form>
  )
}

function RejectButton({ id }: { id: string }) {
  return (
    <form action={async () => {
      'use server'
      const supabase = await (await import('@/lib/supabase/server')).createClient()
      await supabase.from('listings').delete().eq('id', id)
    }}>
      <button className="px-3 py-1.5 bg-red-900/40 border border-red-800/50 text-red-400 text-xs rounded-lg hover:bg-red-900/70 transition-all">
        ✗ Reject
      </button>
    </form>
  )
}
