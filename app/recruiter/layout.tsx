import Link from 'next/link'
import { signOut } from '@/app/auth/actions'

export default function RecruiterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="w-56 min-h-screen bg-surface-card border-r border-surface-border flex flex-col">
        <div className="px-5 py-5 border-b border-surface-border">
          <span className="text-white font-semibold text-base tracking-tight">
            Testi<span className="text-brand-400">Flow</span>
          </span>
          <p className="text-xs text-slate-500 mt-0.5">Recruiter Portal</p>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          <Link href="/recruiter/listings" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-surface-muted transition-all">
            <span>📋</span> My Listings
          </Link>
          <Link href="/jobs/post" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-surface-muted transition-all">
            <span>➕</span> Post New Listing
          </Link>
        </nav>
        <div className="p-3 border-t border-surface-border">
          <form action={signOut}>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-500 hover:text-red-400 hover:bg-red-950/20 transition-all">
              <span>↩</span> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
