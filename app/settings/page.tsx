'use client'

import Navigation from '@/components/Navigation'
import { useTajweed } from '@/hooks/useTajweed'
import { useMushaf, MUSHAF_OPTIONS } from '@/hooks/useMushaf'
import { useTheme } from '@/components/ThemeProvider'

export default function SettingsPage() {
  const { enabled: tajweedEnabled, toggle: setTajweed } = useTajweed()
  const { font: mushafFont, setFont: setMushafFont } = useMushaf()
  const { theme, setTheme } = useTheme()

  return (
    <>
      <Navigation />
      <main className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">Settings</h1>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm divide-y divide-gray-50 dark:divide-gray-700">
          {/* Appearance section */}
          <div className="px-5 py-4">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-3">
              Appearance
            </p>
            <div className="flex gap-2">
              {(['light', 'system', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-all capitalize ${
                    theme === t
                      ? 'border-teal-400 dark:border-teal-600 ring-1 ring-teal-300 dark:ring-teal-700 bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-400'
                      : 'border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-teal-200 dark:hover:border-teal-700 bg-white dark:bg-gray-700'
                  }`}
                >
                  {t === 'system' ? 'Auto' : t}
                </button>
              ))}
            </div>
          </div>

          {/* Quran display section */}
          <div className="px-5 py-4">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-3">
              Quran display
            </p>

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Tajweed colours</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 max-w-xs leading-relaxed">
                  Highlight tajweed rules in the Arabic text using colour-coded
                  marks (madd, ghunna, qalqala and more).
                </p>
              </div>

              {/* Toggle */}
              <button
                role="switch"
                aria-checked={tajweedEnabled}
                onClick={() => setTajweed(!tajweedEnabled)}
                className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  tajweedEnabled ? 'bg-teal-500' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    tajweedEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Colour legend — only shown when enabled */}
            {tajweedEnabled && (
              <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2">
                {TAJWEED_LEGEND.map(({ label, color }) => (
                  <div key={label} className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mushaf font section */}
          <div className="px-5 py-4">
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-3">
              Mushaf font
            </p>
            <div className="grid grid-cols-2 gap-2">
              {MUSHAF_OPTIONS.map((option) => {
                const active = mushafFont === option.id
                return (
                  <button
                    key={option.id}
                    onClick={() => setMushafFont(option.id)}
                    className={`text-left rounded-xl border px-4 py-3 transition-all ${
                      active
                        ? 'border-teal-400 dark:border-teal-600 ring-1 ring-teal-300 dark:ring-teal-700 bg-teal-50 dark:bg-teal-900/40'
                        : 'border-gray-100 dark:border-gray-700 hover:border-teal-200 dark:hover:border-teal-700 bg-white dark:bg-gray-700'
                    }`}
                  >
                    <p
                      dir="rtl"
                      lang="ar"
                      className="text-right text-gray-800 dark:text-gray-100 mb-1"
                      style={{ fontFamily: `${option.id}, serif`, fontSize: '1.2rem', lineHeight: '1.8' }}
                    >
                      {option.sample}
                    </p>
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">{option.label}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{option.description}</p>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

const TAJWEED_LEGEND = [
  { label: 'Madd (normal)', color: '#537FFF' },
  { label: 'Madd (permissible)', color: '#4BC8CF' },
  { label: 'Madd (necessary)', color: '#000EBC' },
  { label: 'Ghunna', color: '#FF7E1E' },
  { label: 'Qalqala', color: '#DD5500' },
  { label: 'Ikhfa / Idgham', color: '#9400A8' },
  { label: 'Hamzat al-wasl', color: '#AAAAAA' },
  { label: 'Lam shamsiyya', color: '#AAAAAA' },
]
