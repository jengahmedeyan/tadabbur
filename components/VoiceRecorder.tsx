'use client'

import { useEffect, useRef, useState } from 'react'

interface VoiceRecorderProps {
  onTranscript: (text: string) => void
  language?: string
}

// Web Speech API types — not universally in lib.dom.d.ts
type SpeechRecognitionCtor = new () => SpeechRecognitionInstance
interface SpeechRecognitionInstance {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
}
interface SpeechRecognitionResultEvent {
  resultIndex: number
  results: SpeechRecognitionResultList
}
declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
}

export default function VoiceRecorder({ onTranscript, language = 'en-US' }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [interim, setInterim] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)

  useEffect(() => {
    setIsSupported(
      typeof window !== 'undefined' &&
        ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window),
    )
  }, [])

  function startRecording() {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!SR) return

    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = language

    recognition.onresult = (event: SpeechRecognitionResultEvent) => {
      let interimTranscript = ''
      let finalTranscript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += t
        } else {
          interimTranscript += t
        }
      }
      setInterim(interimTranscript)
      if (finalTranscript) {
        onTranscript(finalTranscript)
        setInterim('')
      }
    }

    recognition.onerror = () => {
      setIsRecording(false)
      setInterim('')
    }

    recognition.onend = () => {
      setIsRecording(false)
      setInterim('')
    }

    recognition.start()
    recognitionRef.current = recognition
    setIsRecording(true)
  }

  function stopRecording() {
    recognitionRef.current?.stop()
    setIsRecording(false)
    setInterim('')
  }

  if (!isSupported) return null

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <button
        onClick={isRecording ? stopRecording : startRecording}
        aria-label={isRecording ? 'Stop recording' : 'Start voice recording'}
        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
          isRecording
            ? 'bg-red-500 text-white animate-pulse'
            : 'bg-teal-50 border border-teal-200 text-teal-700 hover:bg-teal-100'
        }`}
      >
        {isRecording ? (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path d="M12 1a4 4 0 0 1 4 4v7a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2v7a2 2 0 0 0 4 0V5a2 2 0 0 0-2-2zM8 12a1 1 0 0 1 1 1 3 3 0 0 0 6 0 1 1 0 1 1 2 0 5 5 0 0 1-4 4.9V20h2a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2h2v-2.1A5 5 0 0 1 7 13a1 1 0 0 1 1-1z" />
          </svg>
        )}
        {isRecording ? 'Stop recording' : 'Speak your reflection'}
      </button>
      {interim && (
        <span className="text-sm text-gray-400 italic truncate max-w-xs">
          &ldquo;{interim}&rdquo;
        </span>
      )}
    </div>
  )
}
