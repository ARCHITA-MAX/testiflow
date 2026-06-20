'use client'

import { useState } from 'react'

export default function ImproveButton({
  text,
  context,
  onImproved,
}: {
  text: string
  context: string
  onImproved: (improved: string) => void
}) {
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    if (!text.trim() || loading) return
    setLoading(true)
    try {
      const res = await fetch('/api/resume/improve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, context }),
      })
      const data = await res.json()
      if (data.improved) onImproved(data.improved)
    } catch (err) {
      console.error('Improve failed:', err)
    }
    setLoading(false)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading || !text.trim()}
      className="text-xs px-2 py-1 rounded-md border border-brand-700/50 bg-brand-900/20 text-brand-300 hover:bg-brand-900/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 flex items-center gap-1"
    >
      {loading ? (
        <>⏳ Improving…</>
      ) : (
        <>✨ Improve with AI</>
      )}
    </button>
  )
}
