import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { InterviewSession } from '@/lib/interview-types'

export default async function InterviewReportPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const { data } = await supabase.from('interview_sessions').select('*').eq('id', params.id).single()
  const session = data as InterviewSession | null

  if (!session || !session.report) notFound()

  const report = session.report
  const scoreColor = report.overall_score >= 7 ? 'text-green-400' : report.overall_score >= 5 ? 'text-yellow-400' : 'text-red-400'

  return (
    <div className="min-h-screen bg-surface p-8">
      <div className="max-w-3xl mx-auto">
        <Link href="/practice" className="text-slate-500 hover:text-white text-sm transition-colors mb-6 inline-block">← Practice</Link>

        {/* Header */}
        <div className="card text-center mb-6 py-8">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">
            {session.interview_type === 'hr' ? 'HR Interview' : 'Technical Interview'} · {session.role_target}
          </p>
          <div className={`text-6xl font-bold ${scoreColor} mb-2`}>{report.overall_score}<span className="text-2xl text-slate-600">/10</span></div>
          <p className="text-slate-300 text-sm max-w-lg mx-auto leading-relaxed mt-3">{report.summary}</p>
        </div>

        {/* Strengths & improvements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="card">
            <h3 className="text-sm font-medium text-green-400 mb-3">✓ Strengths</h3>
            <ul className="space-y-2">
              {report.strengths.map((s, i) => (
                <li key={i} className="text-sm text-slate-300 flex gap-2">
                  <span className="text-green-400 shrink-0">•</span> {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3 className="text-sm font-medium text-yellow-400 mb-3">↗ Areas to improve</h3>
            <ul className="space-y-2">
              {report.improvements.map((s, i) => (
                <li key={i} className="text-sm text-slate-300 flex gap-2">
                  <span className="text-yellow-400 shrink-0">•</span> {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Per-question breakdown */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-white mb-3">Question-by-question breakdown</h3>
          <div className="space-y-3">
            {report.per_question_feedback.map((q, i) => {
              const qColor = q.score >= 7 ? 'text-green-400 bg-green-950/30 border-green-900/30' : q.score >= 5 ? 'text-yellow-400 bg-yellow-950/30 border-yellow-900/30' : 'text-red-400 bg-red-950/30 border-red-900/30'
              return (
                <div key={i} className="card">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <p className="text-sm font-medium text-white">Q{i + 1}: {q.question}</p>
                    <span className={`badge border shrink-0 text-xs ${qColor}`}>{q.score}/10</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-2"><strong className="text-slate-400">Your answer:</strong> {q.answer}</p>
                  <p className="text-sm text-slate-300">{q.feedback}</p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex gap-3">
          <Link href="/practice/interview/setup" className="btn-primary flex-1 text-center py-3">Try another interview</Link>
          <Link href="/practice" className="btn-ghost flex-1 text-center py-3">Back to Practice</Link>
        </div>
      </div>
    </div>
  )
}
