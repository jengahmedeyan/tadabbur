'use client'

import { useState } from 'react'
import AudioPlayer from './AudioPlayer'
import { useMushaf } from '@/hooks/useMushaf'
import { useTajweed } from '@/hooks/useTajweed'

interface VerseCardProps {
  verseKey: string
  arabicText: string
  tajweedText?: string
  translation: string
  tafsirText: string
  audioUrl: string | null
  isBookmarked?: boolean
  onBookmark?: () => void
}

export default function VerseCard({
  verseKey,
  arabicText,
  tajweedText,
  translation,
  tafsirText,
  audioUrl,
  isBookmarked = false,
  onBookmark,
}: VerseCardProps) {
  const [tafsirOpen, setTafsirOpen] = useState(false)
  const [bookmarked, setBookmarked] = useState(isBookmarked)
  const { font: mushafFont } = useMushaf()
  const { enabled: tajweedEnabled } = useTajweed()

  const [surah, ayah] = verseKey.split(':')

  async function handleBookmark() {
    setBookmarked((b) => !b)
    onBookmark?.()
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      {/* Verse reference bar */}
      <div className="flex items-center justify-between px-5 py-3 bg-teal-700 dark:bg-teal-800 text-white">
        <span className="text-sm font-medium">
          Surah {surah} : Ayah {ayah}
        </span>
        <button
          onClick={handleBookmark}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this verse'}
          className="text-white/80 hover:text-white transition-colors"
        >
          {bookmarked ? (
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden>
              <path d="M5 3h14a1 1 0 011 1v17l-7-3-7 3V4a1 1 0 011-1z" />
            </svg>
          ) : (
            <svg
              className="w-5 h-5 stroke-current fill-none"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 3h14a1 1 0 011 1v17l-7-3-7 3V4a1 1 0 011-1z"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Arabic text */}
      <div className="px-5 pt-6 pb-4">
        {tajweedEnabled && tajweedText ? (
          <p
            dir="rtl"
            lang="ar"
            className="text-right leading-loose text-gray-900 dark:text-gray-50"
            style={{ fontFamily: `${mushafFont}, serif`, fontSize: '1.7rem', lineHeight: '2.2' }}
            dangerouslySetInnerHTML={{ __html: tajweedText }}
          />
        ) : (
          <p
            dir="rtl"
            lang="ar"
            className="text-right leading-loose text-gray-900 dark:text-gray-50"
            style={{ fontFamily: `${mushafFont}, serif`, fontSize: '1.7rem', lineHeight: '2.2' }}
          >
            {arabicText}
          </p>
        )}
      </div>

      {/* Translation */}
      {translation && (
        <div className="px-5 pb-5 border-t border-gray-100 dark:border-gray-700">
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed pt-4">{translation}</p>
        </div>
      )}

      {/* Audio + Tafsir row */}
      <div className="px-5 pb-5 flex flex-wrap items-center gap-3">
        <AudioPlayer audioUrl={audioUrl} verseKey={verseKey} />

        <button
          onClick={() => setTafsirOpen((o) => !o)}
          className="text-sm text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 border border-teal-200 dark:border-teal-700 hover:border-teal-400 dark:hover:border-teal-500 rounded-lg px-3 py-1.5 transition-colors"
          aria-expanded={tafsirOpen}
        >
          {tafsirOpen ? 'Hide tafsir ▲' : 'Show tafsir ▼'}
        </button>
      </div>

      {/* Tafsir accordion */}
      {tafsirOpen && (
        <div className="px-5 pb-5 border-t border-gray-100 dark:border-gray-700">
          <div className="pt-4 space-y-3">
            {tafsirText.split('\n\n').filter((p) => p.trim()).map((paragraph, i) => (
              <p
                key={i}
                className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: paragraph.trim() }}
              />
            ))}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">Source: Ibn Kathir (English)</p>
        </div>
      )}
    </div>
  )
}
