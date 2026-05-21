'use client'

import { useCallback, useEffect, useState } from 'react'

export type MushafFont = 'Amiri' | 'Scheherazade New' | 'Noto Naskh Arabic' | 'Lateef'

export interface MushafOption {
  id: MushafFont
  label: string
  description: string
  sample: string
}

export const MUSHAF_OPTIONS: MushafOption[] = [
  {
    id: 'Amiri',
    label: 'Amiri',
    description: 'Naskh · Madinah style',
    sample: 'بِسْمِ اللَّهِ',
  },
  {
    id: 'Scheherazade New',
    label: 'Scheherazade',
    description: 'Classical Naskh',
    sample: 'بِسْمِ اللَّهِ',
  },
  {
    id: 'Noto Naskh Arabic',
    label: 'Noto Naskh',
    description: 'Modern Naskh',
    sample: 'بِسْمِ اللَّهِ',
  },
  {
    id: 'Lateef',
    label: 'Lateef',
    description: 'Nastaliq-influenced',
    sample: 'بِسْمِ اللَّهِ',
  },
]

const STORAGE_KEY = 'tadabbur:mushaf-font'
const DEFAULT: MushafFont = 'Amiri'

export function useMushaf() {
  const [font, setFontState] = useState<MushafFont>(DEFAULT)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as MushafFont | null
    if (stored && MUSHAF_OPTIONS.some((o) => o.id === stored)) {
      setFontState(stored)
    }
  }, [])

  const setFont = useCallback((value: MushafFont) => {
    setFontState(value)
    localStorage.setItem(STORAGE_KEY, value)
  }, [])

  return { font, setFont }
}
