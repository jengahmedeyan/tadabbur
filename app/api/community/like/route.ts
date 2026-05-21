import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: { reflectionId: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body.reflectionId) {
    return NextResponse.json({ error: 'reflectionId required' }, { status: 400 })
  }

  const userId = (session.user as typeof session.user & { id: string }).id

  const existing = await prisma.like.findUnique({
    where: { userId_reflectionId: { userId, reflectionId: body.reflectionId } },
  })
  if (existing) {
    return NextResponse.json({ error: 'Already liked' }, { status: 409 })
  }

  const [, updated] = await prisma.$transaction([
    prisma.like.create({ data: { userId, reflectionId: body.reflectionId } }),
    prisma.reflection.update({
      where: { id: body.reflectionId },
      data: { likes: { increment: 1 } },
      select: { id: true, likes: true },
    }),
  ])

  return NextResponse.json(updated)
}
