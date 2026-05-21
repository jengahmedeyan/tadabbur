import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import VerseList from '@/components/VerseList'
import { fetchSurah, fetchVersesByChapter } from '@/lib/quran-api'

export const revalidate = 86400

interface Props {
  params: Promise<{ surahId: string }>
}

export default async function SurahPage({ params }: Props) {
  const { surahId } = await params
  const surahNum = parseInt(surahId, 10)

  if (isNaN(surahNum) || surahNum < 1 || surahNum > 114) notFound()

  const [surah, { verses, pagination }] = await Promise.all([
    fetchSurah(surahNum),
    fetchVersesByChapter(surahNum, 1),
  ])

  if (!surah) notFound()

  return (
    <>
      <Navigation />
      <main className="max-w-2xl mx-auto px-4 py-6 pb-24">
        {/* Back */}
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 mb-5"
        >
          ← All surahs
        </Link>

        {/* Surah header */}
        <div className="bg-gradient-to-r from-teal-700 to-teal-600 rounded-2xl p-6 text-white mb-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-teal-200 text-xs font-semibold uppercase tracking-wide mb-1">
                Surah {surahNum}
              </p>
              <h1 className="text-2xl font-bold">{surah.name_simple}</h1>
              <p className="text-teal-100 text-sm mt-0.5">{surah.name_translation}</p>
            </div>
            <div className="text-right">
              <p
                dir="rtl"
                lang="ar"
                className="text-white text-3xl"
                style={{ fontFamily: 'Amiri, serif' }}
              >
                {surah.name_arabic}
              </p>
              <p className="text-teal-200 text-xs mt-1">
                {surah.verses_count} verses ·{' '}
                {surah.revelation_place === 'makkah' ? 'Meccan' : 'Medinan'}
              </p>
            </div>
          </div>
        </div>

        <VerseList surahId={surahNum} initialVerses={verses} pagination={pagination} />
      </main>
    </>
  )
}
