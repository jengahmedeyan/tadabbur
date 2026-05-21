export interface ChallengeVerse {
  key: string
  theme: string
}

// 52 verses — one per week of the year
export const CHALLENGE_VERSES: ChallengeVerse[] = [
  { key: '2:286', theme: 'capacity and mercy' },
  { key: '94:5', theme: 'ease within hardship' },
  { key: '13:28', theme: 'peace of heart' },
  { key: '39:53', theme: 'hope and forgiveness' },
  { key: '65:3', theme: 'tawakkul' },
  { key: '3:173', theme: 'trust under fear' },
  { key: '14:7', theme: 'gratitude and increase' },
  { key: '2:153', theme: 'patience and prayer' },
  { key: '50:16', theme: 'divine proximity' },
  { key: '3:200', theme: 'steadfastness' },
  { key: '25:63', theme: 'servants of the Most Merciful' },
  { key: '49:13', theme: 'human diversity and taqwa' },
  { key: '16:97', theme: 'the good life' },
  { key: '68:4', theme: 'noble character' },
  { key: '91:9', theme: 'purification of the soul' },
  { key: '6:162', theme: 'worship and purpose' },
  { key: '51:56', theme: 'purpose of creation' },
  { key: '17:23', theme: 'kindness to parents' },
  { key: '31:18', theme: 'avoiding arrogance' },
  { key: '2:177', theme: 'true righteousness' },
  { key: '4:36', theme: 'worship and goodness to others' },
  { key: '5:8', theme: 'justice even toward enemies' },
  { key: '7:180', theme: 'the beautiful names of Allah' },
  { key: '9:119', theme: 'company of the truthful' },
  { key: '10:62', theme: 'allies of Allah' },
  { key: '16:128', theme: 'taqwa and excellence' },
  { key: '18:46', theme: 'enduring deeds' },
  { key: '20:14', theme: 'prayer as remembrance' },
  { key: '21:87', theme: 'supplication of Yunus' },
  { key: '22:46', theme: 'hearts that understand' },
  { key: '24:35', theme: 'light of Allah' },
  { key: '29:45', theme: 'prayer as protection' },
  { key: '30:21', theme: 'love and mercy in marriage' },
  { key: '33:41', theme: 'constant remembrance' },
  { key: '35:29', theme: 'those who recite and act' },
  { key: '38:29', theme: 'pondering for wisdom' },
  { key: '40:60', theme: 'supplication answered' },
  { key: '41:30', theme: 'steadfastness and glad tidings' },
  { key: '47:7', theme: 'helping Allah and being helped' },
  { key: '48:4', theme: 'tranquility from Allah' },
  { key: '53:39', theme: 'the reward of striving' },
  { key: '55:13', theme: 'which favors will you deny' },
  { key: '57:20', theme: 'the nature of worldly life' },
  { key: '59:18', theme: 'preparation for tomorrow' },
  { key: '66:8', theme: 'sincere repentance' },
  { key: '67:2', theme: 'the test of deeds' },
  { key: '73:8', theme: 'devoting yourself to Allah' },
  { key: '75:2', theme: 'the self-reproaching soul' },
  { key: '79:40', theme: 'restraining desire' },
  { key: '84:6', theme: 'striving toward Allah' },
  { key: '89:27', theme: 'the tranquil soul' },
  { key: '103:1', theme: 'time, loss, and faith' },
]

export function getMonday(date: Date = new Date()): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function getWeekIndex(date: Date = new Date()): number {
  const yearStart = new Date(date.getFullYear(), 0, 1)
  const weekNum = Math.floor((date.getTime() - yearStart.getTime()) / (7 * 86_400_000))
  return weekNum % CHALLENGE_VERSES.length
}

export function getCurrentChallengeVerse(): ChallengeVerse {
  return CHALLENGE_VERSES[getWeekIndex()]
}

export function getDayOfChallenge(date: Date = new Date()): number {
  const monday = getMonday(date)
  const diff = Math.floor((date.getTime() - monday.getTime()) / 86_400_000)
  return Math.min(diff + 1, 7)
}
