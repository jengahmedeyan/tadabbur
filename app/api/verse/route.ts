import { NextResponse } from 'next/server'
import { unstable_cache } from 'next/cache'
import { getTodaysVerseKey } from '@/lib/daily-verse'
import { fetchVerse, fetchTafsir, fetchAudio } from '@/lib/quran-api'
import { generateReflectionPrompt } from '@/lib/claude'
import { formatTafsirForDisplay, extractTafsirExcerpt } from '@/lib/tafsir'
import { FALLBACK_VERSES } from '@/lib/fallback-verses'

// Cache the AI prompt generation per verse key for 24 hours.
// The verse changes daily; generating the same question on every page load wastes tokens.
const getCachedReflectionPrompt = unstable_cache(
  async (verseKey: string, verseText: string, translation: string, tafsirExcerpt: string) => {
    void verseKey // included so the cache key is stable across text changes
    return generateReflectionPrompt(verseText, translation, tafsirExcerpt)
  },
  ['reflection-prompt-v1'],
  { revalidate: 86400 },
)

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const verseKeyParam = searchParams.get('verseKey')
  const verseKey = verseKeyParam ?? getTodaysVerseKey()

  try {
    const [verse, tafsir, audio] = await Promise.all([
      fetchVerse(verseKey),
      fetchTafsir(verseKey),
      fetchAudio(verseKey),
    ])

    const tafsirExcerpt = extractTafsirExcerpt(tafsir.text)

    const prompt = await getCachedReflectionPrompt(
      verseKey,
      verse.text_uthmani,
      verse.translations[0]?.text ?? '',
      tafsirExcerpt,
    )

    return NextResponse.json({
      verseKey,
      verse,
      tafsir: { ...tafsir, text: formatTafsirForDisplay(tafsir.text) },
      audio,
      prompt,
    })
  } catch (err) {
    console.error('[api/verse] failed, using fallback:', err)

    // Fall back to a hardcoded verse so the page never crashes
    const fallback = FALLBACK_VERSES.find((v) => v.key === verseKey) ?? FALLBACK_VERSES[0]

    let prompt = ''
    try {
      prompt = await generateReflectionPrompt(
        fallback.textUthmani,
        fallback.translation,
        extractTafsirExcerpt(fallback.tafsir),
      )
    } catch {
      prompt = 'In what area of your life do you feel this verse is speaking directly to you today?'
    }

    return NextResponse.json({
      verseKey: fallback.key,
      verse: {
        verse_key: fallback.key,
        text_uthmani: fallback.textUthmani,
        translations: [{ text: fallback.translation }],
        words: [],
      },
      tafsir: { verse_key: fallback.key, text: formatTafsirForDisplay(fallback.tafsir) },
      audio: null,
      prompt,
    })
  }
}
