'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Surah } from '@/lib/quran-api'

interface SurahListProps {
  surahs: Surah[]
}

export default function SurahList({ surahs }: SurahListProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'makkah' | 'madinah'>('all')

  const filtered = surahs.filter((s) => {
    const matchesQuery =
      !query ||
      s.name_simple.toLowerCase().includes(query.toLowerCase()) ||
      s.name_translation.toLowerCase().includes(query.toLowerCase()) ||
      String(s.id).includes(query)
    const matchesFilter =
      filter === 'all' || s.revelation_place.toLowerCase() === filter
    return matchesQuery && matchesFilter
  })

  return (
    <div>
      {/* Search */}
      <div className="relative mb-4">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden
        >
          <circle cx="11" cy="11" r="8" />
          <path strokeLinecap="round" d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="search"
          placeholder="Search 114 surahs…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-400 text-sm"
          aria-label="Search surahs"
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {(['all', 'makkah', 'madinah'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-sm px-4 py-1.5 rounded-full font-medium transition-colors capitalize ${
              filter === f
                ? 'bg-teal-600 text-white'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-teal-300 dark:hover:border-teal-600'
            }`}
          >
            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="text-center text-gray-400 dark:text-gray-500 py-10">No surahs match your search.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((surah) => (
            <Link
              key={surah.id}
              href={`/explore/${surah.id}`}
              className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 hover:border-teal-200 dark:hover:border-teal-600 hover:shadow-sm transition-all group"
            >
              {/* Number */}
              <div className="w-10 h-10 rounded-full bg-teal-50 dark:bg-teal-900/50 flex items-center justify-center flex-shrink-0 group-hover:bg-teal-100 dark:group-hover:bg-teal-800/60 transition-colors">
                <span className="text-teal-700 dark:text-teal-400 font-bold text-sm">{surah.id}</span>
              </div>

              {/* Names */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 justify-between">
                  <span className="font-semibold text-gray-800 dark:text-gray-100 text-sm truncate">
                    {surah.name_simple}
                  </span>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="text-gray-700 dark:text-gray-200 text-base flex-shrink-0"
                    style={{ fontFamily: 'Amiri, serif' }}
                  >
                    {surah.name_arabic}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-gray-400 dark:text-gray-500">{surah.name_translation}</span>
                  <span className="text-gray-200 dark:text-gray-700">·</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500">{surah.verses_count} verses</span>
                  <span className="text-gray-200 dark:text-gray-700">·</span>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full ${
                      surah.revelation_place === 'makkah'
                        ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                        : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {surah.revelation_place === 'makkah' ? 'Meccan' : 'Medinan'}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
