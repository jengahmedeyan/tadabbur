import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { fetchVerse, fetchTafsir } from '@/lib/quran-api'
import { generateChallengePrompt } from '@/lib/claude'
import { extractTafsirExcerpt, formatTafsirForDisplay } from '@/lib/tafsir'
import {
  getCurrentChallengeVerse,
  getDayOfChallenge,
  getMonday,
} from '@/lib/challenge-verses'

export const dynamic = 'force-dynamic'

export async function GET() {
  const challengeVerse = getCurrentChallengeVerse()
  const dayNumber = getDayOfChallenge()
  const monday = getMonday()
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)

  // Fetch verse + tafsir once — used for both prompt generation and the response
  let verseData = null
  let tafsirText = ''
  let tafsirExcerptForPrompt = ''
  try {
    const [verse, tafsir] = await Promise.all([
      fetchVerse(challengeVerse.key),
      fetchTafsir(challengeVerse.key),
    ])
    verseData = verse
    tafsirText = formatTafsirForDisplay(tafsir.text)
    tafsirExcerptForPrompt = extractTafsirExcerpt(tafsir.text)
  } catch {
    // non-fatal — verse card will render without tafsir, prompts will use empty excerpt
  }

  // Get or generate today's challenge prompt (cached in DB by week+day)
  let todayPrompt = ''

  let challengeRecord = await prisma.weeklyChallenge.findFirst({
    where: { verseKey: challengeVerse.key, weekStart: monday },
  })

  if (challengeRecord) {
    try {
      const prompts = JSON.parse(challengeRecord.dayPrompts) as string[]
      todayPrompt = prompts[dayNumber - 1] ?? ''
    } catch {
      todayPrompt = ''
    }
  }

  // Generate missing prompts using already-fetched verse data
  if (!todayPrompt && verseData) {
    try {
      const verseText = verseData.text_uthmani
      const translation = verseData.translations[0]?.text ?? ''

      if (!challengeRecord) {
        const allPrompts = await Promise.all(
          Array.from({ length: 7 }, (_, i) =>
            generateChallengePrompt(i + 1, verseText, translation, tafsirExcerptForPrompt),
          ),
        )
        challengeRecord = await prisma.weeklyChallenge.create({
          data: {
            verseKey: challengeVerse.key,
            weekStart: monday,
            weekEnd: sunday,
            theme: challengeVerse.theme,
            dayPrompts: JSON.stringify(allPrompts),
          },
        })
        todayPrompt = allPrompts[dayNumber - 1]
      } else {
        todayPrompt = await generateChallengePrompt(
          dayNumber,
          verseText,
          translation,
          tafsirExcerptForPrompt,
        )
      }
    } catch (err) {
      console.error('[api/challenge] prompt generation failed:', err)
    }
  }

  if (!todayPrompt) {
    todayPrompt = `On Day ${dayNumber} of this challenge, reflect deeply on what this verse is asking of you personally.`
  }

  // Community stats
  const totalReflections = await prisma.reflection.count({
    where: { verseKey: challengeVerse.key, isChallengeWeek: true, createdAt: { gte: monday } },
  })

  // User progress (requires session — optional)
  const session = await getServerSession(authOptions)
  let userProgress: boolean[] = Array(7).fill(false)
  if (session?.user) {
    const userId = (session.user as typeof session.user & { id: string }).id
    const userReflections = await prisma.reflection.findMany({
      where: { userId, verseKey: challengeVerse.key, isChallengeWeek: true, createdAt: { gte: monday } },
      select: { createdAt: true },
    })
    userReflections.forEach((r) => {
      const day = Math.floor((new Date(r.createdAt).getTime() - monday.getTime()) / 86_400_000)
      if (day >= 0 && day < 7) userProgress[day] = true
    })
  }

  return NextResponse.json({
    verseKey: challengeVerse.key,
    theme: challengeVerse.theme,
    verse: verseData,
    tafsirText,
    dayNumber,
    weekStart: monday.toISOString(),
    weekEnd: sunday.toISOString(),
    todayPrompt,
    totalReflections,
    userProgress,
  })
}
