'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const LANGUAGES: Record<string, { id: number; label: string; mono: string }> = {
  c:          { id: 50,  label: 'C',          mono: 'c' },
  cpp:        { id: 54,  label: 'C++',         mono: 'cpp' },
  java:       { id: 62,  label: 'Java',        mono: 'java' },
  python:     { id: 71,  label: 'Python',      mono: 'python' },
  javascript: { id: 63,  label: 'JavaScript',  mono: 'javascript' },
}

interface TestCase   { input: string; expected_output: string }
interface Example    { input: string; output: string; explanation?: string }
interface TestResult { input: string; expected: string; actual: string; passed: boolean }

interface Problem {
  id: string
  title: string
  slug: string
  description: string
  difficulty: string
  category: string
  company: string | null
  topic: string
  constraints: string
  examples: Example[]
  test_cases: TestCase[]
  starter_code: Record<string, string>
}

export default function ProblemPage({ params }: { params: { slug: string } }) {
  const [problem, setProblem]       = useState<Problem | null>(null)
  const [language, setLanguage]     = useState('cpp')
  const [code, setCode]             = useState('')
  const [running, setRunning]       = useState(false)
  const [results, setResults]       = useState<TestResult[] | null>(null)
  const [status, setStatus]         = useState<string | null>(null)
  const [activeTab, setActiveTab]   = useState<'description' | 'submissions'>('description')
  const editorRef     = useRef<any>(null)
  const monacoRef     = useRef<any>(null)
  const containerRef  = useRef<HTMLDivElement>(null)

  // Fetch problem on load
  useEffect(() => {
    fetchProblem()
  }, [params.slug])

  // Recreate editor whenever problem loads OR language changes
  useEffect(() => {
    // Dispose old editor instance first
    if (editorRef.current) {
      editorRef.current.dispose()
      editorRef.current = null
    }
    if (problem && containerRef.current) {
      initEditor(containerRef.current)
    }
    // Cleanup on unmount
    return () => {
      if (editorRef.current) {
        editorRef.current.dispose()
        editorRef.current = null
      }
    }
  }, [problem, language])

  async function fetchProblem() {
    const supabase = createClient()
    const { data } = await supabase
      .from('problems')
      .select('*')
      .eq('slug', params.slug)
      .single()
    if (data) {
      setProblem(data as any)
    }
  }

  async function initEditor(container: HTMLDivElement) {
    const monaco = await import('monaco-editor')

    monaco.editor.defineTheme('testiflow-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#16161d',
        'editor.lineHighlightBackground': '#1e1e2a',
        'editorLineNumber.foreground': '#3a3a50',
        'editorLineNumber.activeForeground': '#6366f1',
      },
    })

    const initialCode = problem?.starter_code[language] ?? ''
    setCode(initialCode)

    const editor = monaco.editor.create(container, {
      value: initialCode,
      language: LANGUAGES[language]?.mono ?? 'cpp',
      theme: 'testiflow-dark',
      fontSize: 14,
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      padding: { top: 12, bottom: 12 },
      lineNumbers: 'on',
      automaticLayout: true,
      tabSize: 4,
      wordWrap: 'on',
    })

    editor.onDidChangeModelContent(() => setCode(editor.getValue()))
    editorRef.current = editor
    monacoRef.current = monaco
  }

  async function runCode() {
    if (!problem || !code.trim()) return
    setRunning(true)
    setResults(null)
    setStatus(null)

    try {
      const testResults: TestResult[] = []

      for (const tc of problem.test_cases) {
        const encoded = {
          source_code: btoa(unescape(encodeURIComponent(code))),
          language_id: LANGUAGES[language].id,
          stdin:       btoa(unescape(encodeURIComponent(tc.input))),
        }

        const submitRes = await fetch('https://ce.judge0.com/submissions?base64_encoded=true&wait=true', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(encoded),
        })

        const result = await submitRes.json()
        const actual = result.stdout
          ? decodeURIComponent(escape(atob(result.stdout))).trim()
          : result.stderr
          ? '⚠ Runtime Error: ' + decodeURIComponent(escape(atob(result.stderr))).trim()
          : result.compile_output
          ? '⚠ Compile Error: ' + decodeURIComponent(escape(atob(result.compile_output))).trim()
          : '(no output)'

        testResults.push({
          input:    tc.input,
          expected: tc.expected_output,
          actual,
          passed:   actual === tc.expected_output,
        })
      }

      setResults(testResults)
      const allPassed = testResults.every(r => r.passed)
      const newStatus = allPassed ? 'accepted' : 'wrong_answer'
      setStatus(newStatus)

      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from('submissions').insert({
          user_id:      user.id,
          problem_id:   problem.id,
          language,
          code,
          status:       newStatus,
          test_results: testResults,
          passed_count: testResults.filter(r => r.passed).length,
          total_count:  testResults.length,
        })
        await supabase.from('problem_status').upsert({
          user_id:    user.id,
          problem_id: problem.id,
          solved:     allPassed,
          attempted:  true,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id,problem_id' })
      }
    } catch (err) {
      setStatus('error')
      console.error(err)
    }

    setRunning(false)
  }

  if (!problem) return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-slate-500 text-sm">Loading problem…</div>
    </div>
  )

  const diffColor = { easy: 'text-green-400', medium: 'text-yellow-400', hard: 'text-red-400' }[problem.difficulty] ?? ''
  const passedCount = results?.filter(r => r.passed).length ?? 0

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      {/* LEFT PANEL — Problem */}
      <div className="w-[42%] flex flex-col border-r border-surface-border overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-border shrink-0">
          <Link href="/practice" className="text-slate-500 hover:text-white text-sm transition-colors">←</Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-white font-medium text-sm truncate">{problem.title}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-xs capitalize font-medium ${diffColor}`}>{problem.difficulty}</span>
              <span className="text-slate-700">·</span>
              <span className="text-xs text-slate-500">{problem.topic}</span>
              {problem.company && (
                <>
                  <span className="text-slate-700">·</span>
                  <span className="text-xs text-purple-400">{problem.company}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex border-b border-surface-border shrink-0">
          {(['description', 'submissions'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`px-5 py-2.5 text-xs font-medium capitalize transition-all border-b-2 ${
                activeTab === t
                  ? 'text-white border-brand-500'
                  : 'text-slate-500 border-transparent hover:text-white'
              }`}>
              {t}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'description' ? (
            <div className="prose-sm text-slate-300 space-y-4">
              <div className="text-sm leading-relaxed whitespace-pre-wrap"
                dangerouslySetInnerHTML={{ __html: problem.description.replace(/```[\s\S]*?```/g, m =>
                  `<pre class="bg-surface-muted rounded-lg p-3 text-xs font-mono overflow-x-auto my-3">${m.slice(3, -3).replace(/^[a-z]+\n/, '')}</pre>`
                ).replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
                  .replace(/`(.*?)`/g, '<code class="bg-surface-muted px-1.5 py-0.5 rounded text-xs font-mono text-brand-300">$1</code>')
                }} />

              <div className="space-y-3">
                {problem.examples.map((ex, i) => (
                  <div key={i} className="bg-surface-muted rounded-lg p-4">
                    <p className="text-xs font-medium text-white mb-2">Example {i + 1}</p>
                    <div className="space-y-1.5 text-xs font-mono">
                      <div><span className="text-slate-500">Input: </span><span className="text-slate-300">{ex.input}</span></div>
                      <div><span className="text-slate-500">Output: </span><span className="text-slate-300">{ex.output}</span></div>
                      {ex.explanation && <div><span className="text-slate-500">Explanation: </span><span className="text-slate-400">{ex.explanation}</span></div>}
                    </div>
                  </div>
                ))}
              </div>

              {problem.constraints && (
                <div>
                  <p className="text-xs font-medium text-white mb-2">Constraints</p>
                  <ul className="space-y-1">
                    {problem.constraints.split('|').map((c, i) => (
                      <li key={i} className="text-xs text-slate-400 font-mono">• {c.trim()}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <SubmissionsList problemId={problem.id} />
          )}
        </div>
      </div>

      {/* RIGHT PANEL — Editor */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-surface-border shrink-0">
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="bg-surface-muted border border-surface-border text-white text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            {Object.entries(LANGUAGES).map(([key, lang]) => (
              <option key={key} value={key}>{lang.label}</option>
            ))}
          </select>

          <button
            onClick={() => {
              if (problem && editorRef.current) {
                const resetCode = problem.starter_code[language] ?? ''
                editorRef.current.setValue(resetCode)
                setCode(resetCode)
              }
            }}
            className="text-xs text-slate-500 hover:text-white transition-colors ml-auto"
          >
            Reset
          </button>

          <button
            onClick={runCode}
            disabled={running}
            className="btn-primary text-xs py-1.5 px-4 disabled:opacity-50"
          >
            {running ? '⏳ Running…' : '▶ Run & Submit'}
          </button>
        </div>

        <div key={language} className="flex-1 overflow-hidden" ref={containerRef} />

        {results && (
          <div className="border-t border-surface-border shrink-0 max-h-56 overflow-y-auto">
            <div className={`flex items-center gap-3 px-5 py-3 border-b border-surface-border ${
              status === 'accepted' ? 'bg-green-950/30' : 'bg-red-950/20'
            }`}>
              <span className={`font-medium text-sm ${status === 'accepted' ? 'text-green-400' : 'text-red-400'}`}>
                {status === 'accepted' ? '✓ Accepted' : '✗ Wrong Answer'}
              </span>
              <span className="text-xs text-slate-500">
                {passedCount}/{results.length} test cases passed
              </span>
            </div>

            <div className="p-4 space-y-2">
              {results.map((r, i) => (
                <div key={i} className={`rounded-lg p-3 border text-xs ${
                  r.passed
                    ? 'bg-green-950/20 border-green-900/30'
                    : 'bg-red-950/20 border-red-900/30'
                }`}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={r.passed ? 'text-green-400' : 'text-red-400'}>
                      {r.passed ? '✓' : '✗'} Test {i + 1}
                    </span>
                  </div>
                  <div className="font-mono space-y-1 text-slate-400">
                    <div><span className="text-slate-600">Input:    </span>{r.input.replace(/\n/g, ' | ')}</div>
                    <div><span className="text-slate-600">Expected: </span><span className="text-white">{r.expected}</span></div>
                    {!r.passed && <div><span className="text-slate-600">Got:      </span><span className="text-red-300">{r.actual}</span></div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function SubmissionsList({ problemId }: { problemId: string }) {
  const [subs, setSubs] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('submissions')
        .select('*')
        .eq('user_id', user.id)
        .eq('problem_id', problemId)
        .order('created_at', { ascending: false })
        .limit(10)
      setSubs(data ?? [])
    }
    load()
  }, [problemId])

  if (!subs.length) return <p className="text-slate-500 text-sm">No submissions yet.</p>

  return (
    <div className="space-y-2">
      {subs.map(s => (
        <div key={s.id} className={`rounded-lg p-3 border text-xs ${
          s.status === 'accepted'
            ? 'bg-green-950/20 border-green-900/30'
            : 'bg-red-950/20 border-red-900/30'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`font-medium capitalize ${s.status === 'accepted' ? 'text-green-400' : 'text-red-400'}`}>
              {s.status.replace('_', ' ')}
            </span>
            <span className="text-slate-500 uppercase">{s.language}</span>
          </div>
          <div className="text-slate-500 mt-1">
            {s.passed_count}/{s.total_count} tests · {new Date(s.created_at).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  )
}
