import 'dotenv/config'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '@prisma/client'
import { createServerClient } from '@quranjs/api/server'
import type { VerseKey } from '@quranjs/api'
import { FALLBACK_VERSES } from '../lib/fallback-verses'

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

const qf = createServerClient({
  clientId: process.env.QF_CLIENT_ID ?? '',
  clientSecret: process.env.QF_CLIENT_SECRET ?? '',
  services: { oauth2BaseUrl: process.env.QF_OAUTH2_URL },
})

const USERS = [
  { name: 'Aisha Mohammed', email: 'aisha@demo.tadabbur.app', location: 'London, UK' },
  { name: 'Omar Khalid', email: 'omar@demo.tadabbur.app', location: 'Toronto, Canada' },
  { name: 'Fatima Rahman', email: 'fatima@demo.tadabbur.app', location: 'Kuala Lumpur' },
]

const REFLECTIONS = [
  {
    userIndex: 0,
    verseKey: '13:28',
    prompt:
      'Think of the last time you felt genuinely settled — not distracted, not numb, but at rest. What were you doing, and what does this verse suggest about why that particular thing brought you peace?',
    userText:
      "Reading this verse during a particularly anxious week reminded me that I had been seeking calm in distraction rather than in remembrance. I would scroll my phone, watch videos, talk to friends — anything to avoid sitting with the unease. But the verse says tuma'ninah — a deep, settled stillness. I hadn't been seeking that. I had been seeking noise.",
    aiDeepening:
      "What you've named is one of the most common spiritual misdiagnoses of our time. The Arabic tuma'ninah (تَطْمَئِنُّ) is distinct from sukoon (stillness) — it carries the sense of the heart finally landing, like a bird that has been circling coming to rest on a branch. Ibn Kathir notes this verse comes immediately after a description of those whose hearts are hard and wander far from guidance.\n\nThe Quran doesn't say remembrance is pleasant or comfortable — it says it produces tuma'ninah. There is a difference between comfort-seeking and genuinely settling the heart. You identified that distinction yourself: scrolling produces neither.\n\nA hadith in Tirmidhi describes the heart as being like a feather tossed by the wind — it has no natural resting place except in the remembrance of the One who created it. What you're describing isn't a failure of character but a structural reality of the human heart.\n\nHere is a question worth sitting with: When you do engage in dhikr, what prevents the settling from lasting — and is it possible the restlessness itself is the beginning of the remembrance?",
    isPublic: true,
    likes: 14,
  },
  {
    userIndex: 1,
    verseKey: '94:5',
    prompt:
      'The Arabic uses "with" not "after" — implying ease is present within the hardship itself, not merely following it. Is there a difficulty in your life right now where you might, if you looked closely, already see the ease woven in?',
    userText:
      "What moved me was the Arabic particle ma'a — WITH hardship, not AFTER. I've always read this verse as a promise about the future, a light at the end of the tunnel. But ma'a changes everything. The ease is already present, woven into the difficulty itself. I've been looking for the door out when perhaps I should look for the light within the room I'm in.",
    aiDeepening:
      "You've caught something that most readers miss. The grammatical nuance you identified — ma'a (مع) versus ba'd (بعد) — is one that Ibn Abbas explicitly commented on. He noted that the definite article on al-usr (the hardship) while yusr (ease) is indefinite means: the same hardship cannot return twice, but multiple eases can accompany a single difficulty.\n\nThe early Muslims in Mecca received this surah while experiencing intense persecution. The 'ease' that came 'with' the hardship included the spiritual strengthening, the community bonding, the clarity of purpose, the deepening of tawakkul — not despite the difficulty but within it.\n\nThere is a concept in Sufic thought called al-faraj fi al-karb — relief within distress. Sheikh Al-Jilani wrote that the believer who learns to perceive this is no longer waiting for suffering to end, but is actively mining it for what it contains.\n\nYour metaphor of the light within the room is particularly apt. What do you think is the practical difference in how you'd move through a difficult situation if you were looking for the ease within it rather than the exit out of it?",
    isPublic: true,
    likes: 22,
  },
  {
    userIndex: 2,
    verseKey: '39:53',
    prompt:
      'Allah calls those who have sinned "My servants" — not strangers, not enemies. What does this act of claiming them even in their transgression reveal about the nature of divine mercy, and how does it challenge how you see your own shortcomings?',
    userText:
      "Allah addresses those who have wronged themselves — not as criminals, but as 'My servants.' That possessive. That intimacy in a verse about sin. I sat with this for a long time. When I think about my own mistakes, the voice in my head is cold, prosecutorial. But this verse is addressed with warmth — ya ibadi. It is the address of a parent to a child who has stumbled.",
    aiDeepening:
      "The distinction you are drawing — between the inner prosecutorial voice and the divine address — touches something profound in Islamic spiritual psychology. The scholars who wrote on tazkiyat al-nafs (purification of the soul) noted that excessive self-accusation, while sometimes mistaken for piety, can actually become a form of arrogance — placing one's own judgment of oneself above Allah's mercy.\n\nThe possessive ya ibadi ('My servants') in this verse is described by Imam al-Qurtubi as an act of tashreef — a bestowing of honor. Allah is claiming ownership at the very moment of acknowledging transgression. This is not despite the sin but, in some sense, alongside it.\n\nThere is a famous statement attributed to Ibn Ata'illah: 'Your sin does not diminish your standing with Allah as much as your despair of His mercy.' The Quran, notably, lists despair of divine mercy (qanut) alongside shirk as one of the gravest spiritual states.\n\nThe metaphor you used — a parent to a child who has stumbled — is closer to the Quranic register than you might realize. There are hadiths using similar imagery. One in Bukhari describes Allah's mercy toward His servants as exceeding even a mother's mercy for her nursing child.\n\nHere is a question for you: If you truly believed in the intimacy of that ya ibadi — that even your stumbling does not break that relationship — how would you speak differently to yourself after a mistake?",
    isPublic: true,
    likes: 31,
  },
  {
    userIndex: 0,
    verseKey: '2:286',
    prompt:
      'If this verse is literally true — that every difficulty in your life is something you are capable of bearing — what does this imply about untapped capacities you may not yet know you have?',
    userText:
      "I've always read this verse as comforting, but today I read it as challenging. If I genuinely cannot be given more than I can bear, then every time I say 'I can't do this,' I'm claiming something false. The verse isn't just mercy — it's a statement about human capacity. It's saying: you are more capable than you know. The difficulty is the proof.",
    aiDeepening:
      "This is a reading that moves through comfort into growth — which is precisely the direction of genuine tadabbur. Most people receive this verse as a ceiling on suffering; you've received it as a floor of capacity.\n\nThe scholars note that wus'aha — 'its capacity' — refers not to the maximum possible endurance but to the natural capability of the soul. It isn't saying Allah will stretch you to your absolute breaking point; it's saying the fit is appropriate, like a garment cut to size.\n\nThere is a dimension here that intersects with hadith. The Prophet (peace be upon him) said: 'Allah does not allow the believer to remain in any state — whether of hardship or ease — without it being good for them.' The capacities you're pointing to are not abstract; they are being actively developed through the experience.\n\nSome mufassirun also note that the verse comes at the end of Surah Al-Baqarah, immediately after a long passage about the laws and obligations of Islam. The context implies: these obligations are all within your capability — not by accident, but by design.\n\nWhat would change in how you approach your current struggles if you took seriously the idea that the struggle itself is evidence of your readiness for it?",
    isPublic: true,
    likes: 18,
  },
  {
    userIndex: 1,
    verseKey: '65:3',
    prompt:
      'Tawakkul is often described as trust after taking means — not passivity. What is one area of your life where you have taken every reasonable means, and yet struggle to release the outcome? What makes release difficult?',
    userText:
      "I've been applying for a new role for months. I've done everything I can — prepared, networked, interviewed. And yet I check my email compulsively, run through scenarios, imagine failures. Intellectually I know this is the moment for tawakkul. Emotionally I haven't arrived there. Reading this verse, I asked myself: do I actually believe Allah is sufficient? My behavior suggests I do not.",
    aiDeepening:
      "Your honesty is itself a form of reflection that is rare. Most people describe tawakkul as something they have or aspire to; you have named the gap between intellectual assent and lived trust — which is where real spiritual work begins.\n\nIbn al-Qayyim defined tawakkul not as the absence of effort or emotion, but as 'the heart's reliance upon Allah after having taken the necessary means.' He was careful to say the emotions — the anxiety, the hope, the anticipation — are not the problem. The problem is when those emotions begin to drive the heart rather than pass through it.\n\nThe word hasbuh — 'sufficient for him' — is the same root as the phrase hasbunallah ('Allah is sufficient for us'), which Ibrahim (peace be upon him) reportedly said when thrown into the fire. The sufficiency is not contingent on the outcome being what we want. It means: whatever comes, the resource available is adequate to it.\n\nThere is also a subtlety in the Arabic: the verb tawakkala is in the perfect tense in the condition, but the reward (huwa hasbuh) is in the present continuous. The act of relying is in the past; the sufficiency is ongoing. This is a structural promise — once you place your affairs with Allah, He is perpetually sufficient.\n\nWhat if the compulsive email checking is not a failure of tawakkul but an invitation to practice it — each time you reach for your phone, a moment to consciously release?",
    isPublic: true,
    likes: 27,
  },
  {
    userIndex: 2,
    verseKey: '13:28',
    prompt:
      'The verse says hearts — plural, universal. Is there someone in your life whose restlessness you have been trying to fix? And what does this verse suggest about the limits of what you can offer them?',
    userText:
      "My younger brother has been struggling for years — anxiety, lack of direction, anger. I keep trying to help him, sending him articles, suggesting therapists, checking in constantly. Reading this verse I realized: I've been trying to be his tuma'ninah. But that's not something I can give. Only Allah can give that. And my constant fixing might actually be getting in the way of him finding it himself.",
    aiDeepening:
      "What you've arrived at is a recognition that spiritual literature calls the distinction between shafaqa (compassion that acts within its limits) and takalluf (a taking-on of burdens that are not yours to carry). The Prophet (peace be upon him) loved his companions intensely and still could not guide those he wished — the Quran explicitly reminds him of this in multiple places.\n\nThere is a tension here worth holding carefully. This verse doesn't say 'leave struggling people to find their own way.' It says the hearts find rest in remembrance. Your role — as a sibling, as someone who cares — might be less about solving and more about creating conditions and modeling.\n\nThe scholars who wrote on amr bi al-ma'ruf (enjoining good) noted that the manner of invitation often matters more than the content. When we project urgency and anxiety onto those we are trying to help, we can inadvertently communicate that we don't trust their capacity — or Allah's.\n\nA useful frame: instead of being the source of his tuma'ninah, what if you became someone in whose presence he feels less judged and therefore more open? That is a different kind of help — and perhaps a harder one.\n\nWhat do you think your brother would say, if asked honestly, about what kind of support actually helps him?",
    isPublic: false,
    likes: 0,
  },
  {
    userIndex: 0,
    verseKey: '50:16',
    prompt:
      'This verse uses one of the most intimate anatomical references in the Quran. When have you felt most aware of divine proximity — and what made that awareness possible in that moment?',
    userText:
      "The jugular vein. The one thing that if severed, you are gone in minutes. Allah chose that as the image of proximity. Not 'close like a friend' or 'close like a parent' — but close like the vein that keeps you alive. I found myself suddenly very aware of my own heartbeat while reading this. Each beat, He knows. He is there. This is either terrifying or deeply comforting, and I'm not sure which.",
    aiDeepening:
      "Your instinct to hold both possibilities — terrifying and comforting — is spiritually mature. The scholars who commented on this verse noted precisely this duality. Imam Al-Baghawi wrote that this proximity is first a statement about divine knowledge (He is aware of everything within you), but it is also a statement about divine accompaniment.\n\nThe jugular vein is not incidental imagery. In 7th century Arabia, it was understood as the seat of life itself — to touch it was to touch the boundary between being and non-being. Allah is closer than that threshold. This means: there is no innermost part of you that He does not inhabit with awareness.\n\nFor some, this produces khashya — an awe that edges toward trembling. For others, it produces uns — an intimate companionship that dissolves loneliness. The Quran uses both registers for describing the divine-human relationship, suggesting we need both.\n\nThere is a hadith qudsi where Allah says: 'I am as My servant thinks I am, and I am with him when he remembers Me.' The quality of the proximity you experience is shaped, in part, by what you believe about it.\n\nYour question — terrifying or comforting — may not need to be resolved. What if it is both, and the capacity to hold both is itself a form of spiritual maturity?",
    isPublic: true,
    likes: 9,
  },
  {
    userIndex: 1,
    verseKey: '2:153',
    prompt:
      'The verse pairs patience and prayer as the two tools for seeking help. In your experience, how does prayer change what you are able to be patient about — or does it? What happens spiritually when one is present and the other is absent?',
    userText:
      "I've noticed that when I pray consistently, I can endure things that feel impossible when I've missed prayers. Not because I intellectually decided to be patient — but because something shifts in me. The thing I was dreading becomes smaller. Or I become larger. I'm not sure which. This verse names exactly what I've experienced: patience and prayer are paired because they work together, not separately.",
    aiDeepening:
      "What you're describing has a name in Islamic psychology: the expansion of the sadr (chest/heart). The Prophet (peace be upon him) described prayer — particularly sujood — as the closest a servant can come to Allah. In that proximity, perspective shifts. Things that seemed enormous become rightly-sized.\n\nThe linguistic pairing in the verse is worth noting: isti'inu (seek help) takes both patience and prayer as its object simultaneously, not sequentially. They are not two separate tools but a paired practice. The scholars of fiqh al-nafs noted that patience without prayer can become grim endurance; prayer without patience can become emotional release without lasting change. Together, they produce something qualitatively different.\n\nThere is also a dimension that the mufassirun noted: the verse says Allah is ma' (with) the patient — using the same particle we discussed in Surah Al-Inshirah. The divine accompaniment is the reward of patience, not something that arrives afterward.\n\nYour phenomenological observation — 'either I become smaller or the thing becomes larger' — is actually a classic description of what the Sufi teachers called the fan of the nafs: the self receding so that something more real can occupy its place.\n\nWhat would it look like in practice to deliberately use prayer as preparation for a specific difficulty you're currently facing — rather than as a general practice?",
    isPublic: true,
    likes: 16,
  },
  {
    userIndex: 2,
    verseKey: '3:173',
    prompt:
      'Bad news that was meant to produce fear instead increased their faith. What do you think they understood about the situation — or about Allah — that allowed fear to become faith? Is there a fear in your life you might try converting this way?',
    userText:
      "What strikes me is the word 'only' — it only increased them in faith. As if fear was the expected output of that news, and faith was the unexpected, subversive response. They refused to give the situation the power it was demanding. And their response — hasbunallah — became a kind of formula for refusing to be defined by what threatens you.",
    aiDeepening:
      "Your reading of 'only' (fa-zaadahum imaanan) as a subversive refusal is exact. The verse is describing a psychological act of resistance — not denial of the threat, but a redirection of the energy that fear produces into something generative.\n\nThe scholars note that hasbunallah (حسبنا الله) was reportedly the statement of Ibrahim (peace be upon him) when thrown into the fire, and of the Prophet Muhammad (peace be upon him) on the night of the Treaty of Hudaybiyyah. In both cases, the external situation was objectively threatening. The formula is not a claim that the threat doesn't exist — it's a claim about which entity ultimately governs outcomes.\n\nIbn al-Qayyim analyzed this formula extensively, noting that hasbuna (sufficient for us) contains both a negation and an affirmation: it negates the self-sufficiency of every other cause while affirming the all-sufficiency of the One. It is, he wrote, 'the greatest dhikr for moments of fear.'\n\nThere is also a communal dimension: they said hasbunallah — plural. The shared testimony of sufficiency under threat is different from private reassurance. It creates a different kind of courage.\n\nIf you identified one specific fear currently consuming energy in your life, what would it mean to say hasbunallah wa ni'ma al-wakeel not as a comfort but as an act of refusal — as they did?",
    isPublic: true,
    likes: 12,
  },
  {
    userIndex: 0,
    verseKey: '25:63',
    prompt:
      'The very first quality listed for ibad al-Rahman is how they walk. What does it mean spiritually to move through the world "easily" (hawnan) — and how does your own way of moving through life, physically or metaphorically, reflect or contradict this?',
    userText:
      "I rush everywhere. I eat fast, walk fast, talk fast, think fast. I'd never connected this to my spiritual state until I read this verse. The servants of the Most Merciful are identified first by how they walk — not by what they believe, not by how they pray. How they move through the world. Hawnan: gently, without arrogance. My pace is not gentle. I wonder what my pace says about what I actually trust.",
    aiDeepening:
      "Your observation is perceptive in a way that points toward something the tradition calls waqar — a dignified, unhurried composure that reflects inner settledness. The Prophet (peace be upon him) is described in the Shama'il as walking with purpose but without haste, as if descending a gentle slope.\n\nHawnan (هوناً) carries layers: it means easy, gentle, humble, unhurried. The scholars note that it is the opposite of both arrogance (kibr) and anxiety (qalaq). To walk with haste driven by anxiety is to project outward the inner state of someone who doesn't trust that things are held.\n\nYour question — 'what does my pace say about what I actually trust?' — is precisely the right question. The Sufi teachers wrote extensively on the body as a mirror of the nafs. Ibn Ata'illah: 'Your outward conduct shows your inward state.' Rushing, in this frame, is not merely a habit but a theology of urgency — an implicit belief that things will not be managed unless you manage them.\n\nThis doesn't mean slowness is always piety. There is a hadith encouraging hastening toward five things, including prayer. The distinction is between hurrying from purpose versus hurrying from anxiety.\n\nFor the next week, what would you notice — about your inner state, about your relationships, about your quality of attention — if you deliberately walked more slowly everywhere you went?",
    isPublic: true,
    likes: 20,
  },
]

