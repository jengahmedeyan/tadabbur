import { NextResponse } from 'next/server'
import { fetchSurahList, fetchSurah, fetchVersesByChapter } from '@/lib/quran-api'

export const revalidate = 86400

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const surahParam = searchParams.get('surah')
  const page = parseInt(searchParams.get('page') ?? '1', 10)

  if (surahParam) {
    const surahNum = parseInt(surahParam, 10)
    if (isNaN(surahNum) || surahNum < 1 || surahNum > 114) {
      return NextResponse.json({ error: 'Invalid surah number' }, { status: 400 })
    }
    const [surah, { verses, pagination }] = await Promise.all([
      fetchSurah(surahNum),
      fetchVersesByChapter(surahNum, page),
    ])
    return NextResponse.json({ surah, verses, pagination })
  }

  const chapters = await fetchSurahList()
  return NextResponse.json({ chapters })
}
