import { createServerClient } from '@quranjs/api/server'
import type { VerseKey } from '@quranjs/api'

function makeClient(userToken?: string) {
  return createServerClient({
    clientId: process.env.QF_CLIENT_ID!,
    clientSecret: process.env.QF_CLIENT_SECRET!,
    services: { oauth2BaseUrl: process.env.QF_OAUTH2_URL },
    ...(userToken ? { userSession: { accessToken: userToken } } : {}),
  })
}

const client = makeClient()

// ── Public types (kept snake_case for API response compatibility) ─────────────

export interface VerseWord {
  id: number
  text_uthmani: string
  position: number
}

export interface VerseTranslation {
  id: number
  resource_id: number
  text: string
}

export interface Verse {
  id: number
  verse_number: number
  verse_key: string
  text_uthmani: string
  text_uthmani_tajweed: string
  words: VerseWord[]
  translations: VerseTranslation[]
}

export interface Tafsir {
  verse_key: string
  text: string
}

export interface AudioFile {
  verse_key: string
  url: string
  duration?: number
}

export interface StreakData {
  current_streak: number
  longest_streak: number
  last_streak_date?: string
}

export interface Surah {
  id: number
  revelation_place: string
  name_simple: string
  name_complex: string
  name_arabic: string
  name_translation: string
  verses_count: number
  pages: number[]
}

export interface Pagination {
  per_page: number
  current_page: number
  next_page: number | null
  total_pages: number
  total_records: number
}

const QCDN_BASE = 'https://api.qurancdn.com/api/qdc'

// ── Content API (no user token required) ─────────────────────────────────────

/** Fetch a single verse with Saheeh International translation (131) */
export async function fetchVerse(verseKey: string): Promise<Verse> {
  const start = Date.now()
  console.log(`[quran-api] fetchVerse ${verseKey}`)
  const url =
    `${QCDN_BASE}/verses/by_key/${verseKey}` +
    `?translations=131&words=true&word_fields=text_uthmani&fields=text_uthmani,text_uthmani_tajweed`
  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error(`[quran-api] fetchVerse HTTP ${res.status}`)
  const data = await res.json()
  const v = data.verse ?? {}
  console.log(`[quran-api] fetchVerse took ${Date.now() - start}ms`)
  return {
    id: v.id ?? 0,
    verse_number: v.verse_number ?? 0,
    verse_key: v.verse_key ?? verseKey,
    text_uthmani: v.text_uthmani ?? '',
    text_uthmani_tajweed: (v.text_uthmani_tajweed as string) ?? '',
    words: (v.words ?? []).map((w: Record<string, unknown>) => ({
      id: (w.id ?? 0) as number,
      text_uthmani: (w.text_uthmani as string) ?? '',
      position: (w.position as number) ?? 0,
    })),
    translations: (v.translations ?? []).map((t: Record<string, unknown>) => ({
      id: (t.id ?? 0) as number,
      resource_id: (t.resource_id ?? 0) as number,
      text: ((t.text as string) ?? '').replace(/<[^>]+>/g, ''),
    })),
  }
}

