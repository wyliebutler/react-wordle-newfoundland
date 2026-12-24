import {
  ArrowLeftIcon,
  BookOpenIcon,
  LinkIcon,
  LockClosedIcon,
  SearchIcon,
  SparklesIcon,
  XIcon,
} from '@heroicons/react/outline'
import { useEffect, useMemo, useState } from 'react'

export type ArchiveEntry = {
  id: string
  headword: string
  category: 'fishery' | 'weather' | 'home' | 'folk'
  definition: string
  devineNote: string | null
  isWordleWord: boolean
  isRegional: boolean
  sources: string[]
}

export type ArchiveData = {
  meta: {
    title: string
    subtitle: string
    attribution: string
    totalEntries: number
    wordleCount: number
    folkloreCount: number
  }
  entries: ArchiveEntry[]
  proverbs: { saying: string; meaning: string }[]
  weatherLore: { sign: string; meaning: string }[]
  customs: { title: string; era: string; story: string }[]
}

export type DictionaryTab = 'words' | 'proverbs' | 'weather' | 'customs'

type Props = {
  initialQuery?: string
  initialTab?: DictionaryTab
  todaySolution: string
  isPuzzleComplete: boolean
  onBackToGame: () => void
  onCopyShareLink: (url: string) => void
}

const CATEGORY_META: Record<
  ArchiveEntry['category'],
  { label: string; badgeClass: string }
