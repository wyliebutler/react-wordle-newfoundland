import { BookOpenIcon } from '@heroicons/react/outline'

import { getWordDefinition } from '../../constants/definitions'

type Props = {
  word: string
  compact?: boolean
}

export const WordDefinitionCard = ({ word, compact = false }: Props) => {
  const entry = getWordDefinition(word)
  if (!entry) {
    return null
  }

  if (compact) {
    return (
      <div className="dark:to-sky-950/90 mx-auto mb-3 w-full max-w-md rounded-xl border border-amber-300/80 bg-gradient-to-r from-amber-50/95 via-white/95 to-sky-50/95 px-3.5 py-2.5 shadow-md backdrop-blur-sm dark:border-amber-400/40 dark:from-slate-800/95 dark:via-slate-800/95">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            <BookOpenIcon className="mr-1.5 h-4 w-4 shrink-0 text-rose-600 dark:text-amber-400" />
            {entry.isRegional
              ? 'Dictionary of Newfoundland English'
              : 'Newfoundland Wordbook'}
          </span>
          <span className="rounded bg-[#133c6e] px-2 py-0.5 text-xs font-extrabold tracking-widest text-amber-300">
            {word.toUpperCase()}
          </span>
        </div>
        <p className="mt-1 text-left text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm">
          {entry.definition}
        </p>
      </div>
    )
  }

  return (
    <div className="dark:to-sky-950/80 mt-4 overflow-hidden rounded-xl border border-amber-300/90 bg-gradient-to-br from-amber-50 via-white to-sky-50 text-left shadow-sm dark:border-amber-400/40 dark:from-slate-800 dark:via-slate-800/95">
      <div className="flex items-center justify-between bg-gradient-to-r from-[#0b2545] via-[#133c6e] to-[#1b4d89] px-3.5 py-2 text-white">
        <span className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-amber-200">
          <BookOpenIcon className="mr-1.5 h-4 w-4 text-amber-300" />
          {entry.isRegional
            ? 'Dictionary of Newfoundland English'
            : 'Word Meaning'}
        </span>
        <span className="rounded bg-amber-400/20 px-2 py-0.5 text-sm font-extrabold tracking-widest text-amber-300 ring-1 ring-amber-300/40">
          {word.toUpperCase()}
        </span>
      </div>
      <div className="px-3.5 py-3">
        <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
          {entry.definition}
        </p>
      </div>
    </div>
  )
}
