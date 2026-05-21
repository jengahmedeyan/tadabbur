import { NextResponse } from 'next/server'
import { generateScholarResponse } from '@/lib/claude'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  let body: { verseKey: string; verseText: string; translation: string; question: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body.verseKey || !body.question) {
    return NextResponse.json({ error: 'verseKey and question are required' }, { status: 400 })
  }

  try {
    const response = await generateScholarResponse(
      body.verseKey,
      body.verseText ?? '',
      body.translation ?? '',
      body.question,
    )
    return NextResponse.json({ response })
  } catch (err) {
    console.error('[api/scholar] error:', err)
    return NextResponse.json({ error: 'Failed to generate scholar response' }, { status: 500 })
  }
}
