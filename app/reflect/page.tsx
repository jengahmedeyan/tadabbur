'use client'

import { useCallback, useEffect, useState } from 'react'
import Navigation from '@/components/Navigation'
import VerseCard from '@/components/VerseCard'
import ReflectionPrompt from '@/components/ReflectionPrompt'
import ReflectionEditor from '@/components/ReflectionEditor'
import AIDeepening from '@/components/AIDeepening'
import ChallengeCard from '@/components/ChallengeCard'
import ShareCard from '@/components/ShareCard'
import CommunityFeed from '@/components/CommunityFeed'
import { useSession, signIn } from 'next-auth/react'

interface VerseData {
  verseKey: string
  verse: {
    verse_key: string
    text_uthmani: string
    text_uthmani_tajweed: string
    translations: Array<{ text: string }>
  }
  tafsir: { verse_key: string; text: string }
  audio: { url: string } | null
  prompt: string
}

interface CommunityReflection {
  id: string
  verseKey: string
  userText: string
  likes: number
  createdAt: string
  user: { id: string; name: string | null; location: string | null }
}

export default function ReflectPage() {
  const { data: session } = useSession()

  const [verseData, setVerseData] = useState<VerseData | null>(null)
  const [isLoadingVerse, setIsLoadingVerse] = useState(true)
  const [isLoadingNewPrompt, setIsLoadingNewPrompt] = useState(false)

  const [reflectionText, setReflectionText] = useState('')
  const [isBookmarked, setIsBookmarked] = useState(false)

  const [deepeningText, setDeepeningText] = useState('')
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [communityReflections, setCommunityReflections] = useState<CommunityReflection[]>([])
  const [communityTotal, setCommunityTotal] = useState(0)

  const fetchVerse = useCallback(async (newPrompt = false) => {
    try {
      const url = newPrompt ? '/api/verse?newPrompt=true' : '/api/verse'
      const res = await fetch(url, { cache: 'no-store' })
      const data = await res.json()
      setVerseData(data)
    } catch {
      console.error('Failed to fetch verse')
    } finally {
      setIsLoadingVerse(false)
    }
  }, [])

  useEffect(() => {
    fetchVerse()
  }, [fetchVerse])

  useEffect(() => {
    if (!verseData?.verseKey) return
    fetch(`/api/community?verseKey=${encodeURIComponent(verseData.verseKey)}&page=1`)
      .then((r) => r.json())
      .then((d) => {
        setCommunityReflections(d.reflections ?? [])
        setCommunityTotal(d.total ?? 0)
      })
      .catch(() => {})
  }, [verseData?.verseKey])

  useEffect(() => {
    if (!verseData?.verseKey || !session) { setIsBookmarked(false); return }
    fetch(`/api/bookmark?verseKey=${encodeURIComponent(verseData.verseKey)}`)
      .then((r) => r.json())
      .then((d) => setIsBookmarked(d.isBookmarked ?? false))
      .catch(() => {})
  }, [verseData?.verseKey, session])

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

  async function handleBookmark() {
    if (!session) { signIn(); return }
    const prev = isBookmarked
    setIsBookmarked(!prev)
    try {
      const res = await fetch('/api/bookmark', {
        method: prev ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verseKey: verseData?.verseKey }),
      })
      if (!res.ok) setIsBookmarked(prev)
    } catch {
      setIsBookmarked(prev)
    }
  }

  async function handleSubmitReflection(
    text: string,
    isPublic: boolean,
    inputMethod: 'text' | 'voice',
  ) {
    if (!verseData || !session) return

    setDeepeningText('')
    setFollowUpQuestions([])
    setIsStreaming(true)
    setSubmitted(true)

    try {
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
            <div className="h-48 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
            <div className="h-24 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
            <div className="h-40 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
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
          <p className="text-gray-500 dark:text-gray-400">Unable to load today&rsquo;s verse. Please try again.</p>
          <button
            onClick={() => fetchVerse()}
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
        {/* Verse */}
        <VerseCard
          verseKey={verseData.verseKey}
          arabicText={verseData.verse.text_uthmani}
          tajweedText={verseData.verse.text_uthmani_tajweed}
          translation={verseData.verse.translations[0]?.text ?? ''}
          tafsirText={verseData.tafsir.text}
          audioUrl={verseData.audio?.url ?? null}
          isBookmarked={isBookmarked}
          onBookmark={handleBookmark}
        />

        {/* Weekly challenge banner */}
        <ChallengeCard />

        {/* Reflection prompt */}
        <ReflectionPrompt
          prompt={verseData.prompt}
          onNewPrompt={handleNewPrompt}
          isLoadingNewPrompt={isLoadingNewPrompt}
        />

        {/* Editor */}
        {!submitted && (
          <ReflectionEditor
            value={reflectionText}
            onChange={setReflectionText}
            onSubmit={handleSubmitReflection}
            isLoading={isStreaming}
          />
        )}

        {/* AI Deepening */}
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

        {/* Share card + reflect again */}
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
              className="w-full py-3 rounded-xl border border-teal-200 dark:border-teal-700 text-teal-700 dark:text-teal-400 font-medium hover:bg-teal-50 dark:hover:bg-teal-900/30 transition-colors"
            >
              Write another reflection
            </button>
          </>
        )}

        {/* Community feed for this verse */}
        <section>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
            Community reflections on this verse
          </h2>
          <CommunityFeed
            reflections={communityReflections}
            total={communityTotal}
            showMoreLink="/community"
          />
        </section>
      </main>
    </>
  )
}
