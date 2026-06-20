import Link from 'next/link'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="w-48 min-h-screen bg-surface-card border-r border-surface-border p-3">
        <div className="px-3 py-3 mb-3 border-b border-surface-border">
          <span className="text-white font-semibold text-sm">Admin Panel</span>
        </div>
        <nav className="space-y-0.5">
          {[
            { href: '/admin/materials',   label: 'Materials' },
            { href: '/admin/contributors', label: 'Contributors' },
            { href: '/admin/listings',    label: 'Job Listings' },
            { href: '/admin/recruiters',  label: 'Recruiters' },
          ].map(item => (
            <Link key={item.href} href={item.href}
              className="block px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-surface-muted transition-all">
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1">{children}</main>
    </div>
  )
}
