import Anthropic from '@anthropic-ai/sdk'
import {
  REFLECTION_SYSTEM_PROMPT,
  DEEPENING_SYSTEM_PROMPT,
  CHALLENGE_DAY_PROMPT,
  SCHOLAR_MODE_PROMPT,
} from './prompts'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

/** Generate a Socratic reflection prompt for a verse */
export async function generateReflectionPrompt(
  verseText: string,
  translation: string,
  tafsirExcerpt: string,
): Promise<string> {
  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 200,
    system: REFLECTION_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Verse: ${verseText}\nTranslation: ${translation}\nTafsir context: ${tafsirExcerpt}`,
      },
    ],
  })
  return (response.content[0] as { type: 'text'; text: string }).text.trim()
}

/** Stream the deepening response for a user's reflection */
export function streamDeepeningReflection(
  verseText: string,
  translation: string,
  tafsirExcerpt: string,
  prompt: string,
  userReflection: string,
) {
  return client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 700,
    system: DEEPENING_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Verse: ${verseText}
Translation: ${translation}
Tafsir: ${tafsirExcerpt}
Reflection prompt shown to user: ${prompt}
User's reflection: ${userReflection}`,
      },
    ],
  })
}

/** Parse follow-up questions from the Claude response */
export function parseFollowUps(fullText: string): { deepening: string; followUpQuestions: string[] } {
  const [deepeningRaw, followUpsRaw] = fullText.split('FOLLOW_UPS:')
  const deepening = deepeningRaw.trim()
  const followUpQuestions = (followUpsRaw || '')
    .split('\n')
    .filter((l) => l.trim().startsWith('-'))
    .map((l) => l.replace(/^-\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 3)
  return { deepening, followUpQuestions }
}

/** Generate the day-specific prompt for the weekly challenge */
export async function generateChallengePrompt(
  dayNumber: number,
  verseText: string,
  translation: string,
  tafsirExcerpt: string,
): Promise<string> {
  const system = CHALLENGE_DAY_PROMPT.replace(/\{dayNumber\}/g, String(dayNumber))
  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 250,
    system,
    messages: [
      {
        role: 'user',
        content: `Verse: ${verseText}\nTranslation: ${translation}\nTafsir: ${tafsirExcerpt}`,
      },
    ],
  })
  return (response.content[0] as { type: 'text'; text: string }).text.trim()
}

/** Scholar mode — respond to follow-up questions in the scholarly tradition */
export async function generateScholarResponse(
  verseKey: string,
  verseText: string,
  translation: string,
  question: string,
): Promise<string> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 600,
    system: SCHOLAR_MODE_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Verse ${verseKey}: ${verseText}\nTranslation: ${translation}\nQuestion: ${question}`,
      },
    ],
  })
  return (response.content[0] as { type: 'text'; text: string }).text.trim()
}
