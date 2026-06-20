'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Listing } from '@/lib/jobs-types'

export default function ApplyButton({ listing, hasResume }: { listing: Listing; hasResume: boolean }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [answers, setAnswers] = useState<string[]>(listing.application_questions.map(() => ''))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // External apply mode — just open the link directly, no modal needed
  if (listing.apply_mode === 'external') {
    return (
      <a
        href={listing.external_url ?? '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary w-full text-center block"
      >
        Apply on company site ↗
      </a>
    )
  }

  async function handleApply() {
    setSubmitting(true)
    setError(null)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError('You must be logged in to apply.')
      setSubmitting(false)
      return
    }

    if (!hasResume) {
      setError('Please build your resume first before applying.')
      setSubmitting(false)
      return
    }

    // Fetch resume snapshot
    const { data: resume } = await supabase.from('resumes').select('data').eq('user_id', user.id).single()

    const questionAnswers = listing.application_questions.map((q, i) => ({
      question: q.question,
      answer: answers[i] ?? '',
    }))

    const { error: insertErr } = await supabase.from('applications').insert({
      listing_id: listing.id,
      student_id: user.id,
      resume_snapshot: resume?.data ?? null,
      cover_letter: coverLetter || null,
      answers: questionAnswers,
      status: 'applied',
    })

    if (insertErr) {
      setError(insertErr.message.includes('duplicate') ? 'You already applied to this listing.' : insertErr.message)
      setSubmitting(false)
      return
    }

    setSuccess(true)
    setSubmitting(false)
    setTimeout(() => {
      setOpen(false)
      router.refresh()
    }, 1500)
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary w-full">
        Apply now
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => !submitting && setOpen(false)}>
          <div className="bg-surface-card border border-surface-border rounded-xl max-w-lg w-full p-6 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {success ? (
              <div className="text-center py-8">
                <div className="text-3xl mb-3">✓</div>
                <p className="text-white font-medium">Application submitted!</p>
                <p className="text-slate-500 text-sm mt-1">We'll redirect you back shortly.</p>
              </div>
            ) : (
              <>
                <h2 className="text-white font-medium mb-1">Apply to {listing.title}</h2>
                <p className="text-slate-500 text-sm mb-5">{listing.company}</p>

                {!hasResume && (
                  <div className="bg-yellow-950/30 border border-yellow-900/40 text-yellow-400 text-xs rounded-lg p-3 mb-4">
                    You haven't built a resume yet. <a href="/resume" className="underline">Build one now</a> — it'll be attached to this application automatically.
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Cover letter (optional)</label>
                    <textarea
                      value={coverLetter}
                      onChange={e => setCoverLetter(e.target.value)}
                      rows={4}
                      className="input-field resize-none"
                      placeholder="Why are you a good fit for this role?"
                    />
                  </div>

                  {listing.apply_mode === 'internal_questions' && listing.application_questions.map((q, i) => (
                    <div key={i}>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">{q.question}</label>
                      <textarea
                        value={answers[i]}
                        onChange={e => setAnswers(prev => prev.map((a, idx) => idx === i ? e.target.value : a))}
                        rows={3}
                        className="input-field resize-none"
                      />
                    </div>
                  ))}

                  {error && (
                    <p className="text-red-400 text-xs bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">{error}</p>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button onClick={() => setOpen(false)} className="btn-ghost flex-1">Cancel</button>
                    <button onClick={handleApply} disabled={submitting || !hasResume} className="btn-primary flex-1 disabled:opacity-50">
                      {submitting ? 'Submitting…' : 'Submit application'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
