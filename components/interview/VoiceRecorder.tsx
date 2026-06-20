'use client'

import { useState, useRef } from 'react'

export default function VoiceRecorder({
  onTranscribed,
  disabled,
}: {
  onTranscribed: (text: string) => void
  disabled?: boolean
}) {
  const [recording, setRecording] = useState(false)
  const [transcribing, setTranscribing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  async function startRecording() {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      chunksRef.current = []

      mediaRecorder.ondataavailable = e => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        stream.getTracks().forEach(t => t.stop())
        await transcribe(blob)
      }

      mediaRecorder.start()
      mediaRecorderRef.current = mediaRecorder
      setRecording(true)
    } catch {
      setError('Microphone access denied. Please allow microphone permissions and try again.')
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop()
    setRecording(false)
  }

  async function transcribe(blob: Blob) {
    setTranscribing(true)
    try {
      const formData = new FormData()
      formData.append('audio', blob, 'recording.webm')

      const res = await fetch('/api/interview/transcribe', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (data.text) {
        onTranscribed(data.text)
      } else {
        setError('Could not transcribe audio. Try again.')
      }
    } catch {
      setError('Transcription failed. Try again.')
    }
    setTranscribing(false)
  }

  return (
    <div className="flex flex-col items-center gap-3 py-6">
      <button
        onClick={recording ? stopRecording : startRecording}
        disabled={disabled || transcribing}
        className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl transition-all disabled:opacity-50 ${
          recording
            ? 'bg-red-600 hover:bg-red-500 animate-pulse'
            : 'bg-brand-600 hover:bg-brand-500'
        }`}
      >
        {transcribing ? '⏳' : recording ? '⏹' : '🎤'}
      </button>
      <p className="text-xs text-slate-500">
        {transcribing ? 'Transcribing your answer…' : recording ? 'Recording… click to stop' : 'Click to record your answer'}
      </p>
      {error && (
        <p className="text-red-400 text-xs bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2 max-w-xs text-center">{error}</p>
      )}
    </div>
  )
}
