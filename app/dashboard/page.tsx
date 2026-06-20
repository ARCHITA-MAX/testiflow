import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { count: materialCount } = await supabase
    .from('materials')
    .select('*', { count: 'exact', head: true })
    .eq('is_approved', true)

  const { count: bookmarkCount } = await supabase
    .from('bookmarks')
    .select('*', { count: 'exact', head: true })
    .eq('student_id', user.id)

  const stats = [
    { label: 'Study materials', value: materialCount ?? 0, href: '/materials' },
    { label: 'Bookmarked',      value: bookmarkCount ?? 0, href: '/materials?tab=saved' },
    { label: 'Tests taken',     value: 0,                  href: '/practice' },
    { label: 'Applications',    value: 0,                  href: '/jobs' },
  ]

  const quickActions = [
    { label: 'Browse company papers', href: '/materials?category=company_paper', icon: '📄' },
    { label: 'Take aptitude test',    href: '/practice',                          icon: '🎯' },
    { label: 'Mock interview',        href: '/practice?type=interview',           icon: '🤖' },
    { label: 'Find internships',      href: '/jobs',                              icon: '💼' },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">
          Hey, {profile?.full_name?.split(' ')[0] ?? 'there'} 👋
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          {profile?.college} · {profile?.branch} · Year {profile?.year}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <Link key={s.label} href={s.href} className="card hover:border-slate-600 transition-all">
            <div className="text-2xl font-semibold text-white">{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="mb-2">
        <h2 className="text-sm font-medium text-slate-400 mb-4">Quick actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {quickActions.map(a => (
            <Link
              key={a.label}
              href={a.href}
              className="flex items-center gap-4 card hover:border-brand-700/50 hover:bg-brand-900/10 transition-all group"
            >
              <span className="text-2xl">{a.icon}</span>
              <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{a.label}</span>
              <span className="ml-auto text-slate-600 group-hover:text-brand-400 transition-colors">→</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