/** Fetch all 114 surahs */
export async function fetchSurahList(): Promise<Surah[]> {
  const start = Date.now()
  console.log('[quran-api] fetchSurahList')
  try {
    const res = await fetch(`${QCDN_BASE}/chapters?language=en`, {
      next: { revalidate: 86400 },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    console.log(`[quran-api] fetchSurahList took ${Date.now() - start}ms`)
    return (data.chapters ?? []) as Surah[]
  } catch (err) {
    console.error('[quran-api] fetchSurahList failed:', err)
    return []
  }
}

/** Fetch a single surah's metadata */
export async function fetchSurah(surahNumber: number): Promise<Surah | null> {
  const start = Date.now()
  console.log(`[quran-api] fetchSurah ${surahNumber}`)
  try {
    const res = await fetch(`${QCDN_BASE}/chapters/${surahNumber}?language=en`, {
      next: { revalidate: 86400 },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    console.log(`[quran-api] fetchSurah took ${Date.now() - start}ms`)
    return (data.chapter ?? null) as Surah | null
  } catch (err) {
    console.error(`[quran-api] fetchSurah ${surahNumber} failed:`, err)
    return null
  }
}

/** Fetch verses for a surah (paginated, 50 per page) */
export async function fetchVersesByChapter(
  surahNumber: number,
  page = 1,
): Promise<{ verses: Verse[]; pagination: Pagination | null }> {
  const start = Date.now()
  console.log(`[quran-api] fetchVersesByChapter ${surahNumber} page ${page}`)
  try {
    const url =
      `${QCDN_BASE}/verses/by_chapter/${surahNumber}` +
      `?translations=20&fields=text_uthmani,text_uthmani_tajweed&per_page=50&page=${page}`
    const res = await fetch(url, { next: { revalidate: 86400 } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const raw = await res.json()
    console.log(`[quran-api] fetchVersesByChapter took ${Date.now() - start}ms`)

    // Map to our Verse shape
    const verses: Verse[] = (raw.verses ?? []).map((v: Record<string, unknown>) => ({
      id: v.id as number,
      verse_number: v.verse_number as number,
      verse_key: v.verse_key as string,
      text_uthmani: v.text_uthmani as string,
      text_uthmani_tajweed: (v.text_uthmani_tajweed as string | undefined) ?? undefined,
      words: [],
      translations: ((v.translations ?? []) as Array<Record<string, unknown>>).map((t) => ({
        id: (t.id ?? 0) as number,
        resource_id: (t.resource_id ?? 0) as number,
        // strip footnote HTML tags (<sup foot_note=…>n</sup>)
        text: ((t.text as string) ?? '').replace(/<[^>]+>/g, ''),
      })),
    }))

    return { verses, pagination: (raw.pagination ?? null) as Pagination | null }
  } catch (err) {
    console.error(`[quran-api] fetchVersesByChapter ${surahNumber} failed:`, err)
    return { verses: [], pagination: null }
  }
}

/** Fetch Ibn Kathir English tafsir (169) */
export async function fetchTafsir(verseKey: string): Promise<Tafsir> {
  const start = Date.now()
  console.log(`[quran-api] fetchTafsir ${verseKey}`)
  const v = await client.verses.findByKey(verseKey as VerseKey, { tafsirs: [169] })
  console.log(`[quran-api] fetchTafsir took ${Date.now() - start}ms`)
  const tafsir = v.tafsirs?.[0]
  if (!tafsir) throw new Error(`No tafsir returned for ${verseKey}`)
  return { verse_key: verseKey, text: tafsir.text ?? '' }
}

/** Fetch Mishary Rashid Al-Afasy recitation audio (recitation 7) */
export async function fetchAudio(verseKey: string): Promise<AudioFile | null> {
  const start = Date.now()
  console.log(`[quran-api] fetchAudio ${verseKey}`)
  try {
    const { audioFiles } = await client.audio.findVerseRecitationsByKey(
      verseKey as VerseKey,
      '7',
    )
    console.log(`[quran-api] fetchAudio took ${Date.now() - start}ms`)
    const first = audioFiles[0]
    if (!first) return null
    return { verse_key: verseKey, url: first.audioUrl }
  } catch {
    console.warn(`[quran-api] fetchAudio failed for ${verseKey}`)
    return null
  }
}

// ── User API (requires Quran Foundation user token) ───────────────────────────

/** Save a bookmark via Quran Foundation User API */
export async function saveBookmark(verseKey: string, userToken: string): Promise<boolean> {
  try {
    await makeClient(userToken).auth.bookmarks.create({ mushaf_id: 1, key: verseKey })
    return true
  } catch {
    return false
  }
}

/** Get user streak via Quran Foundation User API */
export async function getQuranFoundationStreak(userToken: string): Promise<StreakData | null> {
  try {
    const res = await fetch('https://api.qurancdn.com/api/qdc/streaks', {
      headers: { Authorization: `Bearer ${userToken}` },
      cache: 'no-store',
    })
    if (!res.ok) return null
    return (await res.json()) as StreakData
  } catch {
    return null
  }
}

/** Record activity (called after reflection is saved) */
export async function recordActivity(userToken: string): Promise<boolean> {
  try {
    const res = await fetch('https://api.qurancdn.com/api/qdc/streaks/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
    })
    return res.ok
  } catch {
    return false
  }
}

/** Post a public reflection to Quran Foundation community */
export async function postPublicReflection(
  body: string,
  verseKey: string,
  userToken: string,
): Promise<boolean> {
  try {
    const res = await fetch('https://api.qurancdn.com/api/qdc/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ body, reference: verseKey, visibility: 'public' }),
    })
    return res.ok
  } catch {
    return false
  }
}
