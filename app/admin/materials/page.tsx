import { createClient } from '@/lib/supabase/server'

export default async function AdminMaterialsPage() {
  const supabase = await createClient()

  const { data: pending } = await supabase
    .from('materials')
    .select('*')
    .eq('is_approved', false)
    .order('created_at', { ascending: false })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-white mb-1">Pending approvals</h1>
      <p className="text-slate-400 text-sm mb-6">{pending?.length ?? 0} materials awaiting review</p>

      {!pending || pending.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-500 text-sm">All caught up! No pending submissions.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pending.map(mat => (
            <div key={mat.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-white font-medium text-sm">{mat.title}</h3>
                  <div className="flex gap-2 mt-1 flex-wrap">
                    <span className="text-xs text-slate-500">{mat.type}</span>
                    {mat.company && <span className="text-xs text-slate-500">· {mat.company}</span>}
                    {mat.year    && <span className="text-xs text-slate-500">· {mat.year}</span>}
                    {mat.category && <span className="text-xs text-slate-500">· {mat.category}</span>}
                  </div>
                </div>

                <div className="flex gap-2 shrink-0">
                  <ApproveButton id={mat.id} />
                  <RejectButton id={mat.id} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// These are server action buttons — wire up with forms
function ApproveButton({ id }: { id: string }) {
  return (
    <form action={async () => {
      'use server'
      const supabase = await (await import('@/lib/supabase/server')).createClient()
      await supabase.from('materials').update({ is_approved: true }).eq('id', id)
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
      await supabase.from('materials').delete().eq('id', id)
    }}>
      <button className="px-3 py-1.5 bg-red-900/40 border border-red-800/50 text-red-400 text-xs rounded-lg hover:bg-red-900/70 transition-all">
        ✗ Reject
      </button>
    </form>
  )
}
