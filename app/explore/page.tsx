import Navigation from '@/components/Navigation'
import SurahList from '@/components/SurahList'
import { fetchSurahList } from '@/lib/quran-api'

export const revalidate = 86400

export default async function ExplorePage() {
  const surahs = await fetchSurahList()

  return (
    <>
      <Navigation />
      <main className="max-w-2xl mx-auto px-4 py-6 pb-24">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Explore the Quran</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">114 surahs · choose any verse to reflect on</p>
        </div>
        <SurahList surahs={surahs} />
      </main>
    </>
  )
}
