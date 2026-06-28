'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Sidebar from '@/components/layout/Sidebar'
import type { Roadmap, RoadmapWeek, RoadmapTopic } from '@/lib/roadmap-types'

export default function RoadmapDetailPage({ params }: { params: { id: string } }) {
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadRoadmap() }, [params.id])

  async function loadRoadmap() {
    const supabase = createClient()
    const { data } = await supabase.from('roadmaps').select('*').eq('id', params.id).single()
    setRoadmap(data as Roadmap)
    setLoading(false)
  }

  async function toggleTopic(weekIdx: number, topicId: string) {
    if (!roadmap) return
    const newContent = roadmap.content.map((week, wi) => {
      if (wi !== weekIdx) return week
      return {
        ...week,
        topics: week.topics.map(t =>
          t.id === topicId ? { ...t, done: !t.done } : t
        ),
      }
    })

    setRoadmap(prev => prev ? { ...prev, content: newContent } : null)
    setSaving(true)

    const supabase = createClient()
    await supabase.from('roadmaps').update({ content: newContent }).eq('id', params.id)
    setSaving(false)
  }

  async function deleteRoadmap() {
    if (!confirm('Delete this roadmap? This cannot be undone.')) return
    const supabase = createClient()
    await supabase.from('roadmaps').delete().eq('id', params.id)
    window.location.href = '/roadmap'
  }

  if (loading) {
    return (
      <div className="flex flex-col md:flex-row min-h-screen bg-surface">
        <Sidebar />
        <main className="flex-1 p-8 text-slate-500 text-sm">Loading roadmap…</main>
      </div>
    )
  }

  if (!roadmap) {
    return (
      <div className="flex flex-col md:flex-row min-h-screen bg-surface">
        <Sidebar />
        <main className="flex-1 p-8">
          <p className="text-slate-500 text-sm">Roadmap not found.</p>
          <Link href="/roadmap" className="text-brand-400 text-sm mt-2 inline-block">Back to roadmaps</Link>
        </main>
      </div>
    )
  }

  const totalTopics = roadmap.content.reduce((sum, w) => sum + w.topics.length, 0)
  const doneTopics  = roadmap.content.reduce((sum, w) => sum + w.topics.filter(t => t.done).length, 0)
  const pct = totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-surface">
      <Sidebar />
      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-6">
            <Link href="/roadmap" className="text-slate-500 hover:text-white text-sm transition-colors">
              Back
            </Link>
            <span className="text-slate-700">/</span>
            <span className="text-slate-400 text-sm truncate">{roadmap.title}</span>
          </div>

          {/* Header */}
          <div className="card mb-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-xl font-semibold text-white">{roadmap.title}</h1>
                <div className="flex flex-wrap gap-2 mt-2 text-xs text-slate-500">
                  {roadmap.domain && <span>{roadmap.domain}</span>}
                  {roadmap.level && <><span>·</span><span>{roadmap.level}</span></>}
                  {roadmap.timeline && <><span>·</span><span>{roadmap.timeline}</span></>}
                </div>
              </div>
              <button onClick={deleteRoadmap} className="text-xs text-red-400 hover:text-red-300 shrink-0">
                Delete
              </button>
            </div>

            {/* Progress bar */}
            <div className="mb-1">
              <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                <span>{doneTopics} of {totalTopics} topics completed</span>
                <span className={pct === 100 ? 'text-green-400' : 'text-brand-400'}>{pct}%</span>
              </div>
              <div className="h-2 bg-surface-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? 'bg-green-500' : 'bg-brand-500'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
            {saving && <p className="text-xs text-slate-600 mt-2">Saving…</p>}
          </div>

          {/* Weeks */}
          <div className="space-y-4">
            {roadmap.content.map((week, weekIdx) => {
              const weekDone = week.topics.filter(t => t.done).length
              const weekTotal = week.topics.length
              const allDone = weekDone === weekTotal

              return (
                <div key={weekIdx} className={`card transition-all ${allDone ? 'border-green-900/40' : ''}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        allDone ? 'bg-green-950/40 text-green-400' : 'bg-brand-900/40 text-brand-400'
                      }`}>
                        Week {week.week}
                      </span>
                      <h3 className="text-white font-medium text-sm">{week.title}</h3>
                    </div>
                    <span className="text-xs text-slate-500">{weekDone}/{weekTotal}</span>
                  </div>

                  <div className="space-y-2">
                    {week.topics.map((topic) => (
                      <div
                        key={topic.id}
                        onClick={() => toggleTopic(weekIdx, topic.id)}
                        className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                          topic.done
                            ? 'bg-green-950/20 border border-green-900/30'
                            : 'bg-surface-muted hover:bg-surface-border'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                          topic.done ? 'bg-green-500 border-green-500' : 'border-slate-600'
                        }`}>
                          {topic.done && (
                            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                              <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm font-medium transition-all ${topic.done ? 'text-slate-500 line-through' : 'text-white'}`}>
                            {topic.title}
                          </p>
                          {!topic.done && (
                            <>
                              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{topic.description}</p>
                              {topic.resources && (
                                <p className="text-xs text-brand-400 mt-1">Resource: {topic.resources}</p>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {pct === 100 && (
            <div className="card mt-6 text-center py-8 border-green-900/40 bg-green-950/10">
              <p className="text-green-400 font-medium text-lg mb-1">Roadmap complete!</p>
              <p className="text-slate-400 text-sm">You've finished all topics in this roadmap.</p>
              <Link href="/roadmap" className="btn-primary inline-block mt-4 text-sm">
                Create another roadmap
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
