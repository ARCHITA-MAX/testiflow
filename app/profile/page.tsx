'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Sidebar from '@/components/layout/Sidebar'

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showRecruiterForm, setShowRecruiterForm] = useState(false)
  const [recruiterReq, setRecruiterReq] = useState<any>(null)
  const [form, setForm] = useState({ company_name: '', company_website: '', designation: '', reason: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [pendingCounts, setPendingCounts] = useState({ materials: 0, listings: 0, recruiters: 0, contributors: 0 })

  useEffect(() => {
    load()
  }, [])

  async function load() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    setProfile(prof)

    if (prof?.role === 'admin') {
      const [materials, listings, recruiters] = await Promise.all([
        supabase.from('materials').select('id', { count: 'exact', head: true }).eq('is_approved', false),
        supabase.from('listings').select('id', { count: 'exact', head: true }).eq('is_approved', false),
        supabase.from('recruiter_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ])
      setPendingCounts({
        materials: materials.count ?? 0,
        listings: listings.count ?? 0,
        recruiters: recruiters.count ?? 0,
        contributors: 0,
      })
    }

    if (prof?.role === 'student') {
      const { data: req } = await supabase.from('recruiter_requests').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).single()
      setRecruiterReq(req)
    }

    setLoading(false)
  }

  async function submitRecruiterRequest() {
    setSubmitting(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('recruiter_requests').insert({
      user_id: user.id,
      company_name: form.company_name,
      company_website: form.company_website || null,
      designation: form.designation || null,
      reason: form.reason || null,
      status: 'pending',
    })

    setSubmitted(true)
    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-surface">
        <Sidebar />
        <main className="flex-1 p-8 text-slate-500 text-sm">Loading…</main>
      </div>
    )
  }

  const totalPending = pendingCounts.materials + pendingCounts.listings + pendingCounts.recruiters

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar />
      <main className="flex-1 p-8 max-w-2xl">
        <h1 className="text-2xl font-semibold text-white mb-6">Profile</h1>

        <div className="card mb-6 space-y-3">
          <Row label="Name" value={profile?.full_name} />
          <Row label="Role" value={profile?.role} />
          <Row label="College" value={profile?.college} />
          <Row label="Branch" value={profile?.branch} />
          <Row label="Year" value={profile?.year} />
        </div>

        {profile?.role === 'admin' && (
          <Link href="/admin/materials" className="card mb-6 flex items-center justify-between hover:border-slate-600 transition-all block">
            <div>
              <h2 className="text-white font-medium text-sm flex items-center gap-2">
                🛠️ Admin Panel
                {totalPending > 0 && (
                  <span className="badge bg-red-950/40 border border-red-900/40 text-red-400 text-xs">
                    {totalPending} pending
                  </span>
                )}
              </h2>
              <p className="text-slate-500 text-xs mt-1">Manage materials, listings, recruiters & contributors</p>
            </div>
            <span className="text-slate-600">→</span>
          </Link>
        )}

        {profile?.role === 'recruiter' && (
          <Link href="/recruiter/listings" className="card mb-6 flex items-center justify-between hover:border-slate-600 transition-all block">
            <div>
              <h2 className="text-white font-medium text-sm">💼 Recruiter Dashboard</h2>
              <p className="text-slate-500 text-xs mt-1">Manage your job listings and applicants</p>
            </div>
            <span className="text-slate-600">→</span>
          </Link>
        )}

        {profile?.role === 'student' && (
          <div className="card">
            <h2 className="text-white font-medium text-sm mb-1">Hiring talent?</h2>
            <p className="text-slate-500 text-xs mb-4">Apply for recruiter access to post internships and placements on TestiFlow.</p>

            {recruiterReq?.status === 'pending' ? (
              <p className="text-yellow-400 text-xs bg-yellow-950/30 border border-yellow-900/40 rounded-lg px-3 py-2">
                Your recruiter access request is pending review.
              </p>
            ) : recruiterReq?.status === 'rejected' ? (
              <p className="text-red-400 text-xs bg-red-950/30 border border-red-900/40 rounded-lg px-3 py-2">
                Your previous request was not approved. Contact support for details.
              </p>
            ) : submitted ? (
              <p className="text-green-400 text-xs bg-green-950/30 border border-green-900/40 rounded-lg px-3 py-2">
                Request submitted! We'll review it shortly.
              </p>
            ) : showRecruiterForm ? (
              <div className="space-y-3">
                <input value={form.company_name} onChange={e => setForm(p => ({ ...p, company_name: e.target.value }))} className="input-field" placeholder="Company name" />
                <input value={form.company_website} onChange={e => setForm(p => ({ ...p, company_website: e.target.value }))} className="input-field" placeholder="Company website (optional)" />
                <input value={form.designation} onChange={e => setForm(p => ({ ...p, designation: e.target.value }))} className="input-field" placeholder="Your designation" />
                <textarea value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} rows={2} className="input-field resize-none" placeholder="Why do you want to post on TestiFlow?" />
                <div className="flex gap-2">
                  <button onClick={() => setShowRecruiterForm(false)} className="btn-ghost flex-1 text-sm">Cancel</button>
                  <button onClick={submitRecruiterRequest} disabled={submitting || !form.company_name} className="btn-primary flex-1 text-sm disabled:opacity-50">
                    {submitting ? 'Submitting…' : 'Submit request'}
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setShowRecruiterForm(true)} className="btn-primary text-sm">Apply as recruiter</button>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-white capitalize">{value || '—'}</span>
    </div>
  )
}