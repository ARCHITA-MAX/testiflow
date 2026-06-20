import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-surface flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-surface-border">
        <span className="text-white font-semibold text-lg tracking-tight">
          Testi<span className="text-brand-400">Flow</span>
        </span>
        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="btn-ghost text-sm py-2 px-4">Log in</Link>
          <Link href="/auth/signup" className="btn-primary text-sm py-2 px-4">Get started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
        <div className="inline-flex items-center gap-2 bg-brand-900/40 border border-brand-700/40 text-brand-300 text-xs font-medium px-3 py-1.5 rounded-full mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
          Now in beta — free for students
        </div>

        <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight max-w-3xl mb-6">
          Prep smarter.<br />
          <span className="text-brand-400">Get placed faster.</span>
        </h1>

        <p className="text-slate-400 text-lg max-w-xl mb-10 leading-relaxed">
          Mock interviews, aptitude tests, previous year company papers, and real internship opportunities — all in one platform built for students.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/auth/signup" className="btn-primary px-8 py-3 text-base">
            Start for free →
          </Link>
          <Link href="/materials" className="btn-ghost px-8 py-3 text-base">
            Browse study materials
          </Link>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 mt-16">
          {['TCS · Infosys · Wipro papers', 'AI Mock Interviews', 'Aptitude Tests', 'Live Internships', 'Domain Roadmaps'].map(f => (
            <span key={f} className="badge bg-surface-card border border-surface-border text-slate-400 px-3 py-1.5 text-xs">
              {f}
            </span>
          ))}
        </div>
      </section>
    </main>
  )
}