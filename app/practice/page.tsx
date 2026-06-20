import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

const TOPICS = ['All', 'Arrays', 'Strings', 'Dynamic Programming', 'Trees & Graphs', 'Patterns']
const COMPANIES = ['All', 'TCS', 'Infosys', 'Wipro', 'Accenture']

export default async function PracticePage({
  searchParams,
}: {
  searchParams: { tab?: string; difficulty?: string; category?: string; topic?: string; company?: string }
}) {
  const tab = searchParams.tab ?? 'problems'
  const supabase = await createClient()

  let query = supabase
    .from('problems')
    .select('id, title, slug, difficulty, category, topic, company')
    .eq('is_active', true)
    .order('difficulty', { ascending: true })

  if (searchParams.difficulty) query = query.eq('difficulty', searchParams.difficulty)
  if (searchParams.category)   query = query.eq('category', searchParams.category)
  if (searchParams.topic && searchParams.topic !== 'All') query = query.eq('topic', searchParams.topic)
  if (searchParams.company && searchParams.company !== 'All') query = query.eq('company', searchParams.company)

  const { data: problems } = await query

  // Get solve status for current user
  const { data: { user } } = await supabase.auth.getUser()
  const { data: statuses } = user ? await supabase
    .from('problem_status')
    .select('problem_id, solved, attempted')
    .eq('user_id', user.id) : { data: [] }

  const statusMap = new Map(statuses?.map(s => [s.problem_id, s]) ?? [])

  const stats = {
    total:    problems?.length ?? 0,
    solved:   statuses?.filter(s => s.solved).length ?? 0,
    easy:     problems?.filter(p => p.difficulty === 'easy').length ?? 0,
    medium:   problems?.filter(p => p.difficulty === 'medium').length ?? 0,
    hard:     problems?.filter(p => p.difficulty === 'hard').length ?? 0,
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Practice</h1>
          <p className="text-slate-400 text-sm mt-1">Coding problems, playground & mock interviews</p>
        </div>
        <div className="flex gap-2">
          <Link href="/practice/interview/setup" className="btn-primary text-sm">
            🎙️ Mock Interview
          </Link>
          <Link href="/practice/playground" className="btn-ghost text-sm">
            🚀 Playground
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
        {[
          { label: 'Total',   value: stats.total,  color: 'text-white' },
          { label: 'Solved',  value: stats.solved, color: 'text-green-400' },
          { label: 'Easy',    value: stats.easy,   color: 'text-green-400' },
          { label: 'Medium',  value: stats.medium, color: 'text-yellow-400' },
          { label: 'Hard',    value: stats.hard,   color: 'text-red-400' },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <div className={`text-2xl font-semibold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* Category */}
        <div className="flex gap-2">
          {[
            { value: '', label: 'All' },
            { value: 'dsa', label: 'DSA' },
            { value: 'company', label: 'Company' },
          ].map(c => (
            <Link key={c.value}
              href={buildUrl(searchParams, 'category', c.value)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                (searchParams.category ?? '') === c.value
                  ? 'bg-brand-600 border-brand-500 text-white'
                  : 'border-surface-border text-slate-500 hover:text-white hover:border-slate-500'
              }`}>
              {c.label}
            </Link>
          ))}
        </div>

        {/* Difficulty */}
        <div className="flex gap-2">
          {[
            { value: '', label: 'All', color: 'text-slate-500' },
            { value: 'easy', label: 'Easy', color: 'text-green-400' },
            { value: 'medium', label: 'Medium', color: 'text-yellow-400' },
            { value: 'hard', label: 'Hard', color: 'text-red-400' },
          ].map(d => (
            <Link key={d.value}
              href={buildUrl(searchParams, 'difficulty', d.value)}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                (searchParams.difficulty ?? '') === d.value
                  ? 'bg-surface-muted border-slate-500 text-white'
                  : `border-surface-border ${d.color} hover:border-slate-500`
              }`}>
              {d.label}
            </Link>
          ))}
        </div>

        {/* Company filter (shown when category=company) */}
        {searchParams.category === 'company' && (
          <div className="flex gap-2">
            {COMPANIES.map(co => (
              <Link key={co}
                href={buildUrl(searchParams, 'company', co === 'All' ? '' : co)}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                  (searchParams.company ?? '') === (co === 'All' ? '' : co)
                    ? 'bg-brand-900/40 border-brand-700 text-brand-300'
                    : 'border-surface-border text-slate-500 hover:text-white hover:border-slate-500'
                }`}>
                {co}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Problem list */}
      {!problems || problems.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-slate-500 text-sm">No problems found.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                <th className="text-left text-xs text-slate-500 font-medium px-5 py-3 w-8">Status</th>
                <th className="text-left text-xs text-slate-500 font-medium px-5 py-3">Title</th>
                <th className="text-left text-xs text-slate-500 font-medium px-5 py-3">Topic</th>
                <th className="text-left text-xs text-slate-500 font-medium px-5 py-3">Difficulty</th>
                <th className="text-left text-xs text-slate-500 font-medium px-5 py-3">Category</th>
              </tr>
            </thead>
            <tbody>
              {(problems as any[]).map((p, i) => {
                const status = statusMap.get(p.id)
                const diffColor = {
                  easy:   'text-green-400',
                  medium: 'text-yellow-400',
                  hard:   'text-red-400',
                }[p.difficulty as string] ?? 'text-slate-400'

                return (
                  <tr key={p.id}
                    className={`border-b border-surface-border hover:bg-surface-muted transition-all ${
                      i % 2 === 0 ? '' : 'bg-surface-card/40'
                    }`}>
                    <td className="px-5 py-3.5 text-center">
                      {status?.solved ? (
                        <span className="text-green-400 text-base">✓</span>
                      ) : status?.attempted ? (
                        <span className="text-yellow-400 text-base">○</span>
                      ) : (
                        <span className="text-slate-700 text-base">–</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link href={`/practice/problems/${p.slug}`}
                        className="text-white hover:text-brand-300 transition-colors font-medium">
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400">{p.topic}</td>
                    <td className={`px-5 py-3.5 capitalize font-medium ${diffColor}`}>{p.difficulty}</td>
                    <td className="px-5 py-3.5">
                      <span className={`badge text-xs border ${
                        p.category === 'company'
                          ? 'bg-purple-950/40 border-purple-900/40 text-purple-400'
                          : 'bg-blue-950/40 border-blue-900/40 text-blue-400'
                      }`}>
                        {p.category === 'company' ? (p.company ?? 'Company') : 'DSA'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function buildUrl(params: Record<string, string | undefined>, key: string, value: string) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v && k !== key) p.set(k, v) })
  if (value) p.set(key, value)
  return `/practice${p.toString() ? '?' + p.toString() : ''}`
}