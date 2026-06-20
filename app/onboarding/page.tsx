'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const BRANCHES = ['Computer Science', 'IT', 'AI & Data Science', 'Electronics', 'Mechanical', 'Civil', 'Other']
const YEARS    = [1, 2, 3, 4]

export default function OnboardingPage() {
  const router  = useRouter()
  const [step, setStep]       = useState(1)
  const [loading, setLoading] = useState(false)
  const [form, setForm]       = useState({ college: '', branch: '', year: '', role: 'student' })

  function update(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function finish() {
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase
      .from('profiles')
      .update({ college: form.college, branch: form.branch, year: parseInt(form.year), role: form.role as any })
      .eq('id', user.id)

    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1,2].map(s => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-all ${s <= step ? 'bg-brand-500' : 'bg-surface-muted'}`} />
          ))}
        </div>

        <div className="card">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-white font-semibold text-lg">Tell us about yourself</h2>
                <p className="text-slate-500 text-sm mt-1">Help us personalise your experience</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">College / University</label>
                <input
                  value={form.college}
                  onChange={e => update('college', e.target.value)}
                  placeholder="Graphic Era University"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Branch</label>
                <select
                  value={form.branch}
                  onChange={e => update('branch', e.target.value)}
                  className="input-field"
                >
                  <option value="">Select branch</option>
                  {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Year</label>
                <div className="grid grid-cols-4 gap-2">
                  {YEARS.map(y => (
                    <button
                      key={y}
                      onClick={() => update('year', String(y))}
                      className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                        form.year === String(y)
                          ? 'bg-brand-600 border-brand-500 text-white'
                          : 'bg-surface-muted border-surface-border text-slate-400 hover:border-slate-500'
                      }`}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!form.college || !form.branch || !form.year}
                className="btn-primary w-full py-3"
              >
                Continue →
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-white font-semibold text-lg">How will you use TestiFlow?</h2>
                <p className="text-slate-500 text-sm mt-1">You can always change this later</p>
              </div>

              <div className="space-y-3">
                {[
                  { value: 'student', label: 'Student', desc: 'Prepare for internships & placements' },
                  { value: 'recruiter', label: 'Recruiter', desc: 'Post jobs and find talented students' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => update('role', opt.value)}
                    className={`w-full text-left p-4 rounded-lg border transition-all ${
                      form.role === opt.value
                        ? 'bg-brand-900/30 border-brand-600 text-white'
                        : 'bg-surface-muted border-surface-border text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    <div className="font-medium text-sm">{opt.label}</div>
                    <div className="text-xs mt-0.5 opacity-70">{opt.desc}</div>
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-ghost flex-1 py-3">← Back</button>
                <button onClick={finish} disabled={loading} className="btn-primary flex-1 py-3">
                  {loading ? 'Saving…' : 'Go to dashboard →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
