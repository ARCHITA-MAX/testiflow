'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const DOMAINS = ['DSA & CS Fundamentals', 'Web Development', 'AI / ML', 'Data Science', 'Cloud & DevOps', 'Cybersecurity']

export default function InterviewSetupPage() {
  const router = useRouter()
  const [type, setType] = useState<'hr' | 'technical' | null>(null)
  const [roleTarget, setRoleTarget] = useState('')
  const [domain, setDomain] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function startInterview() {
    if (!type || !roleTarget.trim()) return
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/interview/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interviewType: type, roleTarget, domain: type === 'technical' ? domain : null }),
      })
      const data = await res.json()
      if (!data.questions) {
        setError('Could not generate questions. Try again.')
        setLoading(false)
        return
      }

      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setError('Not logged in'); setLoading(false); return }

      const { data: session, error: insertErr } = await supabase
        .from('interview_sessions')
        .insert({
          user_id: user.id,
          interview_type: type,
          role_target: roleTarget,
          domain: type === 'technical' ? domain : null,
          questions: data.questions.map((q: string) => ({ question: q })),
          answers: [],
          status: 'in_progress',
        })
        .select()
        .single()

      if (insertErr || !session) {
        setError('Failed to create session.')
        setLoading(false)
        return
      }

      router.push(`/practice/interview/session/${session.id}`)
    } catch {
      setError('Something went wrong. Try again.')
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl">
      <Link href="/practice" className="text-slate-500 hover:text-white text-sm transition-colors mb-6 inline-block">← Practice</Link>

      <h1 className="text-2xl font-semibold text-white mb-1">Mock Interview</h1>
      <p className="text-slate-400 text-sm mb-6">5 questions, AI-generated, with a detailed report at the end.</p>

      <div className="card space-y-5">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">Interview type</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setType('hr')}
              className={`p-4 rounded-lg border text-left transition-all ${
                type === 'hr' ? 'bg-brand-900/30 border-brand-600' : 'bg-surface-muted border-surface-border hover:border-slate-500'
              }`}
            >
              <div className="text-2xl mb-2">🎙️</div>
              <div className="text-sm font-medium text-white">HR / Behavioral</div>
              <div className="text-xs text-slate-500 mt-1">Voice-based, like a real recruiter call</div>
            </button>
            <button
              onClick={() => setType('technical')}
              className={`p-4 rounded-lg border text-left transition-all ${
                type === 'technical' ? 'bg-brand-900/30 border-brand-600' : 'bg-surface-muted border-surface-border hover:border-slate-500'
              }`}
            >
              <div className="text-2xl mb-2">💻</div>
              <div className="text-sm font-medium text-white">Technical</div>
              <div className="text-xs text-slate-500 mt-1">Text-based, CS fundamentals & domain</div>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Target role</label>
          <input
            value={roleTarget}
            onChange={e => setRoleTarget(e.target.value)}
            className="input-field"
            placeholder="e.g. Software Engineer, Data Analyst, Frontend Developer"
          />
        </div>

        {type === 'technical' && (
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Domain focus</label>
            <select value={domain} onChange={e => setDomain(e.target.value)} className="input-field">
              <option value="">Select domain</option>
              {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        )}

        {type === 'hr' && (
          <div className="bg-brand-900/20 border border-brand-700/30 rounded-lg p-3 text-xs text-slate-400">
            🎤 You'll need to allow microphone access for this interview. Speak your answers naturally — they'll be transcribed automatically.
          </div>
        )}

        {error && (
          <p className="text-red-400 text-xs bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">{error}</p>
        )}

        <button
          onClick={startInterview}
          disabled={!type || !roleTarget.trim() || (type === 'technical' && !domain) || loading}
          className="btn-primary w-full py-3 disabled:opacity-50"
        >
          {loading ? 'Preparing your interview…' : 'Start interview →'}
        </button>
      </div>
    </div>
  )
}
