'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const LANGUAGES = ['c', 'cpp', 'java', 'python', 'javascript'] as const

function slugify(title: string) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export default function NewProblemPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    title: '', description: '', difficulty: 'easy', category: 'dsa', company: '', topic: '', constraints: '',
  })
  const [examples, setExamples] = useState([{ input: '', output: '', explanation: '' }])
  const [testCases, setTestCases] = useState([{ input: '', expected_output: '' }])
  const [starterCode, setStarterCode] = useState<Record<string, string>>({
    c: '', cpp: '', java: '', python: '', javascript: '',
  })

  function update(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function addExample() { setExamples(prev => [...prev, { input: '', output: '', explanation: '' }]) }
  function updateExample(i: number, field: string, value: string) {
    setExamples(prev => prev.map((ex, idx) => idx === i ? { ...ex, [field]: value } : ex))
  }
  function removeExample(i: number) { setExamples(prev => prev.filter((_, idx) => idx !== i)) }

  function addTestCase() { setTestCases(prev => [...prev, { input: '', expected_output: '' }]) }
  function updateTestCase(i: number, field: string, value: string) {
    setTestCases(prev => prev.map((tc, idx) => idx === i ? { ...tc, [field]: value } : tc))
  }
  function removeTestCase(i: number) { setTestCases(prev => prev.filter((_, idx) => idx !== i)) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('Not logged in'); setLoading(false); return }

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') {
      setError('Only admins can create problems.')
      setLoading(false)
      return
    }

    const { error: insertErr } = await supabase.from('problems').insert({
      title: form.title,
      slug: slugify(form.title),
      description: form.description,
      difficulty: form.difficulty,
      category: form.category,
      company: form.category === 'company' ? form.company : null,
      topic: form.topic,
      constraints: form.constraints,
      examples: examples.filter(e => e.input && e.output),
      test_cases: testCases.filter(tc => tc.input && tc.expected_output),
      starter_code: starterCode,
      is_active: true,
    })

    if (insertErr) {
      setError(insertErr.message)
    } else {
      router.push('/practice?created=1')
    }
    setLoading(false)
  }

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-semibold text-white mb-1">Create a coding problem</h1>
      <p className="text-slate-400 text-sm mb-6">Goes live immediately on the Coding Ground.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="card space-y-4">
          <Field label="Title" required>
            <input value={form.title} onChange={e => update('title', e.target.value)} required className="input-field" placeholder="Two Sum" />
          </Field>

          <Field label="Description (markdown supported)" required>
            <textarea value={form.description} onChange={e => update('description', e.target.value)} required rows={6} className="input-field resize-none font-mono text-xs" placeholder="## Problem title&#10;&#10;Describe the problem..." />
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <Field label="Difficulty">
              <select value={form.difficulty} onChange={e => update('difficulty', e.target.value)} className="input-field">
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </Field>
            <Field label="Category">
              <select value={form.category} onChange={e => update('category', e.target.value)} className="input-field">
                <option value="dsa">DSA</option>
                <option value="company">Company</option>
              </select>
            </Field>
            <Field label="Topic" required>
              <input value={form.topic} onChange={e => update('topic', e.target.value)} required className="input-field" placeholder="Arrays" />
            </Field>
          </div>

          {form.category === 'company' && (
            <Field label="Company name">
              <input value={form.company} onChange={e => update('company', e.target.value)} className="input-field" placeholder="TCS" />
            </Field>
          )}

          <Field label="Constraints (separate with |)">
            <input value={form.constraints} onChange={e => update('constraints', e.target.value)} className="input-field" placeholder="1 <= n <= 1000 | nums[i] are unique" />
          </Field>
        </div>

        {/* Examples */}
        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-white">Examples (shown to students)</span>
            <button type="button" onClick={addExample} className="text-xs text-brand-400 hover:text-brand-300">+ Add example</button>
          </div>
          {examples.map((ex, i) => (
            <div key={i} className="bg-surface-muted rounded-lg p-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Example {i + 1}</span>
                {examples.length > 1 && <button type="button" onClick={() => removeExample(i)} className="text-xs text-red-400">Remove</button>}
              </div>
              <input value={ex.input} onChange={e => updateExample(i, 'input', e.target.value)} className="input-field text-xs" placeholder="Input: nums = [2,7,11,15], target = 9" />
              <input value={ex.output} onChange={e => updateExample(i, 'output', e.target.value)} className="input-field text-xs" placeholder="Output: [0,1]" />
              <input value={ex.explanation} onChange={e => updateExample(i, 'explanation', e.target.value)} className="input-field text-xs" placeholder="Explanation (optional)" />
            </div>
          ))}
        </div>

        {/* Test cases */}
        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-white">Test cases (used for auto-grading)</span>
            <button type="button" onClick={addTestCase} className="text-xs text-brand-400 hover:text-brand-300">+ Add test case</button>
          </div>
          <p className="text-xs text-slate-500">Input format must exactly match what your starter code reads via stdin. Expected output must match exactly what gets printed.</p>
          {testCases.map((tc, i) => (
            <div key={i} className="bg-surface-muted rounded-lg p-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Test case {i + 1}</span>
                {testCases.length > 1 && <button type="button" onClick={() => removeTestCase(i)} className="text-xs text-red-400">Remove</button>}
              </div>
              <textarea value={tc.input} onChange={e => updateTestCase(i, 'input', e.target.value)} rows={2} className="input-field text-xs font-mono resize-none" placeholder={'stdin input, use \\n between lines e.g.\n4\n2 7 11 15\n9'} />
              <input value={tc.expected_output} onChange={e => updateTestCase(i, 'expected_output', e.target.value)} className="input-field text-xs font-mono" placeholder="Expected stdout output" />
            </div>
          ))}
        </div>

        {/* Starter code */}
        <div className="card space-y-3">
          <span className="text-sm font-medium text-white">Starter code per language</span>
          {LANGUAGES.map(lang => (
            <div key={lang}>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase">{lang}</label>
              <textarea
                value={starterCode[lang]}
                onChange={e => setStarterCode(prev => ({ ...prev, [lang]: e.target.value }))}
                rows={5}
                className="input-field text-xs font-mono resize-none"
                placeholder={`Starter code for ${lang}...`}
              />
            </div>
          ))}
        </div>

        {error && (
          <p className="text-red-400 text-xs bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">{error}</p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? 'Creating…' : 'Create problem'}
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
