import { prisma } from './prisma'
import type { Streak } from '@prisma/client'

export interface StreakStatus {
  currentStreak: number
  longestStreak: number
  mercyDaysUsed: number
  mercyDaysRemaining: number
  lastActivity: Date | null
  lastMercyDay: Date | null
  status: 'active' | 'mercy_available' | 'broken'
  message: string
}

export function getMonday(date: Date = new Date()): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function getMercyDaysRemainingThisWeek(streak: Streak): number {
  const monday = getMonday()
  if (!streak.lastMercyDay || new Date(streak.lastMercyDay) < monday) return 1
  return Math.max(0, 1 - streak.mercyDaysUsed)
}

export function calculateStreakStatus(streak: Streak | null): StreakStatus {
  if (!streak || !streak.lastActivity) {
    return {
      currentStreak: 0,
      longestStreak: streak?.longestStreak ?? 0,
      mercyDaysUsed: 0,
      mercyDaysRemaining: 1,
      lastActivity: null,
      lastMercyDay: null,
      status: 'active',
      message: 'Start your first reflection today',
    }
  }

  const now = new Date()
  const lastActivity = new Date(streak.lastActivity)
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const lastActivityStart = new Date(
    lastActivity.getFullYear(),
    lastActivity.getMonth(),
    lastActivity.getDate(),
  )
  const daysSince = Math.floor(
    (todayStart.getTime() - lastActivityStart.getTime()) / 86_400_000,
  )
  const mercyRemaining = getMercyDaysRemainingThisWeek(streak)

  if (daysSince <= 1) {
    const msg =
      daysSince === 0
        ? `${streak.currentStreak}-day streak — keep going!`
        : `${streak.currentStreak}-day streak — reflect today to continue!`
    return {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      mercyDaysUsed: streak.mercyDaysUsed,
      mercyDaysRemaining: mercyRemaining,
      lastActivity: streak.lastActivity,
      lastMercyDay: streak.lastMercyDay,
      status: 'active',
      message: msg,
    }
  }

  if (daysSince === 2 && mercyRemaining > 0) {
    return {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      mercyDaysUsed: streak.mercyDaysUsed,
      mercyDaysRemaining: mercyRemaining,
      lastActivity: streak.lastActivity,
      lastMercyDay: streak.lastMercyDay,
      status: 'mercy_available',
      message: `You missed yesterday. You have 1 mercy day this week — reflect today to keep your ${streak.currentStreak}-day streak.`,
    }
  }

  return {
    currentStreak: 0,
    longestStreak: streak.longestStreak,
    mercyDaysUsed: streak.mercyDaysUsed,
    mercyDaysRemaining: mercyRemaining,
    lastActivity: streak.lastActivity,
    lastMercyDay: streak.lastMercyDay,
    status: 'broken',
    message: 'Your streak ended. Alhamdulillah — start fresh today.',
  }
}

export async function applyStreakActivity(userId: string): Promise<StreakStatus> {
  const existing = await prisma.streak.findUnique({ where: { userId } })
  const status = calculateStreakStatus(existing)
  const now = new Date()

  if (!existing) {
    await prisma.streak.create({
      data: { userId, currentStreak: 1, longestStreak: 1, lastActivity: now },
    })
  } else if (status.status === 'mercy_available') {
    await prisma.streak.update({
      where: { userId },
      data: { lastMercyDay: now, mercyDaysUsed: { increment: 1 }, lastActivity: now },
    })
  } else if (status.status === 'broken') {
    await prisma.streak.update({
      where: { userId },
      data: { currentStreak: 1, lastActivity: now },
    })
  } else {
    // Normal — only increment if we haven't reflected today
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const lastActivityStart = new Date(
      existing.lastActivity!.getFullYear(),
      existing.lastActivity!.getMonth(),
      existing.lastActivity!.getDate(),
    )
    if (todayStart.getTime() > lastActivityStart.getTime()) {
      const newStreak = existing.currentStreak + 1
      await prisma.streak.update({
        where: { userId },
        data: {
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, existing.longestStreak),
          lastActivity: now,
        },
      })
    }
  }

  const updated = await prisma.streak.findUnique({ where: { userId } })
  return calculateStreakStatus(updated)
}
