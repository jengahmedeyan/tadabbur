'use client'

import { useState } from 'react'

interface AIDeepeningProps {
  text: string
  isStreaming: boolean
  followUpQuestions: string[]
  verseKey?: string
  verseText?: string
  translation?: string
  onFollowUp?: (question: string) => void
}

export default function AIDeepening({
  text,
  isStreaming,
  followUpQuestions,
  verseKey,
  verseText,
  translation,
  onFollowUp,
}: AIDeepeningProps) {
  const [scholarQuestion, setScholarQuestion] = useState<string | null>(null)
  const [scholarText, setScholarText] = useState('')
  const [isLoadingScholar, setIsLoadingScholar] = useState(false)

  if (!text && !isStreaming) return null

  const paragraphs = text.split('\n\n').filter(Boolean)

  async function handleScholarMode(question: string) {
    if (!verseKey || !verseText || !translation) return
    setScholarQuestion(question)
    setScholarText('')
    setIsLoadingScholar(true)
    try {
      const res = await fetch('/api/scholar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verseKey, verseText, translation, question }),
      })
      const data = await res.json()
      setScholarText(data.response ?? '')
    } catch {
      setScholarText('Unable to load scholar perspective. Please try again.')
    } finally {
      setIsLoadingScholar(false)
    }
  }

  return (
    <div
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-teal-100 dark:border-teal-800 overflow-hidden animate-in slide-in-from-bottom-4 duration-500"
      aria-live="polite"
      aria-label="AI deepening response"
    >
      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-teal-700 to-teal-600 text-white">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden>✦</span>
          <span className="font-semibold">Deeper reflection</span>
          {isStreaming && (
            <span className="ml-auto flex gap-1 items-center text-teal-200 text-xs">
              <span className="animate-pulse">●</span> Thinking…
            </span>
          )}
        </div>
      </div>

      {/* Response text */}
      <div className="px-5 py-5 space-y-4">
        {paragraphs.map((para, i) => (
          <p key={i} className="text-gray-700 dark:text-gray-300 leading-relaxed">{para}</p>
        ))}
        {isStreaming && !text && (
          <div className="flex gap-1.5 items-center text-gray-400 dark:text-gray-500 text-sm">
            <span className="animate-bounce">●</span>
            <span className="animate-bounce" style={{ animationDelay: '0.15s' }}>●</span>
            <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>●</span>
          </div>
        )}
      </div>

      {/* Follow-up questions */}
      {followUpQuestions.length > 0 && (
        <div className="px-5 pb-5 border-t border-gray-100 dark:border-gray-700 pt-4">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
            Go deeper
          </p>
          <div className="space-y-2">
            {followUpQuestions.map((q, i) => (
              <div key={i} className="flex gap-2">
                <button
                  onClick={() => onFollowUp?.(q)}
                  className="flex-1 text-left text-sm text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 hover:bg-teal-100 dark:hover:bg-teal-800/50 rounded-xl px-4 py-3 transition-colors leading-relaxed"
                >
                  <span className="font-medium mr-1">→</span> {q}
                </button>
                {verseKey && (
                  <button
                    onClick={() => handleScholarMode(q)}
                    title="Get a scholarly perspective on this question"
                    className="flex-shrink-0 px-3 py-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 hover:bg-amber-50 dark:hover:bg-amber-900/30 hover:text-amber-700 dark:hover:text-amber-400 rounded-xl border border-gray-100 dark:border-gray-600 transition-colors"
                  >
                    📚
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scholar mode panel */}
      {scholarQuestion && (
        <div className="px-5 pb-5 border-t border-amber-100 dark:border-amber-900/50 pt-4 bg-amber-50 dark:bg-amber-900/20">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">📚</span>
            <span className="text-sm font-semibold text-amber-800 dark:text-amber-300">Scholar perspective</span>
            {isLoadingScholar && (
              <span className="text-xs text-amber-500 dark:text-amber-400 animate-pulse ml-auto">Loading…</span>
            )}
          </div>
          <p className="text-xs text-amber-700 dark:text-amber-400 italic mb-3 leading-relaxed">&ldquo;{scholarQuestion}&rdquo;</p>
          {scholarText ? (
            <div className="space-y-3">
              {scholarText.split('\n\n').filter(Boolean).map((p, i) => (
                <p key={i} className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{p}</p>
              ))}
            </div>
          ) : isLoadingScholar ? null : (
            <button
              onClick={() => handleScholarMode(scholarQuestion)}
              className="text-xs text-amber-600 dark:text-amber-400 underline"
            >
              Retry
            </button>
          )}
          <button
            onClick={() => setScholarQuestion(null)}
            className="mt-4 text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
