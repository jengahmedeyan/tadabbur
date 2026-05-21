'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import type { StreakStatus } from '@/lib/streak'

export default function StreakBadge() {
  const { data: session } = useSession()
  const [streakData, setStreakData] = useState<Pick<
    StreakStatus,
    'currentStreak' | 'status' | 'mercyDaysRemaining'
  > | null>(null)

  useEffect(() => {
    if (!session) return
    fetch('/api/streak')
      .then((r) => r.json())
      .then((d) =>
        setStreakData({
          currentStreak: d.currentStreak ?? 0,
          status: d.status ?? 'active',
          mercyDaysRemaining: d.mercyDaysRemaining ?? 1,
        }),
      )
      .catch(() => {})
  }, [session])

  if (!session || !streakData) return null

  const isMercyAvailable = streakData.status === 'mercy_available'
  const isBroken = streakData.status === 'broken'

  const icon = isBroken ? '✨' : isMercyAvailable ? '🌙' : '🔥'
  const label = isBroken ? 'Start fresh' : `${streakData.currentStreak}d`

  const tooltip = isBroken
    ? 'Your streak ended. Reflect today to start fresh.'
    : isMercyAvailable
    ? `You have a mercy day available — reflect today to keep your ${streakData.currentStreak}-day streak. (Allah is Al-Ghafur — mercy is built in.)`
    : `${streakData.currentStreak}-day reflection streak`

  return (
    <div
      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${
        isBroken
          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
          : isMercyAvailable
          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
          : 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
      }`}
      title={tooltip}
    >
      <span>{icon}</span>
      <span>{label}</span>
      {isMercyAvailable && (
        <span className="text-xs font-normal opacity-75">mercy</span>
      )}
    </div>
  )
}
