import { createClient } from '@/lib/supabase/server'

export default async function AdminContributorsPage() {
  const supabase = await createClient()

  // Pending contributor requests
  const { data: pendingRaw } = await supabase
    .from('contributor_requests')
    .select('*, user:profiles(full_name, college, branch)')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  const pending = pendingRaw ?? []

  // Current contributors
  const { data: contributorsRaw } = await supabase
    .from('profiles')
    .select('id, full_name, college, branch')
    .eq('role', 'contributor')
    .order('full_name', { ascending: true })

  const contributors = contributorsRaw ?? []

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-white mb-1">Contributors</h1>
      <p className="text-slate-400 text-sm mb-6">{pending.length} pending requests · {contributors.length} active contributors</p>

      {/* Pending requests */}
      <div className="mb-8">
        <h2 className="text-sm font-medium text-slate-400 mb-3">Pending requests</h2>
        {pending.length === 0 ? (
          <div className="card text-center py-10">
            <p className="text-slate-500 text-sm">No pending contributor requests.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pending.map((req: any) => (
              <div key={req.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-white font-medium text-sm">{req.user?.full_name ?? 'Unknown'}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{req.user?.college} · {req.user?.branch}</p>
                    {req.reason && <p className="text-sm text-slate-400 mt-2">{req.reason}</p>}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <ApproveButton id={req.id} userId={req.user_id} />
                    <RejectButton id={req.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active contributors */}
      <div>
        <h2 className="text-sm font-medium text-slate-400 mb-3">Active contributors</h2>
        {contributors.length === 0 ? (
          <div className="card text-center py-10">
            <p className="text-slate-500 text-sm">No contributors yet.</p>
          </div>
        ) : (
          <div className="card p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="text-left text-xs text-slate-500 font-medium px-5 py-3">Name</th>
                  <th className="text-left text-xs text-slate-500 font-medium px-5 py-3">College</th>
                  <th className="text-left text-xs text-slate-500 font-medium px-5 py-3">Branch</th>
                  <th className="text-left text-xs text-slate-500 font-medium px-5 py-3 w-24">Action</th>
                </tr>
              </thead>
              <tbody>
                {contributors.map((c: any) => (
                  <tr key={c.id} className="border-b border-surface-border last:border-0">
                    <td className="px-5 py-3 text-white">{c.full_name ?? '—'}</td>
                    <td className="px-5 py-3 text-slate-400">{c.college ?? '—'}</td>
                    <td className="px-5 py-3 text-slate-400">{c.branch ?? '—'}</td>
                    <td className="px-5 py-3">
                      <RevokeButton userId={c.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function ApproveButton({ id, userId }: { id: string; userId: string }) {
  return (
    <form action={async () => {
      'use server'
      const supabase = await (await import('@/lib/supabase/server')).createClient()
      await supabase.from('contributor_requests').update({ status: 'approved' }).eq('id', id)
      await supabase.from('profiles').update({ role: 'contributor' }).eq('id', userId)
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
      await supabase.from('contributor_requests').update({ status: 'rejected' }).eq('id', id)
    }}>
      <button className="px-3 py-1.5 bg-red-900/40 border border-red-800/50 text-red-400 text-xs rounded-lg hover:bg-red-900/70 transition-all">
        ✗ Reject
      </button>
    </form>
  )
}

function RevokeButton({ userId }: { userId: string }) {
  return (
    <form action={async () => {
      'use server'
      const supabase = await (await import('@/lib/supabase/server')).createClient()
      await supabase.from('profiles').update({ role: 'student' }).eq('id', userId)
    }}>
      <button className="text-xs text-red-400 hover:text-red-300">Revoke</button>
    </form>
  )
}
