'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

const LANGUAGES: Record<string, { id: number; label: string; mono: string; default: string }> = {
  cpp: {
    id: 54, label: 'C++', mono: 'cpp',
    default: `#include <bits/stdc++.h>
using namespace std;

int main() {
    // Your code here
    cout << "Hello, TestiFlow!" << endl;
    return 0;
}`,
  },
  c: {
    id: 50, label: 'C', mono: 'c',
    default: `#include <stdio.h>

int main() {
    // Your code here
    printf("Hello, TestiFlow!\\n");
    return 0;
}`,
  },
  java: {
    id: 62, label: 'Java', mono: 'java',
    default: `public class Solution {
    public static void main(String[] args) {
        // Your code here
        System.out.println("Hello, TestiFlow!");
    }
}`,
  },
  python: {
    id: 71, label: 'Python', mono: 'python',
    default: `# Your code here
print("Hello, TestiFlow!")`,
  },
  javascript: {
    id: 63, label: 'JavaScript', mono: 'javascript',
    default: `// Your code here
console.log("Hello, TestiFlow!");`,
  },
}

export default function PlaygroundPage() {
  const [language, setLanguage] = useState('cpp')
  const [code, setCode]         = useState(LANGUAGES.cpp.default)
  const [stdin, setStdin]       = useState('')
  const [output, setOutput]     = useState('')
  const [running, setRunning]   = useState(false)
  const [showStdin, setShowStdin] = useState(false)
  const editorRef  = useRef<any>(null)
  const monacoRef  = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    initEditor()
    return () => { editorRef.current?.dispose() }
  }, [])

  useEffect(() => {
    if (editorRef.current && monacoRef.current) {
      const val = editorRef.current.getValue()
      const oldDefault = Object.values(LANGUAGES).find(l => l.default === val)
      if (oldDefault) {
        editorRef.current.setValue(LANGUAGES[language].default)
        setCode(LANGUAGES[language].default)
      }
      monacoRef.current.editor.setModelLanguage(
        editorRef.current.getModel(),
        LANGUAGES[language].mono
      )
    }
  }, [language])

  async function initEditor() {
    if (!containerRef.current || editorRef.current) return
    const monaco = await import('monaco-editor')

    monaco.editor.defineTheme('testiflow-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#0f0f12',
        'editor.lineHighlightBackground': '#16161d',
        'editorLineNumber.foreground': '#2a2a38',
        'editorLineNumber.activeForeground': '#6366f1',
      },
    })

    const editor = monaco.editor.create(containerRef.current, {
      value: code,
      language: 'cpp',
      theme: 'testiflow-dark',
      fontSize: 14,
      fontFamily: "'JetBrains Mono', monospace",
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      padding: { top: 16, bottom: 16 },
      automaticLayout: true,
      tabSize: 4,
      wordWrap: 'on',
    })

    editor.onDidChangeModelContent(() => setCode(editor.getValue()))
    editorRef.current = editor
    monacoRef.current = monaco
  }

  async function runCode() {
    if (!code.trim()) return
    setRunning(true)
    setOutput('')

    try {
      const body = {
        source_code: btoa(unescape(encodeURIComponent(code))),
        language_id: LANGUAGES[language].id,
        ...(stdin.trim() && { stdin: btoa(unescape(encodeURIComponent(stdin))) }),
      }

      const res = await fetch('https://ce.judge0.com/submissions?base64_encoded=true&wait=true', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (data.stdout) {
        setOutput(decodeURIComponent(escape(atob(data.stdout))))
      } else if (data.stderr) {
        setOutput('⚠ Runtime Error:\n' + decodeURIComponent(escape(atob(data.stderr))))
      } else if (data.compile_output) {
        setOutput('⚠ Compile Error:\n' + decodeURIComponent(escape(atob(data.compile_output))))
      } else {
        setOutput('(no output)')
      }
    } catch {
      setOutput('⚠ Failed to connect to code runner. Check your internet connection.')
    }

    setRunning(false)
  }

  return (
    <div className="flex flex-col h-screen bg-surface overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-surface-border shrink-0">
        <Link href="/practice" className="text-slate-500 hover:text-white text-sm transition-colors">←</Link>
        <span className="text-white font-medium text-sm">Playground</span>

        <select
          value={language}
          onChange={e => setLanguage(e.target.value)}
          className="ml-3 bg-surface-muted border border-surface-border text-white text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {Object.entries(LANGUAGES).map(([key, l]) => (
            <option key={key} value={key}>{l.label}</option>
          ))}
        </select>

        <button
          onClick={() => setShowStdin(s => !s)}
          className={`ml-auto text-xs px-3 py-1.5 rounded-lg border transition-all ${
            showStdin
              ? 'bg-surface-muted border-slate-500 text-white'
              : 'border-surface-border text-slate-500 hover:text-white'
          }`}
        >
          {showStdin ? 'Hide' : 'Custom'} Input
        </button>

        <button
          onClick={runCode}
          disabled={running}
          className="btn-primary text-xs py-1.5 px-5 disabled:opacity-50"
        >
          {running ? '⏳ Running…' : '▶ Run'}
        </button>
      </div>

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor */}
        <div className="flex-1 overflow-hidden" ref={containerRef} />

        {/* Output panel */}
        <div className="w-80 flex flex-col border-l border-surface-border">
          {/* Custom input */}
          {showStdin && (
            <div className="border-b border-surface-border p-3 shrink-0">
              <p className="text-xs text-slate-500 mb-2 font-medium">Custom Input (stdin)</p>
              <textarea
                value={stdin}
                onChange={e => setStdin(e.target.value)}
                placeholder="Enter input here..."
                rows={4}
                className="w-full bg-surface-muted border border-surface-border text-white text-xs font-mono rounded-lg p-2.5 resize-none focus:outline-none focus:ring-1 focus:ring-brand-500 placeholder-slate-600"
              />
            </div>
          )}

          {/* Output */}
          <div className="flex-1 p-3 overflow-y-auto">
            <p className="text-xs text-slate-500 mb-2 font-medium">Output</p>
            {running ? (
              <div className="flex items-center gap-2 text-slate-500 text-xs">
                <span className="animate-spin">⏳</span> Running your code…
              </div>
            ) : output ? (
              <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
                {output}
              </pre>
            ) : (
              <p className="text-slate-600 text-xs">Click Run to see output</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
