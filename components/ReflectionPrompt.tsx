'use client'

interface ReflectionPromptProps {
  prompt: string
  onNewPrompt?: () => void
  isLoadingNewPrompt?: boolean
}

export default function ReflectionPrompt({
  prompt,
  onNewPrompt,
  isLoadingNewPrompt = false,
}: ReflectionPromptProps) {
  return (
    <div className="bg-teal-50 dark:bg-teal-900/30 rounded-2xl border border-teal-100 dark:border-teal-800 p-5">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-teal-600 dark:text-teal-400 text-lg" aria-hidden>
          ✦
        </span>
        <span className="text-sm font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wide">
          Today&rsquo;s reflection prompt
        </span>
      </div>

      <p className="text-gray-800 dark:text-gray-100 leading-relaxed text-lg font-medium">{prompt}</p>

      {onNewPrompt && (
        <button
          onClick={onNewPrompt}
          disabled={isLoadingNewPrompt}
          className="mt-4 text-sm text-teal-600 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 underline underline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoadingNewPrompt ? 'Generating…' : 'Try a different prompt'}
        </button>
      )}
    </div>
  )
}
