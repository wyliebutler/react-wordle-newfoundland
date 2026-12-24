import { BookOpenIcon } from '@heroicons/react/outline'

import { getWordDefinition } from '../../constants/definitions'

type Props = {
  word: string
  compact?: boolean
  onOpenDictionary?: (word: string) => void
}

export const WordDefinitionCard = ({
  word,
  compact = false,
  onOpenDictionary,
}: Props) => {
  const entry = getWordDefinition(word)
  if (!entry) {
    return null
  }

  const dictHref = `/dictionary?q=${encodeURIComponent(word.toLowerCase())}`

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      onOpenDictionary &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey &&
      e.button === 0
    ) {
      e.preventDefault()
      onOpenDictionary(word.toLowerCase())
    }
  }

  if (compact) {
    return (
      <div className="dark:to-sky-950/90 mx-auto mb-3 w-full max-w-md rounded-xl border border-amber-300/80 bg-gradient-to-r from-amber-50/95 via-white/95 to-sky-50/95 px-3.5 py-2.5 shadow-md backdrop-blur-sm dark:border-amber-400/40 dark:from-slate-800/95 dark:via-slate-800/95">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            <BookOpenIcon className="mr-1.5 h-4 w-4 shrink-0 text-rose-600 dark:text-amber-400" />
            {entry.isRegional ? 'Newfoundland Wordbook' : 'Word Meaning'}
          </span>
          <span className="rounded bg-[#133c6e] px-2 py-0.5 text-xs font-extrabold tracking-widest text-amber-300">
            {word.toUpperCase()}
          </span>
        </div>
        <p className="mt-1 text-left text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm">
          {entry.definition}
        </p>
        <div className="mt-1.5 text-right">
          <a
            href={dictHref}
            onClick={handleLinkClick}
            className="text-xs font-bold text-[#7f1d1d] hover:underline dark:text-amber-300"
          >
            Browse full NL Wordbook &amp; Folk Archive &rarr;
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="dark:to-sky-950/80 mt-4 overflow-hidden rounded-xl border border-amber-300/90 bg-gradient-to-br from-amber-50 via-white to-sky-50 text-left shadow-sm dark:border-amber-400/40 dark:from-slate-800 dark:via-slate-800/95">
      <div className="flex items-center justify-between bg-gradient-to-r from-[#0b2545] via-[#133c6e] to-[#5c161e] px-3.5 py-2 text-white">
        <span className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-amber-200">
          <BookOpenIcon className="mr-1.5 h-4 w-4 text-amber-300" />
          {entry.isRegional ? 'Newfoundland Wordbook' : 'Word Meaning'}
        </span>
        <span className="rounded bg-amber-400/20 px-2 py-0.5 text-sm font-extrabold tracking-widest text-amber-300 ring-1 ring-amber-300/40">
          {word.toUpperCase()}
        </span>
      </div>
      <div className="px-3.5 py-3">
        <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
          {entry.definition}
        </p>
        <div className="mt-2 border-t border-amber-200/70 pt-2 text-right dark:border-slate-700">
          <a
            href={dictHref}
            onClick={handleLinkClick}
            className="inline-flex items-center text-xs font-bold text-[#7f1d1d] hover:underline dark:text-amber-300"
          >
            Explore 970+ words in the NL Folk Archive &rarr;
          </a>
        </div>
      </div>
    </div>
  )
}
