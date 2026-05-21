'use client'

import { useRef, useState } from 'react'

interface ShareCardProps {
  verseKey: string
  arabicText: string
  translation: string
  userReflection: string
  userName?: string
}

export default function ShareCard({
  verseKey,
  arabicText,
  translation,
  userReflection,
  userName,
}: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [isExporting, setIsExporting] = useState(false)

  async function getCanvas() {
    const { default: html2canvas } = await import('html2canvas')
    return html2canvas(cardRef.current!, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
    })
  }

  async function handleDownload() {
    if (!cardRef.current) return
    setIsExporting(true)
    try {
      const canvas = await getCanvas()
      const link = document.createElement('a')
      link.download = `tadabbur-${verseKey.replace(':', '-')}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } finally {
      setIsExporting(false)
    }
  }

  async function handleShare() {
    if (!cardRef.current) return
    setIsExporting(true)
    try {
      if (navigator.share) {
        const canvas = await getCanvas()
        canvas.toBlob(async (blob) => {
          if (!blob) { handleDownload(); return }
          try {
            await navigator.share({
              title: `My reflection on ${verseKey} — Tadabbur`,
              text: userReflection.slice(0, 140) + (userReflection.length > 140 ? '…' : ''),
              files: [new File([blob], 'tadabbur.png', { type: 'image/png' })],
            })
          } catch {
            handleDownload()
          }
        })
      } else {
        handleDownload()
      }
    } finally {
      setIsExporting(false)
    }
  }

  const excerpt = userReflection.slice(0, 200)
  const hasMore = userReflection.length > 200

  return (
    <div className="mt-6">
      {/* Card — captured by html2canvas */}
      <div
        ref={cardRef}
        className="w-full max-w-sm mx-auto bg-white rounded-2xl p-7 border border-teal-100 shadow-md"
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        <div className="flex justify-between items-center mb-5">
          <span className="text-teal-700 font-bold text-sm tracking-wide">Tadabbur</span>
          <span className="text-gray-400 text-xs">{verseKey}</span>
        </div>

        <p
          dir="rtl"
          lang="ar"
          className="text-right mb-3 text-gray-900 leading-loose"
          style={{ fontFamily: 'Amiri, serif', fontSize: '1.4rem', lineHeight: '2.2' }}
        >
          {arabicText}
        </p>

        <p className="text-xs text-gray-500 italic mb-5 text-center leading-relaxed">
          &ldquo;{translation}&rdquo;
        </p>

        <div className="h-px bg-teal-100 mb-5" />

        <p className="text-gray-800 text-sm leading-relaxed">
          {excerpt}
          {hasMore && '…'}
        </p>

        {userName && (
          <p className="text-teal-600 text-xs mt-4 font-medium">— {userName}</p>
        )}

        <div className="mt-5 pt-4 border-t border-gray-50">
          <p className="text-gray-300 text-xs text-center">tadabbur.app · reflect deeply</p>
        </div>
      </div>

      {/* Action buttons — NOT captured */}
      <div className="flex gap-3 justify-center mt-4">
        <button
          onClick={handleShare}
          disabled={isExporting}
          className="flex items-center gap-2 bg-teal-600 text-white rounded-xl px-5 py-2.5 text-sm font-semibold hover:bg-teal-700 disabled:opacity-50 transition-colors"
        >
          {isExporting ? 'Preparing…' : 'Share reflection'}
        </button>
        <button
          onClick={handleDownload}
          disabled={isExporting}
          className="flex items-center gap-2 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-xl px-5 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
        >
          Download
        </button>
      </div>
    </div>
  )
}
