'use client'

import { useState } from 'react'

interface Reflection {
  id: string
  verseKey: string
  userText: string
  likes: number
  createdAt: string
  user: {
    id: string
    name: string | null
    location: string | null
  }
}

interface CommunityFeedProps {
  reflections: Reflection[]
  total?: number
  showMoreLink?: string
}

function getInitials(name: string | null): string {
  if (!name) return '?'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const AVATAR_COLORS = [
  'bg-teal-600',
  'bg-amber-500',
  'bg-emerald-600',
  'bg-blue-600',
  'bg-purple-600',
]

function avatarColor(id: string): string {
  const sum = id.charCodeAt(0) + id.charCodeAt(1)
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]
}

export default function CommunityFeed({ reflections, total, showMoreLink }: CommunityFeedProps) {
  const [liked, setLiked] = useState<Record<string, number>>({})

  async function handleLike(id: string, currentLikes: number) {
    if (liked[id] !== undefined) return
    setLiked((prev) => ({ ...prev, [id]: currentLikes + 1 }))
    try {
      await fetch('/api/community/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reflectionId: id }),
      })
    } catch {
      setLiked((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    }
  }

  if (reflections.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400 dark:text-gray-500">
        <p>No community reflections yet.</p>
        <p className="text-sm mt-1">Be the first to share one!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {reflections.map((r) => (
        <div
          key={r.id}
          className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm hover:shadow-md transition-shadow"
        >
          {/* User row */}
          <div className="flex items-center gap-3 mb-3">
            <div
              className={`w-9 h-9 rounded-full ${avatarColor(r.user.id)} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}
            >
              {getInitials(r.user.name)}
            </div>
            <div className="min-w-0">
              <p className="font-medium text-sm text-gray-800 dark:text-gray-100 truncate">
                {r.user.name ?? 'Anonymous'}
              </p>
              {r.user.location && (
                <p className="text-xs text-gray-400 dark:text-gray-500">{r.user.location}</p>
              )}
            </div>
            <span className="ml-auto text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
              {new Date(r.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>

          {/* Verse reference */}
          <p className="text-xs font-medium text-teal-600 dark:text-teal-400 mb-2">
            Quran {r.verseKey.replace(':', ':')}
          </p>

          {/* Reflection text */}
          <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed line-clamp-4">{r.userText}</p>

          {/* Like button */}
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => handleLike(r.id, r.likes)}
              disabled={liked[r.id] !== undefined}
              aria-label={`Like this reflection (${liked[r.id] ?? r.likes} likes)`}
              className={`flex items-center gap-1.5 text-sm px-3 py-1 rounded-full border transition-colors ${
                liked[r.id] !== undefined
                  ? 'border-teal-300 dark:border-teal-600 text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30'
                  : 'border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:border-teal-300 dark:hover:border-teal-600 hover:text-teal-600 dark:hover:text-teal-400'
              }`}
            >
              <span aria-hidden>{liked[r.id] !== undefined ? '♥' : '♡'}</span>
              <span>{liked[r.id] ?? r.likes}</span>
            </button>
          </div>
        </div>
      ))}

      {total && total > reflections.length && showMoreLink && (
        <a
          href={showMoreLink}
          className="block text-center text-teal-600 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 text-sm font-medium py-2"
        >
          See all {total.toLocaleString()} reflections →
        </a>
      )}
    </div>
  )
}
