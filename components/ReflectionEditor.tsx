'use client'

import { useState } from 'react'
import { useSession, signIn } from 'next-auth/react'
import VoiceRecorder from './VoiceRecorder'

interface ReflectionEditorProps {
  value: string
  onChange: (text: string) => void
  onSubmit: (text: string, isPublic: boolean, inputMethod: 'text' | 'voice') => void
  isLoading?: boolean
  placeholder?: string
}

const STARTER = 'Today, reflecting on this verse, I notice that '

export default function ReflectionEditor({
  value,
  onChange,
  onSubmit,
  isLoading = false,
  placeholder,
}: ReflectionEditorProps) {
  const { data: session } = useSession()
  const [isPublic, setIsPublic] = useState(false)
  const [inputMethod, setInputMethod] = useState<'text' | 'voice'>('text')

  const wordCount = value.trim().split(/\s+/).filter(Boolean).length
  const minWords = 20
  const canSubmit = wordCount >= minWords && !isLoading

  function handleVoiceTranscript(transcript: string) {
    onChange((value ? value + ' ' : '') + transcript)
  }

  function handleSubmit() {
    if (!session) {
      signIn()
      return
    }
    if (canSubmit) {
      onSubmit(value, isPublic, inputMethod)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
      {/* Mode toggle */}
      <div className="flex items-center gap-1 mb-4 bg-gray-100 dark:bg-gray-700 rounded-lg p-1 w-fit">
        <button
          onClick={() => setInputMethod('text')}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            inputMethod === 'text'
              ? 'bg-white dark:bg-gray-600 text-gray-800 dark:text-gray-100 shadow-sm'
              : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          Type
        </button>
        <button
          onClick={() => setInputMethod('voice')}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            inputMethod === 'voice'
              ? 'bg-white dark:bg-gray-600 text-gray-800 dark:text-gray-100 shadow-sm'
              : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          Voice
        </button>
      </div>

      {inputMethod === 'text' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Write your reflection on the verse"
          placeholder={placeholder ?? `${STARTER}…`}
          rows={5}
          className="w-full resize-none rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 p-4 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition"
        />
      ) : (
        <div className="rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 p-4 min-h-[120px] flex flex-col gap-3">
          <VoiceRecorder onTranscript={handleVoiceTranscript} />
          {value ? (
            <p className="text-gray-700 dark:text-gray-200 text-sm leading-relaxed">{value}</p>
          ) : (
            <p className="text-gray-400 dark:text-gray-500 text-sm italic">
              Tap the button above and speak your reflection…
            </p>
          )}
          {value && (
            <button
              onClick={() => onChange('')}
              className="text-xs text-red-400 hover:text-red-600 dark:hover:text-red-300 text-left"
            >
              Clear transcript
            </button>
          )}
        </div>
      )}

      {/* Word count + public toggle */}
      <div className="flex items-center justify-between mt-2 mb-4">
        <span
          className={`text-xs ${wordCount < minWords ? 'text-gray-400 dark:text-gray-500' : 'text-teal-600 dark:text-teal-400'}`}
          aria-live="polite"
        >
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
          {wordCount < minWords && ` (${minWords - wordCount} more to unlock)`}
        </span>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <span className="text-xs text-gray-500 dark:text-gray-400">Share with community</span>
          <button
            role="switch"
            aria-checked={isPublic}
            onClick={() => setIsPublic((p) => !p)}
            className={`relative w-9 h-5 rounded-full transition-colors ${
              isPublic ? 'bg-teal-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                isPublic ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </label>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!canSubmit && !!session}
        className={`w-full py-3 rounded-xl font-semibold text-white transition-all ${
          canSubmit
            ? 'bg-teal-600 hover:bg-teal-700 shadow-sm hover:shadow-md'
            : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
        }`}
      >
        {isLoading
          ? 'Deepening your reflection…'
          : session
          ? 'Reflect & deepen ✦'
          : 'Sign in to reflect'}
      </button>

      {!session && (
        <p className="text-xs text-center text-gray-400 dark:text-gray-500 mt-2">
          You can write freely — sign in when you&rsquo;re ready to save
        </p>
      )}
    </div>
  )
}
