'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { ApplicationStatus } from '@/lib/jobs-types'

export default function StatusButtons({ applicationId, currentStatus }: { applicationId: string; currentStatus: ApplicationStatus }) {
  const router = useRouter()
  const [updating, setUpdating] = useState(false)

  async function setStatus(status: ApplicationStatus) {
    setUpdating(true)
    const supabase = createClient()
    await supabase.from('applications').update({ status }).eq('id', applicationId)
    setUpdating(false)
    router.refresh()
  }

  const options: { status: ApplicationStatus; label: string; activeClass: string }[] = [
    { status: 'shortlisted', label: 'Shortlist', activeClass: 'bg-blue-600 border-blue-500 text-white' },
    { status: 'selected', label: 'Select', activeClass: 'bg-green-600 border-green-500 text-white' },
    { status: 'rejected', label: 'Reject', activeClass: 'bg-red-600 border-red-500 text-white' },
  ]

  return (
    <div className="flex gap-2">
      {options.map(opt => (
        <button
          key={opt.status}
          onClick={() => setStatus(opt.status)}
          disabled={updating}
          className={`text-xs px-3 py-1.5 rounded-lg border transition-all disabled:opacity-50 ${
            currentStatus === opt.status
              ? opt.activeClass
              : 'bg-surface-muted border-surface-border text-slate-400 hover:border-slate-500 hover:text-white'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
