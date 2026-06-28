'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from '@/app/auth/actions'
import { createClient } from '@/lib/supabase/client'

const NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/materials', label: 'Study Hub' },
  { href: '/practice',  label: 'Practice' },
  { href: '/roadmap',   label: 'My Roadmaps' },
  { href: '/resume',    label: 'Resume' },
  { href: '/jobs',      label: 'Opportunities' },
  { href: '/profile',   label: 'Profile' },
]

const ADMIN_CREATE_LINKS = [
  { href: '/materials/upload',      label: 'Upload Material' },
  { href: '/practice/problems/new', label: 'New Problem' },
  { href: '/jobs/post',             label: 'Post Listing' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [role, setRole] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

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

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const canCreate = role === 'admin' || role === 'contributor'

  const navContent = (
    <>
      <div className="px-5 py-5 border-b border-surface-border flex items-center justify-between">
        <span className="text-white font-semibold text-base tracking-tight">
          Testi<span className="text-brand-400">Flow</span>
        </span>
        <button
          onClick={() => setMobileOpen(false)}
          className="md:hidden text-slate-400 hover:text-white text-xl leading-none"
          aria-label="Close menu"
        >
          X
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center px-3 py-2.5 rounded-lg text-sm transition-all ${
              pathname.startsWith(item.href)
                ? 'bg-brand-600/20 text-brand-300 font-medium'
                : 'text-slate-400 hover:text-white hover:bg-surface-muted'
            }`}
          >
            {item.label}
          </Link>
        ))}

        {role === 'admin' && (
          <Link
            href="/admin/materials"
            className={`flex items-center px-3 py-2.5 rounded-lg text-sm transition-all ${
              pathname.startsWith('/admin')
                ? 'bg-brand-600/20 text-brand-300 font-medium'
                : 'text-slate-400 hover:text-white hover:bg-surface-muted'
            }`}
          >
            Admin Panel
          </Link>
        )}

        {role === 'recruiter' && (
          <Link
            href="/recruiter/listings"
            className={`flex items-center px-3 py-2.5 rounded-lg text-sm transition-all ${
              pathname.startsWith('/recruiter')
                ? 'bg-brand-600/20 text-brand-300 font-medium'
                : 'text-slate-400 hover:text-white hover:bg-surface-muted'
            }`}
          >
            Recruiter Panel
          </Link>
        )}

        {canCreate && (
          <div className="pt-3 mt-3 border-t border-surface-border">
            <p className="px-3 mb-1.5 text-xs font-medium text-slate-600 uppercase tracking-wider">Create</p>
            {ADMIN_CREATE_LINKS.map(item => {
              if (item.href === '/jobs/post' && role !== 'admin') return null
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-3 py-2 rounded-lg text-xs transition-all ${
                    pathname === item.href
                      ? 'bg-brand-600/20 text-brand-300 font-medium'
                      : 'text-slate-500 hover:text-white hover:bg-surface-muted'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-surface-border">
        <form action={signOut}>
          <button className="w-full flex items-center px-3 py-2.5 rounded-lg text-sm text-slate-500 hover:text-red-400 hover:bg-red-950/20 transition-all">
            Sign out
          </button>
        </form>
      </div>
    </>
  )

  return (
    <>
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-surface-card border-b border-surface-border">
        <span className="text-white font-semibold text-base tracking-tight">
          Testi<span className="text-brand-400">Flow</span>
        </span>
        <button
          onClick={() => setMobileOpen(true)}
          className="text-slate-300 hover:text-white p-1"
          aria-label="Open menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-surface-card border-r border-surface-border flex flex-col h-full z-50">
            {navContent}
          </aside>
        </div>
      )}

      <aside className="hidden md:flex w-56 min-h-screen bg-surface-card border-r border-surface-border flex-col shrink-0">
        {navContent}
      </aside>
    </>
  )
}
