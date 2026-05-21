'use client'

import { use, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import VerseCard from '@/components/VerseCard'
import ReflectionPrompt from '@/components/ReflectionPrompt'
import ReflectionEditor from '@/components/ReflectionEditor'
import AIDeepening from '@/components/AIDeepening'
import ShareCard from '@/components/ShareCard'
import { useSession, signIn } from 'next-auth/react'

interface VerseData {
  verseKey: string
  verse: {
    verse_key: string
    text_uthmani: string
    translations: Array<{ text: string }>
  }
  tafsir: { verse_key: string; text: string }
  audio: { url: string } | null
  prompt: string
}

interface Props {
  params: Promise<{ surahId: string; verseKey: string }>
}

export default function ExploreVersePage({ params }: Props) {
  const { surahId, verseKey: rawKey } = use(params)
  const verseKey = decodeURIComponent(rawKey)
  const { data: session } = useSession()

  const [verseData, setVerseData] = useState<VerseData | null>(null)
  const [isLoadingVerse, setIsLoadingVerse] = useState(true)
  const [isLoadingNewPrompt, setIsLoadingNewPrompt] = useState(false)

  const [reflectionText, setReflectionText] = useState('')

  const [deepeningText, setDeepeningText] = useState('')
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [inputMethodUsed, setInputMethodUsed] = useState<'text' | 'voice'>('text')

  const fetchVerseData = useCallback(async () => {
    setIsLoadingVerse(true)
    try {
      const res = await fetch(`/api/verse?verseKey=${encodeURIComponent(verseKey)}`, {
        cache: 'no-store',
      })
      const data = await res.json()
      setVerseData(data)
    } catch {
      console.error('Failed to fetch verse data')
    } finally {
      setIsLoadingVerse(false)
    }
  }, [verseKey])

  useEffect(() => {
    fetchVerseData()
  }, [fetchVerseData])

  async function handleNewPrompt() {
    if (!verseData) return
    setIsLoadingNewPrompt(true)
    try {
      const res = await fetch('/api/prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verseText: verseData.verse.text_uthmani,
          translation: verseData.verse.translations[0]?.text ?? '',
          tafsirExcerpt: verseData.tafsir.text.slice(0, 400),
        }),
      })
      const data = await res.json()
      if (data.prompt) {
        setVerseData((prev) => (prev ? { ...prev, prompt: data.prompt } : prev))
      }
    } catch {
      console.error('Failed to get new prompt')
    } finally {
      setIsLoadingNewPrompt(false)
    }
  }

  async function handleSubmitReflection(
    text: string,
    isPublic: boolean,
    inputMethod: 'text' | 'voice',
  ) {
    if (!verseData || !session) { signIn(); return }

    setInputMethodUsed(inputMethod)
    setDeepeningText('')
    setFollowUpQuestions([])
    setIsStreaming(true)
    setSubmitted(true)

    try {
      const [parsedSurah, parsedVerse] = verseKey.split(':').map(Number)
      const res = await fetch('/api/reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verseKey: verseData.verseKey,
          verseText: verseData.verse.text_uthmani,
          translation: verseData.verse.translations[0]?.text ?? '',
          tafsirExcerpt: verseData.tafsir.text.slice(0, 400),
          prompt: verseData.prompt,
          userText: text,
          isPublic,
          inputMethod,
          surahNumber: parsedSurah ?? null,
          verseNumber: parsedVerse ?? null,
        }),
      })

      if (!res.ok || !res.body) {
        setIsStreaming(false)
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
              setDeepeningText((prev) => prev + event.content)
            } else if (event.type === 'done') {
              setFollowUpQuestions(event.followUpQuestions ?? [])
              setIsStreaming(false)
            } else if (event.type === 'error') {
              setIsStreaming(false)
            }
          } catch {
            // skip malformed SSE events
          }
        }
      }
    } catch {
      setIsStreaming(false)
    }
  }

  function handleFollowUp(question: string) {
    setReflectionText(question + ' ')
    setDeepeningText('')
    setFollowUpQuestions([])
    setSubmitted(false)
  }

  if (isLoadingVerse) {
    return (
      <>
        <Navigation />
        <main className="max-w-2xl mx-auto px-4 py-8 pb-20">
          <div className="space-y-4 animate-pulse">
            <div className="h-8 bg-gray-100 rounded-lg w-24 mb-4" />
            <div className="h-48 bg-gray-100 rounded-2xl" />
            <div className="h-24 bg-gray-100 rounded-2xl" />
            <div className="h-40 bg-gray-100 rounded-2xl" />
          </div>
        </main>
      </>
    )
  }

  if (!verseData) {
    return (
      <>
        <Navigation />
        <main className="max-w-2xl mx-auto px-4 py-16 text-center">
          <p className="text-gray-500">Unable to load verse. Please try again.</p>
          <button
            onClick={() => fetchVerseData()}
            className="mt-4 bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700"
          >
            Retry
          </button>
        </main>
      </>
    )
  }

  return (
    <>
      <Navigation />
      <main className="max-w-2xl mx-auto px-4 py-6 pb-24 space-y-5">
        {/* Back */}
        <Link
          href={`/explore/${surahId}`}
          className="inline-flex items-center gap-1.5 text-sm text-teal-700 hover:text-teal-900"
        >
          ← Back to Surah {surahId}
        </Link>

        <VerseCard
          verseKey={verseData.verseKey}
          arabicText={verseData.verse.text_uthmani}
          translation={verseData.verse.translations[0]?.text ?? ''}
          tafsirText={verseData.tafsir.text}
          audioUrl={verseData.audio?.url ?? null}
        />

        <ReflectionPrompt
          prompt={verseData.prompt}
          onNewPrompt={handleNewPrompt}
          isLoadingNewPrompt={isLoadingNewPrompt}
        />

        {!submitted && (
          <ReflectionEditor
            value={reflectionText}
            onChange={setReflectionText}
            onSubmit={handleSubmitReflection}
            isLoading={isStreaming}
          />
        )}

        {(submitted || isStreaming) && (
          <AIDeepening
            text={deepeningText}
            isStreaming={isStreaming}
            followUpQuestions={followUpQuestions}
            verseKey={verseData.verseKey}
            verseText={verseData.verse.text_uthmani}
            translation={verseData.verse.translations[0]?.text ?? ''}
            onFollowUp={handleFollowUp}
          />
        )}

        {submitted && !isStreaming && (
          <>
            <ShareCard
              verseKey={verseData.verseKey}
              arabicText={verseData.verse.text_uthmani}
              translation={verseData.verse.translations[0]?.text ?? ''}
              userReflection={reflectionText}
            />
            <button
              onClick={() => {
                setSubmitted(false)
                setDeepeningText('')
                setFollowUpQuestions([])
                setReflectionText('')
              }}
              className="w-full py-3 rounded-xl border border-teal-200 text-teal-700 font-medium hover:bg-teal-50 transition-colors"
            >
              Write another reflection
            </button>
          </>
        )}
      </main>
    </>
  )
}
