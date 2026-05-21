import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { streamDeepeningReflection, parseFollowUps } from '@/lib/claude'
import { recordActivity, postPublicReflection } from '@/lib/quran-api'
import { applyStreakActivity } from '@/lib/streak'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  let body: {
    verseKey: string
    verseText: string
    translation: string
    tafsirExcerpt: string
    prompt: string
    userText: string
    isPublic: boolean
    inputMethod?: 'text' | 'voice'
    isChallengeWeek?: boolean
    surahNumber?: number
    verseNumber?: number
  }

  try {
    body = await request.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const wordCount = body.userText?.trim().split(/\s+/).filter(Boolean).length ?? 0
  if (!body.userText || wordCount < 20) {
    return new Response(JSON.stringify({ error: 'Reflection too short (minimum 20 words)' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const userId = (session.user as typeof session.user & { id: string }).id

  // Generate a reflection ID up-front so we can send it immediately
  const reflectionId = crypto.randomUUID().replace(/-/g, '')

  const encoder = new TextEncoder()
  let fullText = ''

  const stream = streamDeepeningReflection(
    body.verseText,
    body.translation,
    body.tafsirExcerpt,
    body.prompt,
    body.userText,
  )

  const readableStream = new ReadableStream({
    async start(controller) {
      // Send the reflection ID first so the client can track it
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: 'id', reflectionId })}\n\n`),
      )

      try {
        stream.on('text', (text: string) => {
          fullText += text
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: 'text', content: text })}\n\n`),
          )
        })

        await stream.finalMessage()

        const { deepening, followUpQuestions } = parseFollowUps(fullText)

        // Save reflection to local DB (best-effort)
        try {
          // Parse surah/verse number from verseKey if not provided
          const [parsedSurah, parsedVerse] = body.verseKey.split(':').map(Number)
          await prisma.reflection.create({
            data: {
              id: reflectionId,
              userId,
              verseKey: body.verseKey,
              surahNumber: body.surahNumber ?? parsedSurah ?? null,
              verseNumber: body.verseNumber ?? parsedVerse ?? null,
              verseText: body.verseText,
              translation: body.translation,
              prompt: body.prompt,
              userText: body.userText,
              inputMethod: body.inputMethod ?? 'text',
              aiDeepening: deepening,
              isPublic: body.isPublic ?? false,
              isChallengeWeek: body.isChallengeWeek ?? false,
            },
          })

          // Update streak with mercy-day-aware logic
          await applyStreakActivity(userId)
        } catch (dbErr) {
          console.error('[api/reflect] DB save failed:', dbErr)
        }

        // Fire-and-forget Quran Foundation User API calls
        const user = await prisma.user.findUnique({ where: { id: userId } })
        if (user?.quranApiToken) {
          recordActivity(user.quranApiToken).catch(() => {})
          if (body.isPublic) {
            postPublicReflection(body.userText, body.verseKey, user.quranApiToken).catch(() => {})
          }
        }

        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: 'done', followUpQuestions })}\n\n`,
          ),
        )
      } catch (err) {
        console.error('[api/reflect] streaming error:', err)
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: 'error', message: 'Stream failed' })}\n\n`),
        )
      } finally {
        controller.close()
      }
    },
  })

  return new Response(readableStream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
