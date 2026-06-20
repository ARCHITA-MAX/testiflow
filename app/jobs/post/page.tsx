'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function PostListingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: '', company: '', type: 'internship', location: '', is_remote: false,
    stipend_salary: '', deadline: '', description: '', requirements: '',
    skills: '', apply_mode: 'internal', external_url: '',
  })
  const [questions, setQuestions] = useState<string[]>([])

  function update(field: string, value: any) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function addQuestion() { setQuestions(prev => [...prev, '']) }
  function updateQuestion(i: number, v: string) { setQuestions(prev => prev.map((q, idx) => idx === i ? v : q)) }
  function removeQuestion(i: number) { setQuestions(prev => prev.filter((_, idx) => idx !== i)) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('Not logged in'); setLoading(false); return }

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (!['recruiter', 'admin'].includes(profile?.role ?? '')) {
      setError('You need recruiter access to post listings.')
      setLoading(false)
      return
    }

    const { error: insertErr } = await supabase.from('listings').insert({
      title: form.title,
      company: form.company,
      type: form.type,
      location: form.location,
      is_remote: form.is_remote,
      stipend_salary: form.stipend_salary || null,
      deadline: form.deadline || null,
      description: form.description,
      requirements: form.requirements || null,
      skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      apply_mode: form.apply_mode,
      application_questions: form.apply_mode === 'internal_questions' ? questions.filter(Boolean).map(q => ({ question: q })) : [],
      external_url: form.apply_mode === 'external' ? form.external_url : null,
      posted_by: user.id,
      is_approved: false,
      is_active: true,
      view_count: 0,
    })

    if (insertErr) {
      setError(insertErr.message)
    } else {
      router.push('/recruiter/listings?posted=1')
    }
    setLoading(false)
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-semibold text-white mb-1">Post a listing</h1>
      <p className="text-slate-400 text-sm mb-6">Submitted listings are reviewed by admins before going live.</p>

      <form onSubmit={handleSubmit} className="space-y-5 card">
        <Field label="Job title" required>
          <input value={form.title} onChange={e => update('title', e.target.value)} required className="input-field" placeholder="Frontend Developer Intern" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Company" required>
            <input value={form.company} onChange={e => update('company', e.target.value)} required className="input-field" placeholder="Your company name" />
          </Field>
          <Field label="Type">
            <select value={form.type} onChange={e => update('type', e.target.value)} className="input-field">
              <option value="internship">Internship</option>
              <option value="placement">Placement</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Location" required>
            <input value={form.location} onChange={e => update('location', e.target.value)} required className="input-field" placeholder="Bangalore" />
          </Field>
          <Field label="Stipend / Salary">
            <input value={form.stipend_salary} onChange={e => update('stipend_salary', e.target.value)} className="input-field" placeholder="₹15,000/month or ₹6.5 LPA" />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-400">
          <input type="checkbox" checked={form.is_remote} onChange={e => update('is_remote', e.target.checked)} />
          This role is remote
        </label>

        <Field label="Application deadline">
          <input type="date" value={form.deadline} onChange={e => update('deadline', e.target.value)} className="input-field" />
        </Field>

        <Field label="Description" required>
          <textarea value={form.description} onChange={e => update('description', e.target.value)} required rows={4} className="input-field resize-none" placeholder="What will the candidate be doing?" />
        </Field>

        <Field label="Requirements">
          <textarea value={form.requirements} onChange={e => update('requirements', e.target.value)} rows={3} className="input-field resize-none" placeholder="Skills, year of study, eligibility..." />
        </Field>

        <Field label="Required skills (comma separated)" required>
          <input value={form.skills} onChange={e => update('skills', e.target.value)} required className="input-field" placeholder="React, JavaScript, Git" />
        </Field>

        <Field label="How should students apply?">
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 'internal', label: 'One-click (resume only)' },
              { value: 'internal_questions', label: 'Resume + questions' },
              { value: 'external', label: 'External link' },
            ].map(m => (
              <button key={m.value} type="button" onClick={() => update('apply_mode', m.value)}
                className={`py-2.5 px-2 rounded-lg text-xs border transition-all ${
                  form.apply_mode === m.value
                    ? 'bg-brand-600 border-brand-500 text-white'
                    : 'bg-surface-muted border-surface-border text-slate-400 hover:border-slate-500'
                }`}>
                {m.label}
              </button>
            ))}
          </div>
        </Field>

        {form.apply_mode === 'internal_questions' && (
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-400">Application questions</span>
            {questions.map((q, i) => (
              <div key={i} className="flex gap-2">
                <input value={q} onChange={e => updateQuestion(i, e.target.value)} className="input-field flex-1" placeholder="e.g. Why do you want this role?" />
                <button type="button" onClick={() => removeQuestion(i)} className="text-xs text-red-400 hover:text-red-300 px-2">Remove</button>
              </div>
            ))}
            <button type="button" onClick={addQuestion} className="text-xs text-brand-400 hover:text-brand-300">+ Add question</button>
          </div>
        )}

        {form.apply_mode === 'external' && (
          <Field label="External application URL" required>
            <input value={form.external_url} onChange={e => update('external_url', e.target.value)} required type="url" className="input-field" placeholder="https://company.com/careers/apply" />
          </Field>
        )}

        {error && (
          <p className="text-red-400 text-xs bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">{error}</p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? 'Submitting…' : 'Submit for review'}
        </button>
      </form>
    </div>
  )
}

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}
