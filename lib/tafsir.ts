const ARABIC_RE = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]+/g

/**
 * Convert raw tafsir HTML into paragraph-separated HTML safe for rendering.
 *
 * Arabic inline quotations (e.g. كَذَّبَتْ) are preserved and wrapped in a
 * styled <span> with RTL direction so they sit naturally within the English prose.
 * All other original HTML is stripped first, then the text is escaped before
 * our span markup is added — so dangerouslySetInnerHTML is safe to use on the output.
 */
export function formatTafsirForDisplay(html: string): string {
  // 1. Convert block-level tags to paragraph separators, strip the rest
  const plain = html
    .replace(/<\/?(p|div|h[1-6])[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  // 2. Escape remaining HTML special characters before adding our own markup
  const escaped = plain
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  // 3. Wrap Arabic sequences in a readable inline span
  return escaped.replace(
    ARABIC_RE,
    (match) =>
      `<span dir="rtl" lang="ar" style="font-family:'Amiri','Scheherazade New',serif;font-size:1.05em;line-height:1.8;vertical-align:middle;">${match}</span>`,
  )
}

/**
 * Extract a short plain-text excerpt for use as Claude context.
 * Keeps Arabic characters since Claude handles them; just strips HTML.
 */
export function extractTafsirExcerpt(html: string, maxChars = 400): string {
  const plain = html
    .replace(/<\/?(p|div|br)[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return plain.slice(0, maxChars)
}
