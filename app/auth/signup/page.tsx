'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signUp } from '../actions'

export default function SignupPage() {
  const [error, setError]     = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    const result = await signUp(new FormData(e.currentTarget))
    if (result?.error)   setError(result.error)
    if (result?.success) setSuccess(result.success)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="text-white font-semibold text-xl tracking-tight">
            Testi<span className="text-brand-400">Flow</span>
          </Link>
          <p className="text-slate-400 text-sm mt-2">Create your free account</p>
        </div>

        <div className="card">
          {success ? (
            <div className="text-center py-4">
              <div className="text-green-400 text-sm font-medium mb-2">✓ Almost there!</div>
              <p className="text-slate-400 text-sm">{success}</p>
              <Link href="/auth/login" className="btn-ghost mt-4 inline-block text-sm">
                Back to login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Full name</label>
                <input
                  name="full_name"
                  type="text"
                  required
                  placeholder="Archita Agarwal"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="you@college.edu"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                <input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="Min. 8 characters"
                  className="input-field"
                />
              </div>

              {error && (
                <p className="text-red-400 text-xs bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>
          )}

          {!success && (
            <p className="text-center text-xs text-slate-500 mt-5">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-brand-400 hover:text-brand-300">
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
