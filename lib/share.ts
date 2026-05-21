export interface ShareCardData {
  verseKey: string
  arabicText: string
  translation: string
  userReflection: string
  userName?: string
}

export function buildShareText(data: ShareCardData): string {
  const excerpt = data.userReflection.slice(0, 140)
  const ellipsis = data.userReflection.length > 140 ? '…' : ''
  return `My reflection on Quran ${data.verseKey}:\n\n"${excerpt}${ellipsis}"\n\ntadabbur.app`
}
