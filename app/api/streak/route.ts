import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calculateStreakStatus, applyStreakActivity } from '@/lib/streak'
import { getQuranFoundationStreak } from '@/lib/quran-api'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as typeof session.user & { id: string }).id

  // Try Quran Foundation API first for raw streak number
  const user = await prisma.user.findUnique({ where: { id: userId } })
  let qfCurrentStreak: number | null = null
  if (user?.quranApiToken) {
    const qfStreak = await getQuranFoundationStreak(user.quranApiToken)
    if (qfStreak) qfCurrentStreak = qfStreak.current_streak
  }

  // Always return our local streak status (has mercy day logic)
  const streak = await prisma.streak.findUnique({ where: { userId } })
  const status = calculateStreakStatus(streak)

  return NextResponse.json({
    ...status,
    // If QF API returned a value, use the max to stay in sync
    currentStreak: qfCurrentStreak !== null
      ? Math.max(status.currentStreak, qfCurrentStreak)
      : status.currentStreak,
    source: qfCurrentStreak !== null ? 'quran-foundation+local' : 'local',
  })
}
