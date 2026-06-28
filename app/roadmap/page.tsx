'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Sidebar from '@/components/layout/Sidebar'
import type { Roadmap } from '@/lib/roadmap-types'

const DOMAINS = ['Web Development', 'AI / ML', 'Data Science', 'Core CS / DSA', 'Cloud & DevOps', 'Cybersecurity', 'Android / iOS', 'Other']
const LEVELS = ['Complete beginner', 'Some basics', 'Intermediate', 'Advanced']
const TIMELINES = ['2 weeks', '4 weeks', '6 weeks', '8 weeks', '12 weeks', '6 months']

export default function RoadmapPage() {
  const router = useRouter()
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<'structured' | 'freetext'>('structured')
  const [form, setForm] = useState({
    domain: '', goal: '', level: 'Complete beginner', timeline: '8 weeks', prompt: '',
  })

  useEffect(() => { loadRoadmaps() }, [])

  async function loadRoadmaps() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data } = await supabase
      .from('roadmaps')
      .select('id, title, domain, goal, timeline, created_at, content')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    setRoadmaps((data ?? []) as Roadmap[])
    setLoading(false)
  }

  function update(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function generate() {
    setGenerating(true)
    setError(null)

    try {
      const res = await fetch('/api/roadmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: form.prompt,
          domain: mode === 'structured' ? form.domain : null,
          goal: mode === 'structured' ? form.goal : null,
          level: mode === 'structured' ? form.level : null,
          timeline: mode === 'structured' ? form.timeline : null,
        }),
      })

      const data = await res.json()
      if (!data.weeks) {
        setError(data.error ?? 'Failed to generate roadmap. Try again.')
        setGenerating(false)
        return
      }

      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setGenerating(false); return }

      const { data: saved, error: insertErr } = await supabase
        .from('roadmaps')
        .insert({
          user_id: user.id,
          title: data.title,
          prompt: form.prompt || `${form.domain} — ${form.goal}`,
          domain: form.domain || null,
          goal: form.goal || null,
          level: form.level || null,
          timeline: form.timeline || null,
          content: data.weeks,
        })
        .select()
        .single()

      if (insertErr || !saved) {
        setError('Generated but failed to save. Try again.')
        setGenerating(false)
        return
      }

      router.push(`/roadmap/${saved.id}`)
    } catch {
      setError('Something went wrong. Try again.')
      setGenerating(false)
    }
  }

  const totalTopics = (r: Roadmap) => r.content?.reduce((sum, w) => sum + w.topics.length, 0) ?? 0
  const doneTopics  = (r: Roadmap) => r.content?.reduce((sum, w) => sum + w.topics.filter(t => t.done).length, 0) ?? 0

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-surface">
      <Sidebar />
      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-3xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-white">My Roadmaps</h1>
              <p className="text-slate-400 text-sm mt-1">AI-generated, personalized learning plans</p>
            </div>
            <button onClick={() => setShowForm(s => !s)} className="btn-primary text-sm">
              {showForm ? 'Cancel' : '+ New Roadmap'}
            </button>
          </div>

          {/* Generation form */}
          {showForm && (
            <div className="card mb-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-400 mb-2">How do you want to build this?</p>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setMode('structured')}
                    className={`py-2.5 rounded-lg text-xs border transition-all ${mode === 'structured' ? 'bg-brand-600 border-brand-500 text-white' : 'bg-surface-muted border-surface-border text-slate-400 hover:border-slate-500'}`}>
                    Structured form
                  </button>
                  <button onClick={() => setMode('freetext')}
                    className={`py-2.5 rounded-lg text-xs border transition-all ${mode === 'freetext' ? 'bg-brand-600 border-brand-500 text-white' : 'bg-surface-muted border-surface-border text-slate-400 hover:border-slate-500'}`}>
                    Just describe it
                  </button>
                </div>
              </div>

              {mode === 'structured' ? (
                <>
                  <Field label="Domain">
                    <select value={form.domain} onChange={e => update('domain', e.target.value)} className="input-field">
                      <option value="">Select domain</option>
                      {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </Field>
                  <Field label="What is your goal?">
                    <input value={form.goal} onChange={e => update('goal', e.target.value)}
                      className="input-field" placeholder="e.g. Get a frontend internship at a startup" />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Current level">
                      <select value={form.level} onChange={e => update('level', e.target.value)} className="input-field">
                        {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                      </select>
                    </Field>
                    <Field label="Timeline">
                      <select value={form.timeline} onChange={e => update('timeline', e.target.value)} className="input-field">
                        {TIMELINES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </Field>
                  </div>
                  <Field label="Anything specific to include? (optional)">
                    <textarea value={form.prompt} onChange={e => update('prompt', e.target.value)}
                      rows={2} className="input-field resize-none"
                      placeholder="e.g. Focus on React and Next.js, I have a TCS interview in 6 weeks" />
                  </Field>
                </>
              ) : (
                <Field label="Describe what you want to learn">
                  <textarea value={form.prompt} onChange={e => update('prompt', e.target.value)}
                    rows={4} className="input-field resize-none"
                    placeholder="e.g. Build me a roadmap to crack a Google internship as a 2nd year CSE student who knows basic Python and wants to improve DSA in 3 months" />
                </Field>
              )}

              {error && (
                <p className="text-red-400 text-xs bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">{error}</p>
              )}

              <button
                onClick={generate}
                disabled={generating || (mode === 'structured' ? !form.domain || !form.goal : !form.prompt.trim())}
                className="btn-primary w-full py-3 disabled:opacity-50"
              >
                {generating ? 'Generating your roadmap… (takes ~10 seconds)' : 'Generate roadmap'}
              </button>
            </div>
          )}

          {/* Saved roadmaps */}
          {loading ? (
            <p className="text-slate-500 text-sm">Loading…</p>
          ) : roadmaps.length === 0 ? (
            <div className="card text-center py-16">
              <p className="text-slate-500 text-sm mb-3">No roadmaps yet.</p>
              <button onClick={() => setShowForm(true)} className="btn-primary text-sm inline-block">
                Create your first roadmap
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {roadmaps.map(r => {
                const total = totalTopics(r)
                const done = doneTopics(r)
                const pct = total > 0 ? Math.round((done / total) * 100) : 0
                return (
                  <Link key={r.id} href={`/roadmap/${r.id}`}
                    className="card hover:border-slate-600 transition-all group block">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <h3 className="text-white font-medium group-hover:text-brand-300 transition-colors">{r.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {r.domain && <span>{r.domain}</span>}
                          {r.timeline && <span> · {r.timeline}</span>}
                          <span> · {new Date(r.created_at).toLocaleDateString()}</span>
                        </p>
                      </div>
                      <span className="text-xs text-slate-400 shrink-0">{done}/{total} done</span>
                    </div>
                    <div className="h-1.5 bg-surface-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${pct === 100 ? 'bg-green-500' : 'bg-brand-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5">{pct}% complete</p>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