> = {
  fishery: {
    label: 'Fishery, Boats & Sea',
    badgeClass:
      'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-900/50 dark:text-sky-200 dark:border-sky-700',
  },
  weather: {
    label: 'Weather, Ice & Land',
    badgeClass:
      'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-900/50 dark:text-teal-200 dark:border-teal-700',
  },
  home: {
    label: 'Kitchen, Mug-Up & Home',
    badgeClass:
      'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/50 dark:text-amber-200 dark:border-amber-700',
  },
  folk: {
    label: 'Folk Speech & Yarns',
    badgeClass:
      'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-900/50 dark:text-rose-200 dark:border-rose-700',
  },
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export const NlDictionaryView = ({
  initialQuery = '',
  initialTab = 'words',
  todaySolution,
  isPuzzleComplete,
  onBackToGame,
  onCopyShareLink,
}: Props) => {
  const [data, setData] = useState<ArchiveData | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [activeTab, setActiveTab] = useState<DictionaryTab>(initialTab)
  const [query, setQuery] = useState(initialQuery)
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [spotlightEntry, setSpotlightEntry] = useState<ArchiveEntry | null>(
    null
  )
  const [revealTodaySpoiler, setRevealTodaySpoiler] = useState(false)

  useEffect(() => {
    setQuery(initialQuery)
    if (initialQuery) {
      setSelectedLetter('ALL')
      setSelectedCategory('all')
    }
  }, [initialQuery])

  useEffect(() => {
    setActiveTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    let cancelled = false
    const loadArchive = async () => {
      try {
        let resp = await fetch('./nl-dictionary.json')
        if (!resp.ok) {
          resp = await fetch('/nl-dictionary.json')
        }
        if (!resp.ok) {
          throw new Error('Failed to load archive')
        }
        const json = (await resp.json()) as ArchiveData
        if (!cancelled) {
          setData(json)
        }
      } catch {
        if (!cancelled) {
          setLoadError(true)
        }
      }
    }
    loadArchive()
    return () => {
      cancelled = true
    }
  }, [])

  // Keep browser URL in sync so users can bookmark or share any search/tab
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams()
    if (activeTab !== 'words') {
      params.set('tab', activeTab)
    }
    if (query.trim()) {
      params.set('q', query.trim())
    }
    const qs = params.toString()
    const nextUrl = `/dictionary${qs ? `?${qs}` : ''}`
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState(null, '', nextUrl)
    }
  }, [activeTab, query])

  const filteredEntries = useMemo(() => {
    if (!data) return []
    const q = query.trim().toLowerCase()
    return data.entries.filter((entry) => {
      if (selectedCategory === 'wordle' && !entry.isWordleWord) return false
      if (
        selectedCategory === 'devine' &&
        !entry.sources.includes('Devine (1937)')
      )
        return false
      if (
        ['fishery', 'weather', 'home', 'folk'].includes(selectedCategory) &&
        entry.category !== selectedCategory
      ) {
        return false
      }
      if (
        selectedLetter !== 'ALL' &&
        entry.headword.charAt(0).toUpperCase() !== selectedLetter
      ) {
        return false
      }
      if (!q) return true
      const isActiveSpoiler =
        !isPuzzleComplete &&
        !revealTodaySpoiler &&
        entry.id === todaySolution.toLowerCase()
      if (isActiveSpoiler) {
        return entry.headword.toLowerCase().includes(q)
      }
      return (
        entry.headword.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q) ||
        (entry.devineNote && entry.devineNote.toLowerCase().includes(q))
      )
    })
  }, [
    data,
    query,
    selectedCategory,
    selectedLetter,
    isPuzzleComplete,
    revealTodaySpoiler,
    todaySolution,
  ])

  const handleRandomWord = () => {
    if (!data || data.entries.length === 0) return
    const pool = data.entries.filter(
      (e) =>
        e.isRegional &&
        (isPuzzleComplete || e.id !== todaySolution.toLowerCase())
    )
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setActiveTab('words')
    setSpotlightEntry(pick)
  }

  const handleShareCurrentView = () => {
    if (typeof window === 'undefined') return
    onCopyShareLink(window.location.href)
  }

  return (
    <div className="relative z-10 flex min-h-screen flex-col bg-[#f7f1e3]/90 text-slate-900 dark:bg-[#07182b]/95 dark:text-slate-100">
      {/* Traditional Maritime Almanac Masthead */}
      <header className="border-b-2 border-amber-700/40 bg-gradient-to-r from-[#0b2545] via-[#133c6e] to-[#5c161e] text-white shadow-lg">
        <div className="mx-auto max-w-5xl px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <a
              href="/"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                  e.preventDefault()
                  onBackToGame()
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/50 bg-white/10 px-3 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400/25 hover:text-white sm:text-sm"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Back to NL Wordle</span>
            </a>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRandomWord}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/60 bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400/30 hover:text-white sm:text-sm"
              >
                <SparklesIcon className="h-4 w-4 text-amber-300" />
                <span>Random NL Word</span>
              </button>
              <button
                type="button"
                onClick={handleShareCurrentView}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300/40 bg-white/10 px-3 py-1.5 text-xs font-bold text-sky-100 transition hover:bg-white/20 hover:text-white sm:text-sm"
              >
                <LinkIcon className="h-4 w-4 text-sky-200" />
                <span className="hidden sm:inline">Copy Link</span>
              </button>
            </div>
          </div>

          <div className="mt-3 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-300/95">
              Est. St. John&apos;s, 1937 &bull; Public-Domain Heritage Edition
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold tracking-wide text-amber-50 sm:text-3xl">
              The Newfoundland &amp; Labrador Wordbook
            </h1>
            <p className="mx-auto mt-1 max-w-2xl text-xs text-sky-100/90 sm:text-sm">
              Old Outport Words, Sea-Phrases, Proverbs &amp; Weather Lore —
              compiled from P.&nbsp;K.&nbsp;Devine&apos;s 1937{' '}
              <em className="font-serif text-amber-200">
                Folk Lore of Newfoundland
              </em>{' '}
              &amp; the NL Wordle Lexicon
            </p>
          </div>
        </div>
        {/* Provincial Heritage Ribbon */}
        <div className="flex h-1.5 w-full">
          <div className="w-1/4 bg-[#1d4ed8]" />
          <div className="w-1/4 bg-[#0d9488]" />
          <div className="w-1/4 bg-[#f59e0b]" />
          <div className="w-1/4 bg-[#991b1b]" />
        </div>
      </header>

      {/* Chapter Navigation Tabs */}
      <div className="sticky top-0 z-20 border-b border-amber-900/20 bg-[#efe6d2]/95 shadow-sm backdrop-blur dark:border-sky-800/50 dark:bg-[#0b2138]/95">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-1.5 px-3 py-2.5 sm:gap-2.5 sm:px-6">
          {[
            {
              id: 'words' as DictionaryTab,
              label: `A–Z Wordbook${data ? ` (${data.entries.length})` : ''}`,
            },
            {
              id: 'proverbs' as DictionaryTab,
              label: `Proverbs & Sayings${
                data ? ` (${data.proverbs.length})` : ''
              }`,
            },
            {
              id: 'weather' as DictionaryTab,
              label: `Weather & Sea Lore${
                data ? ` (${data.weatherLore.length})` : ''
              }`,
            },
            {
              id: 'customs' as DictionaryTab,
              label: `Outport Yarns & Customs${
                data ? ` (${data.customs.length})` : ''
              }`,
            },
          ].map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 font-serif text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-[#7f1d1d] text-amber-100 shadow dark:bg-amber-500 dark:text-slate-900'
                    : 'bg-white/70 text-slate-800 hover:bg-amber-100/80 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-5xl grow px-3 py-5 sm:px-6">
        {loadError && (
          <div className="dark:bg-rose-950/50 rounded-xl border border-rose-300 bg-rose-50 p-6 text-center text-rose-900 dark:border-rose-800 dark:text-rose-200">
            Could not load the Newfoundland dictionary archive. Please refresh
            and try again.
          </div>
        )}

        {!data && !loadError && (
          <div className="py-16 text-center font-serif text-lg text-slate-600 dark:text-slate-300">
            Opening the Newfoundland &amp; Labrador Wordbook&hellip;
          </div>
        )}

        {data && activeTab === 'words' && (
          <div>
            {/* Random Word Spotlight Banner */}
            {spotlightEntry && (
              <div className="mb-5 overflow-hidden rounded-xl border-2 border-amber-500/80 bg-gradient-to-r from-amber-50 via-[#fffcf5] to-amber-50 shadow-md dark:border-amber-400/60 dark:from-[#122b46] dark:via-[#0f243c] dark:to-[#16324f]">
                <div className="flex items-center justify-between bg-[#7f1d1d] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-200 dark:bg-amber-500/20 dark:text-amber-300">
                  <span>Featured Outport Word</span>
                  <button
                    type="button"
                    aria-label="Close featured word"
                    onClick={() => setSpotlightEntry(null)}
                    className="rounded p-0.5 hover:bg-white/20"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-4">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h3 className="font-serif text-2xl font-bold text-[#7f1d1d] dark:text-amber-300">
                      {spotlightEntry.headword}
                    </h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        CATEGORY_META[spotlightEntry.category].badgeClass
                      }`}
                    >
                      {CATEGORY_META[spotlightEntry.category].label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-100 sm:text-base">
                    {spotlightEntry.definition}
                  </p>
                  {spotlightEntry.devineNote && (
                    <p className="mt-2 border-l-2 border-amber-600/60 pl-3 font-serif text-xs italic text-slate-600 dark:text-amber-200/80 sm:text-sm">
                      P.&nbsp;K.&nbsp;Devine (1937): &ldquo;
                      {spotlightEntry.devineNote}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Search & Category Controls */}
            <div className="rounded-xl border border-amber-900/20 bg-[#fdf9f0] p-3.5 shadow-sm dark:border-sky-800/50 dark:bg-[#0d2238]">
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-amber-800/70 dark:text-amber-300/80" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search 978 words, phrases & meanings (try: brewis, stage, ice, seal, jannies, toutan)..."
                  className="w-full rounded-lg border border-amber-900/30 bg-white py-2.5 pl-11 pr-9 text-sm text-slate-900 placeholder-slate-400 shadow-inner focus:border-[#7f1d1d] focus:outline-none focus:ring-1 focus:ring-[#7f1d1d] dark:border-sky-700 dark:bg-[#081728] dark:text-white dark:placeholder-slate-400 dark:focus:border-amber-400 dark:focus:ring-amber-400"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Theme Filter Pills */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All Entries' },
                  { id: 'fishery', label: 'Fishery, Boats & Sea' },
                  { id: 'weather', label: 'Weather, Ice & Land' },
                  { id: 'home', label: 'Kitchen, Mug-Up & Home' },
                  { id: 'folk', label: 'Folk Speech & People' },
                  { id: 'devine', label: 'Devine 1937 Originals' },
                  { id: 'wordle', label: '5-Letter Wordle Pool' },
                ].map((cat) => {
                  const active = selectedCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-[#0b2545] bg-[#0b2545] text-amber-200 dark:border-amber-400 dark:bg-amber-400/20 dark:text-amber-200'
                          : 'border-amber-900/20 bg-amber-50/70 text-slate-700 hover:bg-amber-100 dark:border-sky-800 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {cat.label}
                    </button>
                  )
                })}
              </div>

              {/* A–Z Brass Index Bar */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1 border-t border-amber-900/20 pt-2.5 dark:border-sky-800/50">
                <button
                  type="button"
                  onClick={() => setSelectedLetter('ALL')}
                  className={`rounded px-2 py-0.5 font-serif text-xs font-bold transition ${
                    selectedLetter === 'ALL'
                      ? 'bg-[#7f1d1d] text-amber-100 dark:bg-amber-400 dark:text-slate-900'
                      : 'text-slate-700 hover:bg-amber-200/60 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  All
                </button>
                {ALPHABET.map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => setSelectedLetter(letter)}
                    className={`h-6 w-6 rounded font-serif text-xs font-bold transition ${
                      selectedLetter === letter
                        ? 'bg-[#7f1d1d] text-amber-100 dark:bg-amber-400 dark:text-slate-900'
                        : 'text-slate-700 hover:bg-amber-200/60 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between px-1 text-xs text-slate-600 dark:text-slate-400">
              <span>
                Showing <strong>{filteredEntries.length}</strong>{' '}
                {filteredEntries.length === 1 ? 'entry' : 'entries'}
              </span>
              {!isPuzzleComplete && (
                <span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300">
                  <LockClosedIcon className="h-3.5 w-3.5" />
                  Today&apos;s active Wordle answer is spoiler-protected
                </span>
              )}
            </div>

            {/* Word Cards Grid */}
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredEntries.map((entry) => {
                const isTodaySpoiler =
                  !isPuzzleComplete &&
                  !revealTodaySpoiler &&
                  entry.id === todaySolution.toLowerCase()

                return (
                  <article
                    key={entry.id}
                    className="flex flex-col justify-between rounded-xl border border-amber-900/20 bg-[#fdf9f0] p-4 shadow-sm transition hover:border-amber-700/50 hover:shadow dark:border-sky-800/60 dark:bg-[#0d2238] dark:hover:border-amber-400/50"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h2 className="font-serif text-lg font-bold text-[#7f1d1d] dark:text-amber-300">
                          {entry.headword}
                        </h2>
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                              CATEGORY_META[entry.category].badgeClass
                            }`}
                          >
                            {CATEGORY_META[entry.category].label}
                          </span>
                          {entry.isWordleWord && (
                            <span className="rounded bg-emerald-700/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                              Wordle
                            </span>
                          )}
                        </div>
                      </div>

                      {isTodaySpoiler ? (
                        <div className="text-amber-950 dark:bg-amber-950/40 mt-2 rounded-lg border border-amber-400/60 bg-amber-100/70 p-2.5 text-xs dark:border-amber-400/40 dark:text-amber-200">
                          <p className="font-semibold">
                            Today&apos;s active NL Wordle answer — definition
                            hidden so we don&apos;t spoil your game!
                          </p>
                          <button
                            type="button"
                            onClick={() => setRevealTodaySpoiler(true)}
                            className="mt-1 font-bold underline hover:text-[#7f1d1d] dark:hover:text-white"
                          >
                            Reveal definition anyway
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                            {entry.definition}
                          </p>
                          {entry.devineNote && (
                            <p className="mt-2 border-l-2 border-amber-700/40 pl-2.5 font-serif text-xs italic leading-relaxed text-slate-600 dark:border-amber-400/50 dark:text-amber-200/90">
                              Devine (1937): &ldquo;{entry.devineNote}&rdquo;
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-amber-900/10 pt-2 text-[11px] text-slate-500 dark:border-sky-800/40 dark:text-slate-400">
                      <span>{entry.sources.join(' • ')}</span>
                      <BookOpenIcon className="h-3.5 w-3.5 opacity-60" />
                    </div>
                  </article>
                )
              })}
            </div>

            {filteredEntries.length === 0 && (
              <div className="mt-6 rounded-xl border border-amber-900/20 bg-[#fdf9f0] p-8 text-center dark:border-sky-800/50 dark:bg-[#0d2238]">
                <p className="font-serif text-lg font-bold text-slate-800 dark:text-amber-200">
                  Narn found for &ldquo;{query}&rdquo;
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Try clearing the letter or category filter, or search another
                  Newfoundland term!
                </p>
              </div>
            )}
          </div>
        )}

        {data && activeTab === 'proverbs' && (
          <div className="space-y-3">
            <div className="mb-4 rounded-xl border border-amber-900/20 bg-[#fdf9f0] p-4 text-center dark:border-sky-800/50 dark:bg-[#0d2238]">
              <h2 className="font-serif text-xl font-bold text-[#7f1d1d] dark:text-amber-300">
                Traditional Outport Proverbs &amp; Conversational Grace Notes
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                Recorded by P.&nbsp;K.&nbsp;Devine in 1937 from fishing stages,
                forecastle bunks, and outport kitchens across Newfoundland.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {data.proverbs.map((item, idx) => (
                <article
                  key={idx}
                  className="rounded-xl border border-amber-900/20 bg-[#fdf9f0] p-4 shadow-sm dark:border-sky-800/60 dark:bg-[#0d2238]"
                >
                  <p className="font-serif text-base font-bold text-[#7f1d1d] dark:text-amber-300">
                    &ldquo;{item.saying}&rdquo;
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {item.meaning}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {data && activeTab === 'weather' && (
          <div className="space-y-3">
            <div className="mb-4 rounded-xl border border-amber-900/20 bg-[#fdf9f0] p-4 text-center dark:border-sky-800/50 dark:bg-[#0d2238]">
              <h2 className="font-serif text-xl font-bold text-[#0b2545] dark:text-amber-300">
                Outport Skippers&apos; Weather &amp; Fishery Signs
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                Before marine radio forecasts, Newfoundland and Labrador crews
                read wind, sea-birds, capelin, and sunhounds by these rhymes.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {data.weatherLore.map((item, idx) => (
                <article
                  key={idx}
                  className="rounded-xl border border-teal-800/25 bg-[#fdf9f0] p-4 shadow-sm dark:border-teal-700/50 dark:bg-[#0d2238]"
                >
                  <p className="font-serif text-base font-bold text-[#0b2545] dark:text-teal-300">
                    &ldquo;{item.sign}&rdquo;
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {item.meaning}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {data && activeTab === 'customs' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-900/20 bg-[#fdf9f0] p-4 text-center dark:border-sky-800/50 dark:bg-[#0d2238]">
              <h2 className="font-serif text-xl font-bold text-[#7f1d1d] dark:text-amber-300">
                Old Newfoundland Customs, Sea-Yarns &amp; Folk Beliefs
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                Stories and traditions preserved in
                P.&nbsp;K.&nbsp;Devine&apos;s 1937 St.&nbsp;John&apos;s edition.
              </p>
            </div>
            {data.customs.map((item, idx) => (
              <article
                key={idx}
                className="rounded-xl border border-amber-900/25 bg-[#fdf9f0] p-5 shadow-sm dark:border-sky-800/60 dark:bg-[#0d2238]"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-amber-900/20 pb-2 dark:border-sky-800/50">
                  <h3 className="font-serif text-lg font-bold text-[#7f1d1d] dark:text-amber-300">
                    {item.title}
                  </h3>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-sky-300">
                    {item.era}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-100 sm:text-base">
                  {item.story}
                </p>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Heritage Colophon Footer */}
      <footer className="mt-8 border-t border-amber-900/20 bg-[#efe6d2]/90 px-4 py-4 text-center text-xs text-slate-600 dark:border-sky-800/50 dark:bg-[#061322] dark:text-slate-400">
        <p>{data?.meta.attribution}</p>
        <p className="mt-1">
          Direct link:{' '}
          <code className="rounded bg-amber-900/10 px-1.5 py-0.5 font-mono text-[#7f1d1d] dark:bg-sky-900/40 dark:text-amber-300">
            /dictionary
          </code>
        </p>
      </footer>
    </div>
  )
}
