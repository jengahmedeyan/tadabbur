import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const verseKey = searchParams.get('verseKey')
  const page = parseInt(searchParams.get('page') ?? '1', 10)
  const limit = 10
  const skip = (page - 1) * limit

  const where = {
    isPublic: true,
    ...(verseKey ? { verseKey } : {}),
  }

  const [reflections, total] = await Promise.all([
    prisma.reflection.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        user: { select: { id: true, name: true, location: true } },
      },
    }),
    prisma.reflection.count({ where }),
  ])

  return NextResponse.json({ reflections, total, page, pages: Math.ceil(total / limit) })
}
