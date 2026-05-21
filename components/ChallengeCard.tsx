'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface ChallengeData {
  verseKey: string
  theme: string
  dayNumber: number
  totalReflections: number
}

export default function ChallengeCard() {
  const [data, setData] = useState<ChallengeData | null>(null)

  useEffect(() => {
    fetch('/api/challenge')
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
  }, [])

  if (!data) return null

  const progress = Array.from({ length: 7 }, (_, i) => i < data.dayNumber)

  return (
    <Link
      href="/challenge"
      className="block bg-gradient-to-r from-teal-700 to-teal-600 rounded-2xl p-5 text-white hover:from-teal-800 hover:to-teal-700 transition-all shadow-sm"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-teal-200 text-xs font-semibold uppercase tracking-wide mb-1">
            Verse of the Week Challenge
          </p>
          <p className="font-bold text-base">Day {data.dayNumber} of 7</p>
          <p className="text-teal-100 text-sm capitalize">{data.theme}</p>
        </div>
        <div className="text-right">
          <p className="text-teal-100 text-xs">{data.totalReflections.toLocaleString()} reflections</p>
          <p className="text-teal-200 text-xs mt-0.5">this week</p>
        </div>
      </div>

      {/* 7-day dot progress */}
      <div className="flex gap-1.5 items-center">
        {progress.map((filled, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition-all ${
              filled
                ? 'bg-white w-6'
                : i === data.dayNumber - 1
                ? 'bg-teal-300 w-4'
                : 'bg-teal-500 w-2'
            }`}
            title={`Day ${i + 1}`}
          />
        ))}
        <span className="ml-1 text-teal-200 text-xs">Join the challenge →</span>
      </div>
    </Link>
  )
}
