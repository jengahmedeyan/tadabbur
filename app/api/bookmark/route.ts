import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { saveBookmark } from '@/lib/quran-api'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ isBookmarked: false })

  const { searchParams } = new URL(request.url)
  const verseKey = searchParams.get('verseKey')
  if (!verseKey) return NextResponse.json({ error: 'verseKey required' }, { status: 400 })

  const userId = (session.user as typeof session.user & { id: string }).id
  const bookmark = await prisma.bookmark.findUnique({
    where: { userId_verseKey: { userId, verseKey } },
  })
  return NextResponse.json({ isBookmarked: !!bookmark })
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { verseKey: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body.verseKey) return NextResponse.json({ error: 'verseKey required' }, { status: 400 })

  const userId = (session.user as typeof session.user & { id: string }).id

  await prisma.bookmark.upsert({
    where: { userId_verseKey: { userId, verseKey: body.verseKey } },
    create: { userId, verseKey: body.verseKey },
    update: {},
  })

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { quranApiToken: true } })
  if (user?.quranApiToken) {
    saveBookmark(body.verseKey, user.quranApiToken).catch(() => {})
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: { verseKey: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body.verseKey) return NextResponse.json({ error: 'verseKey required' }, { status: 400 })

  const userId = (session.user as typeof session.user & { id: string }).id
  await prisma.bookmark.deleteMany({ where: { userId, verseKey: body.verseKey } })

  return NextResponse.json({ ok: true })
}
