'use client'

import { useEffect, useRef, useState } from 'react'

interface AudioPlayerProps {
  audioUrl: string | null
  verseKey: string
}

export default function AudioPlayer({ audioUrl, verseKey }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    return () => {
      audioRef.current?.pause()
    }
  }, [])

  async function handleToggle() {
    if (!audioUrl) return

    if (!audioRef.current) {
      setIsLoading(true)
      const audio = new Audio(audioUrl)
      audio.oncanplaythrough = () => setIsLoading(false)
      audio.onended = () => setIsPlaying(false)
      audio.onerror = () => {
        setIsLoading(false)
        setIsPlaying(false)
      }
      audioRef.current = audio
    }

    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      try {
        setIsLoading(true)
        await audioRef.current.play()
        setIsLoading(false)
        setIsPlaying(true)
      } catch {
        setIsLoading(false)
      }
    }
  }

  if (!audioUrl) return null

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleToggle}
        aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
        className="flex items-center gap-2 text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-lg px-3 py-1.5 border border-teal-200 dark:border-teal-700 hover:border-teal-400 dark:hover:border-teal-500"
      >
        {isLoading ? (
          <span className="flex gap-0.5 items-end h-4" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="w-0.5 bg-teal-500 dark:bg-teal-400 rounded-full animate-bounce"
                style={{ height: `${8 + i * 3}px`, animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </span>
        ) : isPlaying ? (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path d="M8 5.14v14l11-7-11-7z" />
          </svg>
        )}
        <span className="text-sm">
          {isLoading ? 'Loading…' : isPlaying ? 'Pause' : 'Listen'}
        </span>
      </button>
      <span className="text-xs text-gray-400 dark:text-gray-500">Mishary Rashid Al-Afasy</span>
    </div>
  )
}
