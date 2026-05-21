import { NextResponse } from 'next/server'
import { generateReflectionPrompt } from '@/lib/claude'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  let body: { verseText: string; translation: string; tafsirExcerpt?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (!body.verseText || !body.translation) {
    return NextResponse.json({ error: 'verseText and translation are required' }, { status: 400 })
  }

  try {
    const prompt = await generateReflectionPrompt(
      body.verseText,
      body.translation,
      body.tafsirExcerpt ?? '',
    )
    return NextResponse.json({ prompt })
  } catch (err) {
    console.error('[api/prompt] Claude error:', err)
    return NextResponse.json({ error: 'Failed to generate prompt' }, { status: 500 })
  }
}
