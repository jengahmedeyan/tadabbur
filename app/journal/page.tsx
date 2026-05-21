'use client'

import { useEffect, useState } from 'react'
import Navigation from '@/components/Navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'

interface Reflection {
  id: string
  verseKey: string
  verseText: string
  translation: string
  prompt: string
  userText: string
  aiDeepening: string
  isPublic: boolean
  createdAt: string
}

export default function JournalPage() {
  const { data: session, status } = useSession()
  const [reflections, setReflections] = useState<Reflection[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'week'>('all')

  useEffect(() => {
    if (status === 'unauthenticated') {
      setIsLoading(false)
      return
    }
    if (status !== 'authenticated') return

    fetch('/api/journal')
      .then((r) => r.json())
      .then((d) => setReflections(d.reflections ?? []))
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [status])

  const filtered =
    filter === 'week'
      ? reflections.filter((r) => {
          const d = new Date(r.createdAt)
          const now = new Date()
          return now.getTime() - d.getTime() < 7 * 86_400_000
        })
      : reflections

  const heatmap = buildHeatmap(reflections, 70)

  return (
    <>
      <Navigation />
      <main className="max-w-2xl mx-auto px-4 py-6 pb-24">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">My Journal</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Your personal reflection history</p>

        {/* Activity heatmap */}
        {reflections.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 mb-6 shadow-sm overflow-x-auto">
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3">Activity (last 10 weeks)</p>
            <div className="flex gap-1">
              {heatmap.map((day, i) => (
                <div
                  key={i}
                  title={`${day.date}: ${day.count} reflection${day.count !== 1 ? 's' : ''}`}
                  className={`w-3 h-3 rounded-sm flex-shrink-0 ${
                    day.count === 0
                      ? 'bg-gray-100 dark:bg-gray-700'
                      : day.count === 1
                      ? 'bg-teal-200 dark:bg-teal-700'
                      : day.count === 2
                      ? 'bg-teal-400 dark:bg-teal-500'
                      : 'bg-teal-600 dark:bg-teal-400'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {!session && status !== 'loading' && (
          <div className="text-center py-16">
            <p className="text-gray-500 dark:text-gray-400 mb-4">Sign in to see your reflection journal</p>
            <Link
              href="/api/auth/signin"
              className="bg-teal-600 text-white px-6 py-2.5 rounded-lg hover:bg-teal-700 transition-colors"
            >
              Sign in
            </Link>
          </div>
        )}

        {session && (
          <>
            {/* Filter tabs */}
            <div className="flex gap-2 mb-5">
              {(['all', 'week'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`text-sm px-4 py-1.5 rounded-full font-medium transition-colors ${
                    filter === f
                      ? 'bg-teal-600 text-white'
                      : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-teal-300 dark:hover:border-teal-600'
                  }`}
                >
                  {f === 'all' ? 'All time' : 'This week'}
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-28 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400 dark:text-gray-500">
                <p>No reflections yet.</p>
                <Link
                  href="/reflect"
                  className="mt-4 inline-block text-teal-600 dark:text-teal-400 hover:underline text-sm"
                >
                  Start your first reflection →
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm"
                  >
                    {/* Card header */}
                    <button
                      className="w-full text-left px-5 py-4"
                      onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                          Quran {r.verseKey}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {new Date(r.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <p
                        className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed"
                        style={expanded !== r.id ? { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' } : {}}
                      >
                        {r.userText}
                      </p>
                      <span className="text-xs text-teal-500 dark:text-teal-400 mt-1 inline-block">
                        {expanded === r.id ? 'Collapse ▲' : 'Expand ▼'}
                      </span>
                    </button>

                    {/* Expanded view */}
                    {expanded === r.id && (
                      <div className="border-t border-gray-100 dark:border-gray-700 px-5 py-4 bg-gray-50 dark:bg-gray-900 space-y-4">
                        <div>
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                            Prompt
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 italic">{r.prompt}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                            AI Deepening
                          </p>
                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                            {r.aiDeepening}
                          </p>
                        </div>
                        <div
                          dir="rtl"
                          lang="ar"
                          className="text-right text-gray-500 dark:text-gray-300"
                          style={{ fontFamily: 'Amiri, serif', fontSize: '1.2rem' }}
                        >
                          {r.verseText}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </>
  )
}

function buildHeatmap(reflections: Reflection[], days: number) {
  const counts: Record<string, number> = {}
  for (const r of reflections) {
    const d = new Date(r.createdAt).toISOString().split('T')[0]
    counts[d] = (counts[d] ?? 0) + 1
  }
  const result = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toISOString().split('T')[0]
    result.push({ date: key, count: counts[key] ?? 0 })
  }
  return result
}
