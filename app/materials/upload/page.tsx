'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const DOMAINS = [
  'Web Development',
  'Core CS (DSA, OS, DBMS, CN)',
  'AI / ML',
  'Data Science',
  'Cloud & DevOps',
  'Cybersecurity',
  'Android / iOS',
]

const TOPICS: Record<string, string[]> = {
  'Web Development':              ['HTML & CSS', 'JavaScript', 'React', 'Next.js', 'Node.js', 'TypeScript', 'MongoDB', 'Other'],
  'Core CS (DSA, OS, DBMS, CN)': ['Arrays & Strings', 'Linked Lists', 'Trees & Graphs', 'Dynamic Programming', 'Operating Systems', 'DBMS', 'Computer Networks', 'Other'],
  'AI / ML':                      ['Machine Learning Fundamentals', 'Deep Learning', 'NLP', 'Computer Vision', 'Generative AI', 'Other'],
  'Data Science':                 ['Python for Data Science', 'Data Analysis', 'SQL', 'Data Visualization', 'Statistics', 'Other'],
  'Cloud & DevOps':               ['AWS', 'Google Cloud', 'Azure', 'Docker', 'Kubernetes', 'Git & GitHub', 'CI/CD', 'Other'],
  'Cybersecurity':                ['Ethical Hacking', 'Network Security', 'Web Security', 'Cryptography', 'Other'],
  'Android / iOS':                ['Android (Kotlin)', 'Android (Java)', 'Flutter', 'React Native', 'Swift (iOS)', 'Other'],
}

export default function UploadMaterialPage() {
  const router  = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const [form, setForm] = useState({
    title: '', description: '', domain: '', topic: '', subtopic: '',
    resource_type: 'video', difficulty: 'beginner',
    youtube_url: '', external_url: '', duration_mins: '',
  })
  const [file, setFile] = useState<File | null>(null)

  function update(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value, ...(field === 'domain' ? { topic: '' } : {}) }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('Not logged in'); setLoading(false); return }

    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()

    if (!['contributor', 'admin'].includes(profile?.role ?? '')) {
      setError('You need contributor access to upload. Request it from your profile page.')
      setLoading(false)
      return
    }

    let file_path: string | null = null
    if ((form.resource_type === 'pdf' || form.resource_type === 'notes') && file) {
      const ext  = file.name.split('.').pop()
      const path = `${form.domain.replace(/[^a-z0-9]/gi, '-').toLowerCase()}/${form.topic.replace(/[^a-z0-9]/gi, '-').toLowerCase()}/${crypto.randomUUID()}.${ext}`
      const { error: uploadErr } = await supabase.storage
        .from('materials').upload(path, file)
      if (uploadErr) { setError('Upload failed: ' + uploadErr.message); setLoading(false); return }
      file_path = path
    }

    const { error: dbErr } = await supabase.from('materials').insert({
      title:         form.title,
      description:   form.description || null,
      domain:        form.domain,
      topic:         form.topic,
      subtopic:      form.subtopic || null,
      resource_type: form.resource_type as any,
      difficulty:    form.difficulty as any,
      youtube_url:   form.youtube_url || null,
      external_url:  form.external_url || null,
      file_path,
      duration_mins: form.duration_mins ? parseInt(form.duration_mins) : null,
      uploaded_by:   user.id,
      is_approved:   false,
      view_count:    0,
    })

    if (dbErr) setError(dbErr.message)
    else router.push('/materials?uploaded=1')
    setLoading(false)
  }

  const availableTopics = form.domain ? TOPICS[form.domain] ?? [] : []

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-semibold text-white mb-1">Add a resource</h1>
      <p className="text-slate-400 text-sm mb-6">Submitted resources are reviewed by admins before going live.</p>

      <form onSubmit={handleSubmit} className="space-y-5 card">

        {/* Resource type */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">Resource type</label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { value: 'video',   icon: '🎥', label: 'Video' },
              { value: 'pdf',     icon: '📄', label: 'PDF' },
              { value: 'article', icon: '🔗', label: 'Article' },
              { value: 'notes',   icon: '📝', label: 'Notes' },
            ].map(t => (
              <button key={t.value} type="button" onClick={() => update('resource_type', t.value)}
                className={`py-2.5 rounded-lg text-xs border transition-all flex flex-col items-center gap-1 ${
                  form.resource_type === t.value
                    ? 'bg-brand-600 border-brand-500 text-white'
                    : 'bg-surface-muted border-surface-border text-slate-400 hover:border-slate-500'
                }`}>
                <span className="text-lg">{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <Field label="Title" required>
          <input value={form.title} onChange={e => update('title', e.target.value)} required
            placeholder="e.g. React Hooks Full Course — useState, useEffect, useContext"
            className="input-field" />
        </Field>

        <Field label="Description">
          <textarea value={form.description} onChange={e => update('description', e.target.value)}
            placeholder="What will students learn from this?" rows={2}
            className="input-field resize-none" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Domain" required>
            <select value={form.domain} onChange={e => update('domain', e.target.value)} required className="input-field">
              <option value="">Select domain</option>
              {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Topic" required>
            <select value={form.topic} onChange={e => update('topic', e.target.value)} required
              disabled={!form.domain} className="input-field disabled:opacity-50">
              <option value="">Select topic</option>
              {availableTopics.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Difficulty">
            <select value={form.difficulty} onChange={e => update('difficulty', e.target.value)} className="input-field">
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </Field>
          {form.resource_type === 'video' && (
            <Field label="Duration (minutes)">
              <input value={form.duration_mins} onChange={e => update('duration_mins', e.target.value)}
                type="number" placeholder="e.g. 120" className="input-field" />
            </Field>
          )}
        </div>

        {/* Content field based on type */}
        {form.resource_type === 'video' && (
          <Field label="YouTube URL" required>
            <input value={form.youtube_url} onChange={e => update('youtube_url', e.target.value)}
              required type="url" placeholder="https://www.youtube.com/watch?v=..."
              className="input-field" />
          </Field>
        )}

        {form.resource_type === 'article' && (
          <Field label="Article URL" required>
            <input value={form.external_url} onChange={e => update('external_url', e.target.value)}
              required type="url" placeholder="https://..." className="input-field" />
          </Field>
        )}

        {(form.resource_type === 'pdf' || form.resource_type === 'notes') && (
          <Field label="Upload file" required>
            <input type="file" accept=".pdf,.doc,.docx" required
              onChange={e => setFile(e.target.files?.[0] ?? null)}
              className="input-field cursor-pointer file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:bg-brand-600 file:text-white hover:file:bg-brand-500" />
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