async function fetchVerseData(verseKey: string): Promise<{ verseText: string; translation: string }> {
  try {
    const verse = await qf.verses.findByKey(verseKey as VerseKey, {
      translations: [131], // Saheeh International
      fields: { textUthmani: true },
    })
    return {
      verseText: verse.textUthmani ?? '',
      translation: verse.translations?.[0]?.text ?? '',
    }
  } catch {
    const fallback = FALLBACK_VERSES.find((v) => v.key === verseKey)
    if (fallback) {
      console.log(`  ↩ using fallback data for ${verseKey}`)
      return { verseText: fallback.textUthmani, translation: fallback.translation }
    }
    console.warn(`  ⚠ no fallback for ${verseKey}, using empty strings`)
    return { verseText: '', translation: '' }
  }
}

async function main() {
  console.log('🌱 Seeding database...')

  // Clear existing demo data
  await prisma.reflection.deleteMany({ where: { user: { email: { endsWith: '@demo.tadabbur.app' } } } })
  await prisma.streak.deleteMany({ where: { user: { email: { endsWith: '@demo.tadabbur.app' } } } })
  await prisma.user.deleteMany({ where: { email: { endsWith: '@demo.tadabbur.app' } } })

  // Create users
  const users = await Promise.all(
    USERS.map((u) =>
      prisma.user.create({ data: { name: u.name, email: u.email, location: u.location } }),
    ),
  )
  console.log(`✅ Created ${users.length} users`)

  // Create streaks
  await Promise.all([
    prisma.streak.create({ data: { userId: users[0].id, currentStreak: 14, longestStreak: 28, lastActivity: new Date() } }),
    prisma.streak.create({ data: { userId: users[1].id, currentStreak: 7, longestStreak: 21, lastActivity: new Date() } }),
    prisma.streak.create({ data: { userId: users[2].id, currentStreak: 3, longestStreak: 10, lastActivity: new Date() } }),
  ])
  console.log('✅ Created streak data')

  // Fetch unique verse data from the API
  const uniqueKeys = [...new Set(REFLECTIONS.map((r) => r.verseKey))]
  console.log(`📡 Fetching ${uniqueKeys.length} verses from Quran Foundation API...`)
  const verseCache = new Map<string, { verseText: string; translation: string }>()
  for (const key of uniqueKeys) {
    verseCache.set(key, await fetchVerseData(key))
    console.log(`  ✓ ${key}`)
  }

  // Create reflections
  const now = new Date()
  for (let i = 0; i < REFLECTIONS.length; i++) {
    const r = REFLECTIONS[i]
    const { verseText, translation } = verseCache.get(r.verseKey)!
    const daysAgo = Math.floor(Math.random() * 30)
    const createdAt = new Date(now.getTime() - daysAgo * 86_400_000)
    await prisma.reflection.create({
      data: {
        userId: users[r.userIndex].id,
        verseKey: r.verseKey,
        verseText,
        translation,
        prompt: r.prompt,
        userText: r.userText,
        aiDeepening: r.aiDeepening,
        isPublic: r.isPublic,
        likes: r.likes,
        createdAt,
      },
    })
  }
  console.log(`✅ Created ${REFLECTIONS.length} reflections`)

  console.log('🌱 Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
