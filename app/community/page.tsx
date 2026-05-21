'use client'

import { useCallback, useEffect, useState } from 'react'
import Navigation from '@/components/Navigation'
import CommunityFeed from '@/components/CommunityFeed'
import { getTodaysVerseKey } from '@/lib/daily-verse'

interface Reflection {
  id: string
  verseKey: string
  userText: string
  likes: number
  createdAt: string
  user: { id: string; name: string | null; location: string | null }
}

type FilterType = 'all' | 'today'

export default function CommunityPage() {
  const [reflections, setReflections] = useState<Reflection[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<FilterType>('all')
  const [hasMore, setHasMore] = useState(false)

  const todayKey = getTodaysVerseKey()

  const fetchReflections = useCallback(
    async (p: number, f: FilterType, replace = false) => {
      setIsLoading(true)
      try {
        const params = new URLSearchParams({ page: String(p) })
        if (f === 'today') params.set('verseKey', todayKey)
        const res = await fetch(`/api/community?${params}`)
        const data = await res.json()
        setReflections((prev) => (replace ? data.reflections : [...prev, ...data.reflections]))
        setTotal(data.total ?? 0)
        setHasMore(p < (data.pages ?? 1))
      } catch {
        console.error('Failed to fetch community reflections')
      } finally {
        setIsLoading(false)
      }
    },
    [todayKey],
  )

  useEffect(() => {
    setPage(1)
    fetchReflections(1, filter, true)
  }, [filter, fetchReflections])

  function handleLoadMore() {
    const nextPage = page + 1
    setPage(nextPage)
    fetchReflections(nextPage, filter, false)
  }

  return (
    <>
      <Navigation />
      <main className="max-w-2xl mx-auto px-4 py-6 pb-24">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">Community</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          {total > 0 ? `${total.toLocaleString()} reflections shared` : 'A global wisdom feed'}
        </p>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6">
          {(['all', 'today'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-sm px-4 py-1.5 rounded-full font-medium transition-colors ${
                filter === f
                  ? 'bg-teal-600 text-white'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-teal-300 dark:hover:border-teal-600'
              }`}
            >
              {f === 'all' ? 'All verses' : "Today's verse"}
            </button>
          ))}
        </div>

        {isLoading && reflections.length === 0 ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-36 bg-gray-100 dark:bg-gray-800 rounded-2xl" />
            ))}
          </div>
        ) : (
          <>
            <CommunityFeed reflections={reflections} total={total} />
            {hasMore && (
              <button
                onClick={handleLoadMore}
                disabled={isLoading}
                className="w-full mt-6 py-3 rounded-xl border border-teal-200 dark:border-teal-700 text-teal-700 dark:text-teal-400 font-medium hover:bg-teal-50 dark:hover:bg-teal-900/30 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Loading…' : 'Load more'}
              </button>
            )}
          </>
        )}
      </main>
    </>
  )
}
