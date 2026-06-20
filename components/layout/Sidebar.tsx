'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from '@/app/auth/actions'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { href: '/dashboard',  label: 'Dashboard',  icon: '⊞' },
  { href: '/materials',  label: 'Study Hub',   icon: '📚' },
  { href: '/practice',   label: 'Practice',    icon: '🎯' },
  { href: '/resume',     label: 'Resume',      icon: '📄' },
  { href: '/jobs',       label: 'Opportunities', icon: '💼' },
  { href: '/profile',    label: 'Profile',     icon: '👤' },
]

const ADMIN_CREATE_LINKS = [
  { href: '/materials/upload',       label: 'Upload Material', icon: '⬆️' },
  { href: '/practice/problems/new',  label: 'New Problem',     icon: '➕' },
  { href: '/jobs/post',              label: 'Post Listing',    icon: '📝' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [role, setRole] = useState<string | null>(null)

  useEffect(() => {
    async function loadRole() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      setRole(data?.role ?? null)
    }
    loadRole()
  }, [])

  const canCreate = role === 'admin' || role === 'contributor'

  return (
    <aside className="w-56 min-h-screen bg-surface-card border-r border-surface-border flex flex-col">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-surface-border">
        <span className="text-white font-semibold text-base tracking-tight">
          Testi<span className="text-brand-400">Flow</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV.map(item => {
          const active = pathname.startsWith(item.href) && item.href !== '/jobs' || pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                pathname.startsWith(item.href)
                  ? 'bg-brand-600/20 text-brand-300 font-medium'
                  : 'text-slate-400 hover:text-white hover:bg-surface-muted'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}

        {role === 'admin' && (
          <Link
            href="/admin/materials"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
              pathname.startsWith('/admin')
                ? 'bg-brand-600/20 text-brand-300 font-medium'
                : 'text-slate-400 hover:text-white hover:bg-surface-muted'
            }`}
          >
            <span className="text-base">🛠️</span>
            Admin Panel
          </Link>
        )}

        {role === 'recruiter' && (
          <Link
            href="/recruiter/listings"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
              pathname.startsWith('/recruiter')
                ? 'bg-brand-600/20 text-brand-300 font-medium'
                : 'text-slate-400 hover:text-white hover:bg-surface-muted'
            }`}
          >
            <span className="text-base">💼</span>
            Recruiter Panel
          </Link>
        )}

        {/* Create shortcuts — admin & contributors only */}
        {canCreate && (
          <div className="pt-3 mt-3 border-t border-surface-border">
            <p className="px-3 mb-1.5 text-xs font-medium text-slate-600 uppercase tracking-wider">Create</p>
            {ADMIN_CREATE_LINKS.map(item => {
              // Job posting is recruiter/admin only, not contributors
              if (item.href === '/jobs/post' && role !== 'admin') return null
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all ${
                    pathname === item.href
                      ? 'bg-brand-600/20 text-brand-300 font-medium'
                      : 'text-slate-500 hover:text-white hover:bg-surface-muted'
                  }`}
                >
                  <span className="text-sm">{item.icon}</span>
                  {item.label}
                </Link>
              )
            })}
          </div>
        )}
      </nav>

      {/* Sign out */}
      <div className="p-3 border-t border-surface-border">
        <form action={signOut}>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-500 hover:text-red-400 hover:bg-red-950/20 transition-all">
            <span>↩</span> Sign out
          </button>
        </form>
      </div>
    </aside>
  )
}
