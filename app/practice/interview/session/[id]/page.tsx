'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { InterviewSession } from '@/lib/interview-types'
import VoiceRecorder from '@/components/interview/VoiceRecorder'

export default function InterviewSessionPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [session, setSession] = useState<InterviewSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [textAnswer, setTextAnswer] = useState('')
  const [voiceAnswer, setVoiceAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [answers, setAnswers] = useState<{ question: string; answer: string }[]>([])

  useEffect(() => {
    loadSession()
  }, [params.id])

  async function loadSession() {
    const supabase = createClient()
    const { data } = await supabase.from('interview_sessions').select('*').eq('id', params.id).single()
    if (data) {
      setSession(data as InterviewSession)
      setAnswers((data.answers as any[]) ?? [])
      setCurrentIdx((data.answers as any[])?.length ?? 0)
    }
    setLoading(false)
  }

  async function submitAnswer() {
    if (!session) return
    const answerText = session.interview_type === 'hr' ? voiceAnswer : textAnswer
    if (!answerText.trim()) return

    setSubmitting(true)
    const currentQuestion = session.questions[currentIdx].question
    const newAnswers = [...answers, { question: currentQuestion, answer: answerText }]
    setAnswers(newAnswers)

    const supabase = createClient()
    await supabase.from('interview_sessions').update({ answers: newAnswers }).eq('id', session.id)

    setTextAnswer('')
    setVoiceAnswer('')

    if (currentIdx + 1 >= session.questions.length) {
      // Last question — generate report
      await finishInterview(newAnswers)
    } else {
      setCurrentIdx(prev => prev + 1)
      setSubmitting(false)
    }
  }

  async function finishInterview(finalAnswers: { question: string; answer: string }[]) {
    if (!session) return

    try {
      const res = await fetch('/api/interview/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interviewType: session.interview_type,
          roleTarget: session.role_target,
          qaList: finalAnswers,
        }),
      })
      const data = await res.json()

      const supabase = createClient()
      await supabase.from('interview_sessions').update({
        status: 'completed',
        report: data.report ?? null,
        completed_at: new Date().toISOString(),
      }).eq('id', session.id)

      router.push(`/practice/interview/report/${session.id}`)
    } catch {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen text-slate-500 text-sm">Loading interview…</div>
  }

  if (!session) {
    return <div className="flex items-center justify-center h-screen text-slate-500 text-sm">Interview not found.</div>
  }

  const currentQuestion = session.questions[currentIdx]?.question
  const progress = ((currentIdx) / session.questions.length) * 100

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-slate-500 mb-2">
            <span>Question {currentIdx + 1} of {session.questions.length}</span>
            <span className="capitalize">{session.interview_type} Interview · {session.role_target}</span>
          </div>
          <div className="h-1.5 bg-surface-muted rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Question card */}
        <div className="card mb-6">
          <p className="text-xs text-slate-500 mb-2">
            {session.interview_type === 'hr' ? '🎙️ Speak your answer' : '💻 Type your answer'}
          </p>
          <h2 className="text-lg text-white font-medium leading-relaxed">{currentQuestion}</h2>
        </div>

        {/* Answer input */}
        {session.interview_type === 'hr' ? (
          <div className="card">
            <VoiceRecorder
              disabled={submitting}
              onTranscribed={text => setVoiceAnswer(prev => prev ? `${prev} ${text}` : text)}
            />
            {voiceAnswer && (
              <div className="bg-surface-muted rounded-lg p-3 mt-2">
                <p className="text-xs text-slate-500 mb-1">Transcribed answer:</p>
                <p className="text-sm text-slate-300">{voiceAnswer}</p>
                <button onClick={() => setVoiceAnswer('')} className="text-xs text-red-400 hover:text-red-300 mt-2">Clear & re-record</button>
              </div>
            )}
          </div>
        ) : (
          <div className="card">
            <textarea
              value={textAnswer}
              onChange={e => setTextAnswer(e.target.value)}
              rows={6}
              className="input-field resize-none"
              placeholder="Type your answer here..."
              disabled={submitting}
            />
          </div>
        )}

        <button
          onClick={submitAnswer}
          disabled={submitting || (session.interview_type === 'hr' ? !voiceAnswer.trim() : !textAnswer.trim())}
          className="btn-primary w-full py-3 mt-4 disabled:opacity-50"
        >
          {submitting
            ? (currentIdx + 1 >= session.questions.length ? 'Generating your report…' : 'Saving…')
            : (currentIdx + 1 >= session.questions.length ? 'Finish interview →' : 'Next question →')}
        </button>
      </div>
    </div>
  )
}
