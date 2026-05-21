'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import VerseCard from '@/components/VerseCard'
import ReflectionEditor from '@/components/ReflectionEditor'
import AIDeepening from '@/components/AIDeepening'
import ShareCard from '@/components/ShareCard'
import CommunityFeed from '@/components/CommunityFeed'
import { useSession, signIn } from 'next-auth/react'

interface ChallengeData {
  verseKey: string
  theme: string
  verse: {
    verse_key: string
    text_uthmani: string
    text_uthmani_tajweed: string
    translations: Array<{ text: string }>
  } | null
  tafsirText: string
  dayNumber: number
  weekStart: string
  weekEnd: string
  todayPrompt: string
  totalReflections: number
  userProgress: boolean[]
}

interface CommunityReflection {
  id: string
  verseKey: string
  userText: string
  likes: number
  createdAt: string
  user: { id: string; name: string | null; location: string | null }
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function ChallengePage() {
  const { data: session } = useSession()

  const [challenge, setChallenge] = useState<ChallengeData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const [reflectionText, setReflectionText] = useState('')
  const [deepeningText, setDeepeningText] = useState('')
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [communityReflections, setCommunityReflections] = useState<CommunityReflection[]>([])
  const [communityTotal, setCommunityTotal] = useState(0)

  const loadChallenge = useCallback(async () => {
    try {
      const res = await fetch('/api/challenge')
      const data = await res.json()
      setChallenge(data)
    } catch {
      console.error('Failed to load challenge')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadChallenge()
  }, [loadChallenge])

  useEffect(() => {
    if (!challenge?.verseKey) return
    fetch(`/api/community?verseKey=${encodeURIComponent(challenge.verseKey)}&page=1`)
      .then((r) => r.json())
      .then((d) => {
        setCommunityReflections(d.reflections ?? [])
        setCommunityTotal(d.total ?? 0)
      })
      .catch(() => {})
  }, [challenge?.verseKey])

  async function handleSubmitReflection(
    text: string,
    isPublic: boolean,
    inputMethod: 'text' | 'voice',
  ) {
    if (!challenge?.verse || !session) { signIn(); return }

    setDeepeningText('')
    setFollowUpQuestions([])
    setIsStreaming(true)
    setSubmitted(true)

    const [parsedSurah, parsedVerse] = challenge.verseKey.split(':').map(Number)

    try {
      const res = await fetch('/api/reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verseKey: challenge.verseKey,
          verseText: challenge.verse.text_uthmani,
          translation: challenge.verse.translations[0]?.text ?? '',
          tafsirExcerpt: '',
          prompt: challenge.todayPrompt,
          userText: text,
          isPublic,
          inputMethod,
          isChallengeWeek: true,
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

  if (isLoading) {
    return (
      <>
        <Navigation />
        <main className="max-w-2xl mx-auto px-4 py-8 pb-20">
          <div className="space-y-4 animate-pulse">
            <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
            <div className="h-48 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
            <div className="h-24 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
          </div>
        </main>
      </>
    )
  }

  if (!challenge) {
    return (
      <>
        <Navigation />
        <main className="max-w-2xl mx-auto px-4 py-16 text-center">
          <p className="text-gray-500 dark:text-gray-400">Unable to load this week&rsquo;s challenge.</p>
          <button
            onClick={() => loadChallenge()}
            className="mt-4 bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700"
          >
            Retry
          </button>
        </main>
      </>
    )
  }

  const weekStart = new Date(challenge.weekStart)
  const weekEnd = new Date(challenge.weekEnd)

  return (
    <>
      <Navigation />
      <main className="max-w-2xl mx-auto px-4 py-6 pb-24 space-y-5">
        {/* Challenge header */}
        <div className="bg-gradient-to-r from-teal-700 to-teal-600 rounded-2xl p-6 text-white">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-teal-200 text-xs font-semibold uppercase tracking-wide mb-1">
                Verse of the Week Challenge
              </p>
              <h1 className="text-xl font-bold">Day {challenge.dayNumber} of 7</h1>
              <p className="text-teal-100 text-sm capitalize mt-0.5">{challenge.theme}</p>
            </div>
            <div className="text-right text-sm">
              <p className="text-teal-100 font-semibold">
                {challenge.totalReflections.toLocaleString()}
              </p>
              <p className="text-teal-300 text-xs">reflections this week</p>
            </div>
          </div>

          {/* 7-day progress */}
          <div className="space-y-1.5">
            <div className="flex gap-1.5 items-end">
              {challenge.userProgress.map((done, i) => {
                const isToday = i === challenge.dayNumber - 1
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-full transition-all ${
                        done
                          ? 'bg-white h-3'
                          : isToday
                          ? 'bg-teal-300 h-2.5'
                          : 'bg-teal-500 h-1.5'
                      }`}
                      title={`Day ${i + 1}${done ? ' ✓' : ''}`}
                    />
                    <span className={`text-xs ${isToday ? 'text-white font-bold' : 'text-teal-300'}`}>
                      {DAY_LABELS[i]}
                    </span>
                  </div>
                )
              })}
            </div>
            <p className="text-teal-300 text-xs text-right">
              {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} –{' '}
              {weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Verse */}
        {challenge.verse && (
          <VerseCard
            verseKey={challenge.verseKey}
            arabicText={challenge.verse.text_uthmani}
            tajweedText={challenge.verse.text_uthmani_tajweed}
            translation={challenge.verse.translations[0]?.text ?? ''}
            tafsirText={challenge.tafsirText ?? ''}
            audioUrl={null}
          />
        )}

        {/* Today's prompt */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-teal-100 dark:border-teal-800 shadow-sm p-5">
          <p className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wide mb-2">
            Today&rsquo;s reflection prompt · Day {challenge.dayNumber}
          </p>
          <p className="text-gray-800 dark:text-gray-100 leading-relaxed">{challenge.todayPrompt}</p>
        </div>

        {/* Reflection editor */}
        {!submitted && (
          <ReflectionEditor
            value={reflectionText}
            onChange={setReflectionText}
            onSubmit={handleSubmitReflection}
            isLoading={isStreaming}
            placeholder="Write your reflection on today's prompt…"
          />
        )}

        {/* AI deepening */}
        {(submitted || isStreaming) && (
          <AIDeepening
            text={deepeningText}
            isStreaming={isStreaming}
            followUpQuestions={followUpQuestions}
            verseKey={challenge.verseKey}
            verseText={challenge.verse?.text_uthmani ?? ''}
            translation={challenge.verse?.translations[0]?.text ?? ''}
            onFollowUp={handleFollowUp}
          />
        )}

        {/* Share card + reflect again */}
        {submitted && !isStreaming && (
          <>
            {challenge.verse && (
              <ShareCard
                verseKey={challenge.verseKey}
                arabicText={challenge.verse.text_uthmani}
                translation={challenge.verse.translations[0]?.text ?? ''}
                userReflection={reflectionText}
              />
            )}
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

        {/* Community */}
        <section>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
            Community reflections this week
          </h2>
          <CommunityFeed
            reflections={communityReflections}
            total={communityTotal}
            showMoreLink="/community"
          />
        </section>

        {/* Explore surah link */}
        <div className="text-center py-2">
          <Link
            href={`/explore/${challenge.verseKey.split(':')[0]}`}
            className="text-sm text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 underline underline-offset-2"
          >
            Explore all verses in this surah →
          </Link>
        </div>
      </main>
    </>
  )
}
