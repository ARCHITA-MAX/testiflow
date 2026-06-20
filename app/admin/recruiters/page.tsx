import { createClient } from '@/lib/supabase/server'
import type { RecruiterRequest } from '@/lib/jobs-types'

export default async function AdminRecruitersPage() {
  const supabase = await createClient()

  const { data: pendingRaw } = await supabase
    .from('recruiter_requests')
    .select('*, user:profiles(full_name)')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  const pending = (pendingRaw ?? []) as (RecruiterRequest & { user: { full_name: string } })[]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-white mb-1">Recruiter requests</h1>
      <p className="text-slate-400 text-sm mb-6">{pending.length} requests awaiting review</p>

      {pending.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-500 text-sm">No pending recruiter requests.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pending.map(req => (
            <div key={req.id} className="card">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <h3 className="text-white font-medium">{req.user?.full_name ?? 'Unknown'}</h3>
                  <p className="text-xs text-slate-500 mt-1">{req.company_name} · {req.designation}</p>
                  {req.company_website && <p className="text-xs text-brand-400 mt-0.5">{req.company_website}</p>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <ApproveButton id={req.id} userId={req.user_id} />
                  <RejectButton id={req.id} />
                </div>
              </div>
              {req.reason && <p className="text-sm text-slate-400">{req.reason}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ApproveButton({ id, userId }: { id: string; userId: string }) {
  return (
    <form action={async () => {
      'use server'
      const supabase = await (await import('@/lib/supabase/server')).createClient()
      await supabase.from('recruiter_requests').update({ status: 'approved' }).eq('id', id)
      await supabase.from('profiles').update({ role: 'recruiter' }).eq('id', userId)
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
      await supabase.from('recruiter_requests').update({ status: 'rejected' }).eq('id', id)
    }}>
      <button className="px-3 py-1.5 bg-red-900/40 border border-red-800/50 text-red-400 text-xs rounded-lg hover:bg-red-900/70 transition-all">
        ✗ Reject
      </button>
    </form>
  )
}
