'use client'

import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'tadabbur:tajweed'

export function useTajweed() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    setEnabled(localStorage.getItem(STORAGE_KEY) === 'true')
  }, [])

  const toggle = useCallback((value: boolean) => {
    setEnabled(value)
    localStorage.setItem(STORAGE_KEY, String(value))
  }, [])

  return { enabled, toggle }
}
