'use client'

import { useEffect, useRef, useState } from 'react'
import type { Verse, Pagination } from '@/lib/quran-api'
import { useTajweed } from '@/hooks/useTajweed'
import { useMushaf } from '@/hooks/useMushaf'
import ReflectionEditor from './ReflectionEditor'
import AIDeepening from './AIDeepening'
import ShareCard from './ShareCard'
import { useSession, signIn } from 'next-auth/react'

interface VerseListProps {
  surahId: number
  initialVerses: Verse[]
  pagination: Pagination | null
}

interface ActiveReflection {
  verseKey: string
  prompt: string
  promptLoading: boolean
  text: string
  deepening: string
  followUps: string[]
  streaming: boolean
  submitted: boolean
}

export default function VerseList({ surahId, initialVerses, pagination }: VerseListProps) {
  const { data: session } = useSession()
  const [verses, setVerses] = useState<Verse[]>(initialVerses)
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [showTranslation, setShowTranslation] = useState(false)
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [reflection, setReflection] = useState<ActiveReflection | null>(null)
  const { enabled: tajweedEnabled } = useTajweed()
  const { font: mushafFont } = useMushaf()
  const tooltipRef = useRef<HTMLDivElement>(null)
  const reflectionRef = useRef<HTMLDivElement>(null)
  const totalPages = pagination?.total_pages ?? 1

  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target as Node)) {
        setActiveKey(null)
      }
    }
    if (activeKey) {
      document.addEventListener('mousedown', onMouseDown)
      return () => document.removeEventListener('mousedown', onMouseDown)
    }
  }, [activeKey])

  useEffect(() => {
    if (reflection && reflectionRef.current) {
      reflectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [reflection?.verseKey])

  async function loadPage(page: number) {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/explore?surah=${surahId}&page=${page}`)
      const data = await res.json()
      setVerses((prev) => (page === 1 ? data.verses ?? [] : [...prev, ...(data.verses ?? [])]))
      setCurrentPage(page)
    } finally {
      setIsLoading(false)
    }
  }

  async function openReflection(verse: Verse) {
    setActiveKey(null)

    if (reflection?.verseKey === verse.verse_key) {
      setReflection(null)
      return
    }

    setReflection({
      verseKey: verse.verse_key,
      prompt: '',
      promptLoading: true,
      text: '',
      deepening: '',
      followUps: [],
      streaming: false,
      submitted: false,
    })

    const translation = verse.translations[0]?.text ?? ''
    const FALLBACK_PROMPT = 'What feeling or thought arises as you sit with this verse?'

    if (!translation) {
      setReflection((prev) =>
        prev?.verseKey === verse.verse_key
          ? { ...prev, prompt: FALLBACK_PROMPT, promptLoading: false }
          : prev,
      )
      return
    }

    try {
      const res = await fetch('/api/prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verseText: verse.text_uthmani,
          translation,
          tafsirExcerpt: '',
        }),
      })
      const data = await res.json()
      const prompt = res.ok && data.prompt ? data.prompt : FALLBACK_PROMPT
      setReflection((prev) =>
        prev?.verseKey === verse.verse_key
          ? { ...prev, prompt, promptLoading: false }
          : prev,
      )
    } catch {
      setReflection((prev) =>
        prev?.verseKey === verse.verse_key
          ? { ...prev, prompt: FALLBACK_PROMPT, promptLoading: false }
          : prev,
      )
    }
  }

  async function handleSubmit(
    verse: Verse,
    text: string,
    isPublic: boolean,
    inputMethod: 'text' | 'voice',
  ) {
    if (!session) { signIn(); return }

    const prompt = reflection?.prompt ?? ''
    setReflection((prev) =>
      prev ? { ...prev, text, deepening: '', followUps: [], streaming: true, submitted: true } : prev,
    )

    try {
      const [parsedSurah, parsedVerse] = verse.verse_key.split(':').map(Number)
      const res = await fetch('/api/reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verseKey: verse.verse_key,
          verseText: verse.text_uthmani,
          translation: verse.translations[0]?.text ?? '',
          tafsirExcerpt: '',
          prompt,
          userText: text,
          isPublic,
          inputMethod,
          surahNumber: parsedSurah ?? null,
          verseNumber: parsedVerse ?? null,
        }),
      })

      if (!res.ok || !res.body) {
        setReflection((prev) => (prev ? { ...prev, streaming: false } : prev))
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          try {
            const event = JSON.parse(line.slice(6))
            if (event.type === 'text') {
              setReflection((prev) =>
                prev ? { ...prev, deepening: prev.deepening + event.content } : prev,
              )
            } else if (event.type === 'done') {
              setReflection((prev) =>
                prev ? { ...prev, followUps: event.followUpQuestions ?? [], streaming: false } : prev,
              )
            } else if (event.type === 'error') {
              setReflection((prev) => (prev ? { ...prev, streaming: false } : prev))
            }
          } catch {
            // skip malformed events
          }
        }
      }
    } catch {
      setReflection((prev) => (prev ? { ...prev, streaming: false } : prev))
    }
  }

  function handleFollowUp(verse: Verse, question: string) {
    setReflection((prev) =>
      prev
        ? { ...prev, text: question + ' ', deepening: '', followUps: [], submitted: false }
        : prev,
    )
  }

  return (
    <div>
      {/* Display toggle */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {pagination?.total_records ?? verses.length} verses
        </p>
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          <button
            onClick={() => setShowTranslation(false)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              !showTranslation
                ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Arabic
          </button>
          <button
            onClick={() => setShowTranslation(true)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              showTranslation
                ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Arabic + Translation
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {verses.map((verse) => {
          const isTooltipOpen = activeKey === verse.verse_key
          const isReflecting = reflection?.verseKey === verse.verse_key

          return (
            <div key={verse.verse_key}>
              {/* Verse card */}
              <div className="relative">
                <button
                  onClick={() =>
                    isReflecting ? setReflection(null) : setActiveKey((k) => (k === verse.verse_key ? null : verse.verse_key))
                  }
                  onDoubleClick={(e) => {
                    e.preventDefault()
                    setActiveKey(null)
                    openReflection(verse)
                  }}
                  className={`w-full text-left bg-white dark:bg-gray-800 rounded-2xl border px-5 py-4 shadow-sm transition-all group ${
                    isTooltipOpen || isReflecting
                      ? 'border-teal-300 dark:border-teal-600 ring-1 ring-teal-200 dark:ring-teal-700'
                      : 'border-gray-100 dark:border-gray-700 hover:border-teal-200 dark:hover:border-teal-600 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-teal-50 dark:bg-teal-900/50 flex items-center justify-center flex-shrink-0 mt-2 group-hover:bg-teal-100 dark:group-hover:bg-teal-800/60 transition-colors">
                      <span className="text-teal-700 dark:text-teal-400 text-xs font-bold">{verse.verse_number}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      {tajweedEnabled && verse.text_uthmani_tajweed ? (
                        <p
                          dir="rtl"
                          lang="ar"
                          className="text-right text-gray-900 dark:text-gray-50 leading-loose"
                          style={{ fontFamily: `${mushafFont}, serif`, fontSize: '1.45rem', lineHeight: '2.2' }}
                          dangerouslySetInnerHTML={{ __html: verse.text_uthmani_tajweed }}
                        />
                      ) : (
                        <p
                          dir="rtl"
                          lang="ar"
                          className="text-right text-gray-900 dark:text-gray-50 leading-loose"
                          style={{ fontFamily: `${mushafFont}, serif`, fontSize: '1.45rem', lineHeight: '2.2' }}
                        >
                          {verse.text_uthmani}
                        </p>
                      )}
                      {showTranslation && verse.translations[0]?.text && (
                        <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mt-2 italic">
                          {verse.translations[0].text}
                        </p>
                      )}
                    </div>
                  </div>
                </button>

                {/* Tooltip */}
                {isTooltipOpen && (
                  <div
                    ref={tooltipRef}
                    className="absolute left-1/2 -translate-x-1/2 mt-2 z-20 w-56 bg-white dark:bg-gray-800 rounded-2xl border border-teal-100 dark:border-teal-800 shadow-xl p-3 animate-in fade-in duration-150"
                  >
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-2 overflow-hidden">
                      <div className="w-3 h-3 bg-white dark:bg-gray-800 border-l border-t border-teal-100 dark:border-teal-800 rotate-45 translate-y-1 mx-auto" />
                    </div>
                    <p className="text-xs text-gray-400 dark:text-gray-500 text-center mb-2 font-medium">
                      {verse.verse_key}
                    </p>
                    <button
                      onClick={() => openReflection(verse)}
                      className="flex items-center justify-center gap-2 w-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl px-4 py-2.5 transition-colors"
                    >
                      <span>✦</span> Add a reflection
                    </button>
                  </div>
                )}
              </div>

              {/* Inline reflection panel */}
              {isReflecting && reflection && (
                <div
                  ref={reflectionRef}
                  className="mt-2 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-teal-100 dark:border-teal-800 p-5 space-y-4 animate-in fade-in duration-200"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-teal-600 dark:text-teal-400 text-sm font-bold">{verse.verse_key}</span>
                      <span className="text-gray-300 dark:text-gray-600">·</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">Reflection</span>
                    </div>
                    <button
                      onClick={() => setReflection(null)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                      aria-label="Close reflection"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Prompt */}
                  <div className="bg-teal-50 dark:bg-teal-900/30 rounded-xl border border-teal-100 dark:border-teal-800 px-4 py-3">
                    {reflection.promptLoading ? (
                      <div className="h-4 bg-teal-100 dark:bg-teal-800 rounded animate-pulse w-3/4" />
                    ) : (
                      <p className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed">
                        <span className="text-teal-600 dark:text-teal-400 font-semibold mr-1">✦</span>
                        {reflection.prompt}
                      </p>
                    )}
                  </div>

                  {/* Editor */}
                  {!reflection.submitted && (
                    <ReflectionEditor
                      value={reflection.text}
                      onChange={(t) =>
                        setReflection((prev) => (prev ? { ...prev, text: t } : prev))
                      }
                      onSubmit={(text, isPublic, inputMethod) =>
                        handleSubmit(verse, text, isPublic, inputMethod)
                      }
                      isLoading={reflection.streaming}
                    />
                  )}

                  {/* AI deepening */}
                  {(reflection.submitted || reflection.streaming) && (
                    <AIDeepening
                      text={reflection.deepening}
                      isStreaming={reflection.streaming}
                      followUpQuestions={reflection.followUps}
                      verseKey={verse.verse_key}
                      verseText={verse.text_uthmani}
                      translation={verse.translations[0]?.text ?? ''}
                      onFollowUp={(q) => handleFollowUp(verse, q)}
                    />
                  )}

                  {/* Share + write again */}
                  {reflection.submitted && !reflection.streaming && (
                    <>
                      <ShareCard
                        verseKey={verse.verse_key}
                        arabicText={verse.text_uthmani}
                        translation={verse.translations[0]?.text ?? ''}
                        userReflection={reflection.text}
                      />
                      <button
                        onClick={() =>
                          setReflection((prev) =>
                            prev
                              ? { ...prev, text: '', deepening: '', followUps: [], submitted: false }
                              : prev,
                          )
                        }
                        className="w-full py-2.5 rounded-xl border border-teal-200 dark:border-teal-700 text-teal-700 dark:text-teal-400 text-sm font-medium hover:bg-teal-50 dark:hover:bg-teal-900/30 transition-colors"
                      >
                        Write another reflection
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Load more */}
      {currentPage < totalPages && (
        <button
          onClick={() => loadPage(currentPage + 1)}
          disabled={isLoading}
          className="mt-5 w-full py-3 rounded-xl border border-teal-200 dark:border-teal-700 text-teal-700 dark:text-teal-400 font-medium hover:bg-teal-50 dark:hover:bg-teal-900/30 disabled:opacity-50 transition-colors"
        >
          {isLoading
            ? 'Loading…'
            : `Load more verses (${verses.length} of ${pagination?.total_records ?? 0})`}
        </button>
      )}
    </div>
  )
}
