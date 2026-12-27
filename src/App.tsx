import './App.css'

import { ClockIcon } from '@heroicons/react/outline'
import { format } from 'date-fns'
import { default as GraphemeSplitter } from 'grapheme-splitter'
import { useCallback, useEffect, useRef, useState } from 'react'
import Div100vh from 'react-div-100vh'

import { AlertContainer } from './components/alerts/AlertContainer'
import { NlMapBackground } from './components/background/NlMapBackground'
import { NlWinCelebration } from './components/celebration/NlWinCelebration'
import {
  DictionaryTab,
  NlDictionaryView,
} from './components/dictionary/NlDictionaryView'
import { WordDefinitionCard } from './components/dictionary/WordDefinitionCard'
import { Grid } from './components/grid/Grid'
import { Keyboard } from './components/keyboard/Keyboard'
import { DatePickerModal } from './components/modals/DatePickerModal'
import { InfoModal } from './components/modals/InfoModal'
import { InstallModal } from './components/modals/InstallModal'
import { MigrateStatsModal } from './components/modals/MigrateStatsModal'
import { SettingsModal } from './components/modals/SettingsModal'
import { StatsModal } from './components/modals/StatsModal'
import { Navbar } from './components/navbar/Navbar'
import { PullToRefresh } from './components/pwa/PullToRefresh'
import {
  DATE_LOCALE,
  DISCOURAGE_INAPP_BROWSERS,
  LONG_ALERT_TIME_MS,
  MAX_CHALLENGES,
  REVEAL_TIME_MS,
  WELCOME_INFO_MODAL_MS,
} from './constants/settings'
import {
  CORRECT_WORD_MESSAGE,
  DISCOURAGE_INAPP_BROWSER_TEXT,
  GAME_COPIED_MESSAGE,
  HARD_MODE_ALERT_MESSAGE,
  NOT_ENOUGH_LETTERS_MESSAGE,
  SHARE_FAILURE_TEXT,
  WIN_MESSAGES,
  WORD_NOT_FOUND_MESSAGE,
} from './constants/strings'
import { useAlert } from './context/AlertContext'
import { isInAppBrowser } from './lib/browser'
import {
  getStoredIsHighContrastMode,
  loadGameStateFromLocalStorage,
  saveGameStateToLocalStorage,
  setStoredIsHighContrastMode,
} from './lib/localStorage'
import {
  hasNativeInstallPrompt,
  isRunningStandalone,
  subscribePwaInstall,
  triggerNativeInstallPrompt,
} from './lib/pwaInstall'
import { addStatsForCompletedGame, loadStats } from './lib/stats'
import {
  findFirstUnusedReveal,
  getGameDate,
  getIsLatestGame,
  isWinningWord,
  isWordInWordList,
  setGameDate,
  solution,
  solutionGameDate,
  unicodeLength,
} from './lib/words'

function parseDictionaryRoute(): {
  isOpen: boolean
  query: string
  tab: DictionaryTab
} {
  if (typeof window === 'undefined') {
    return { isOpen: false, query: '', tab: 'words' }
  }
  const path = window.location.pathname.replace(/\/+$/, '')
  const params = new URLSearchParams(window.location.search)
  const dictParam = params.get('dictionary')
  const isDictPath = path.endsWith('/dictionary') || params.has('dictionary')
  const rawTab = params.get('tab')
  const tab: DictionaryTab =
    rawTab === 'proverbs' || rawTab === 'weather' || rawTab === 'customs'
      ? rawTab
      : 'words'
  const query =
    params.get('q') || (dictParam && dictParam !== '1' ? dictParam : '') || ''
  return { isOpen: isDictPath, query, tab }
}

function App() {
  const isLatestGame = getIsLatestGame()
  const gameDate = getGameDate()
  const prefersDarkMode = window.matchMedia(
    '(prefers-color-scheme: dark)'
  ).matches

  const { showError: showErrorAlert, showSuccess: showSuccessAlert } =
    useAlert()
  const [currentGuess, setCurrentGuess] = useState('')
  const [isGameWon, setIsGameWon] = useState(false)
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false)
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false)
  const [isDatePickerModalOpen, setIsDatePickerModalOpen] = useState(false)
  const [isMigrateStatsModalOpen, setIsMigrateStatsModalOpen] = useState(false)
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false)
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false)
  const [dictRoute, setDictRoute] = useState(() => parseDictionaryRoute())
  const [isStandaloneApp, setIsStandaloneApp] = useState(() =>
    isRunningStandalone()
  )
  const [currentRowClass, setCurrentRowClass] = useState('')
  const [isGameLost, setIsGameLost] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(
    localStorage.getItem('theme')
      ? localStorage.getItem('theme') === 'dark'
      : prefersDarkMode
      ? true
      : false
  )
  const [isHighContrastMode, setIsHighContrastMode] = useState(
    getStoredIsHighContrastMode()
  )
  const [isRevealing, setIsRevealing] = useState(false)
  const [celebrationBurstCount, setCelebrationBurstCount] = useState(0)
  const [isWinningBounce, setIsWinningBounce] = useState(false)
  const isFreshWinRef = useRef(false)

  const triggerCelebration = useCallback(() => {
    setCelebrationBurstCount((count) => count + 1)
  }, [])
  const [guesses, setGuesses] = useState<string[]>(() => {
    const loaded = loadGameStateFromLocalStorage(isLatestGame)
    if (loaded?.solution !== solution) {
      return []
    }
    const gameWasWon = loaded.guesses.includes(solution)
    if (gameWasWon) {
      setIsGameWon(true)
    }
    if (loaded.guesses.length === MAX_CHALLENGES && !gameWasWon) {
      setIsGameLost(true)
      showErrorAlert(CORRECT_WORD_MESSAGE(solution), {
        persist: true,
      })
    }
    return loaded.guesses
  })

  const [stats, setStats] = useState(() => loadStats())

  const [isHardMode, setIsHardMode] = useState(
    localStorage.getItem('gameMode')
      ? localStorage.getItem('gameMode') === 'hard'
      : false
  )

  useEffect(() => {
    // if no game state on load (and not opening the dictionary route directly),
    // show the user the how-to info modal
    if (!dictRoute.isOpen && !loadGameStateFromLocalStorage(true)) {
      setTimeout(() => {
        setIsInfoModalOpen(true)
      }, WELCOME_INFO_MODAL_MS)
    }
  }, [dictRoute.isOpen])

  useEffect(() => {
    const onPopState = () => {
      setDictRoute(parseDictionaryRoute())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const openDictionary = (wordQuery = '') => {
    setIsStatsModalOpen(false)
    setIsInfoModalOpen(false)
    const nextUrl = wordQuery
      ? `/dictionary?q=${encodeURIComponent(wordQuery)}`
      : '/dictionary'
    window.history.pushState(null, '', nextUrl)
    setDictRoute({ isOpen: true, query: wordQuery, tab: 'words' })
  }

  const closeDictionary = () => {
    window.history.pushState(null, '', '/')
    setDictRoute({ isOpen: false, query: '', tab: 'words' })
  }

  useEffect(() => {
    DISCOURAGE_INAPP_BROWSERS &&
      isInAppBrowser() &&
      showErrorAlert(DISCOURAGE_INAPP_BROWSER_TEXT, {
        persist: false,
        durationMs: 7000,
      })
  }, [showErrorAlert])

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }

    if (isHighContrastMode) {
      document.documentElement.classList.add('high-contrast')
    } else {
      document.documentElement.classList.remove('high-contrast')
    }
  }, [isDarkMode, isHighContrastMode])

  const handleDarkMode = (isDark: boolean) => {
    setIsDarkMode(isDark)
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }

  const handleHardMode = (isHard: boolean) => {
    if (guesses.length === 0 || localStorage.getItem('gameMode') === 'hard') {
      setIsHardMode(isHard)
      localStorage.setItem('gameMode', isHard ? 'hard' : 'normal')
    } else {
      showErrorAlert(HARD_MODE_ALERT_MESSAGE)
    }
  }

  const handleHighContrastMode = (isHighContrast: boolean) => {
    setIsHighContrastMode(isHighContrast)
    setStoredIsHighContrastMode(isHighContrast)
  }

  const clearCurrentRowClass = () => {
    setCurrentRowClass('')
  }

  useEffect(() => {
    return subscribePwaInstall(() => {
      setIsStandaloneApp(isRunningStandalone())
    })
  }, [])

  const handleInstallClick = async () => {
    if (hasNativeInstallPrompt()) {
      const outcome = await triggerNativeInstallPrompt()
      if (outcome === 'accepted') {
        setIsStandaloneApp(true)
      }
      return
    }
    setIsInstallModalOpen(true)
  }

  useEffect(() => {
    saveGameStateToLocalStorage(getIsLatestGame(), { guesses, solution })
  }, [guesses])

  useEffect(() => {
    if (isGameWon) {
      const winMessage =
        WIN_MESSAGES[Math.floor(Math.random() * WIN_MESSAGES.length)]
      const delayMs = REVEAL_TIME_MS * solution.length
      const isFreshWin = isFreshWinRef.current
      let celebrationTimer: number | undefined
      let bounceTimer: number | undefined

      if (isFreshWin) {
        isFreshWinRef.current = false
        celebrationTimer = window.setTimeout(() => {
          setCelebrationBurstCount((count) => count + 1)
        }, Math.max(0, delayMs - 150))
        bounceTimer = window.setTimeout(() => {
          setIsWinningBounce(true)
        }, delayMs)
      }

      showSuccessAlert(winMessage, {
        delayMs,
        durationMs: isFreshWin ? 2800 : undefined,
        onClose: () => setIsStatsModalOpen(true),
      })

      return () => {
        if (celebrationTimer !== undefined) {
          window.clearTimeout(celebrationTimer)
        }
        if (bounceTimer !== undefined) {
          window.clearTimeout(bounceTimer)
        }
      }
    }

    if (isGameLost) {
      setTimeout(() => {
        setIsStatsModalOpen(true)
      }, (solution.length + 1) * REVEAL_TIME_MS)
    }
  }, [isGameWon, isGameLost, showSuccessAlert])

  const onChar = (value: string) => {
    if (
      unicodeLength(`${currentGuess}${value}`) <= solution.length &&
      guesses.length < MAX_CHALLENGES &&
      !isGameWon
    ) {
      setCurrentGuess(`${currentGuess}${value}`)
    }
  }

  const onDelete = () => {
    setCurrentGuess(
      new GraphemeSplitter().splitGraphemes(currentGuess).slice(0, -1).join('')
    )
  }

  const onEnter = () => {
    if (isGameWon || isGameLost) {
      return
    }

    if (!(unicodeLength(currentGuess) === solution.length)) {
      setCurrentRowClass('jiggle')
      return showErrorAlert(NOT_ENOUGH_LETTERS_MESSAGE, {
        onClose: clearCurrentRowClass,
      })
    }

    if (!isWordInWordList(currentGuess)) {
      setCurrentRowClass('jiggle')
      return showErrorAlert(WORD_NOT_FOUND_MESSAGE, {
        onClose: clearCurrentRowClass,
      })
    }

    // enforce hard mode - all guesses must contain all previously revealed letters
    if (isHardMode) {
      const firstMissingReveal = findFirstUnusedReveal(currentGuess, guesses)
      if (firstMissingReveal) {
        setCurrentRowClass('jiggle')
        return showErrorAlert(firstMissingReveal, {
          onClose: clearCurrentRowClass,
        })
      }
    }

    setIsRevealing(true)
    // turn this back off after all
    // chars have been revealed
    setTimeout(() => {
      setIsRevealing(false)
    }, REVEAL_TIME_MS * solution.length)

    const winningWord = isWinningWord(currentGuess)

    if (
      unicodeLength(currentGuess) === solution.length &&
      guesses.length < MAX_CHALLENGES &&
      !isGameWon
    ) {
      setGuesses([...guesses, currentGuess])
      setCurrentGuess('')

      if (winningWord) {
        if (isLatestGame) {
          setStats(addStatsForCompletedGame(stats, guesses.length))
        }
        isFreshWinRef.current = true
        return setIsGameWon(true)
      }

      if (guesses.length === MAX_CHALLENGES - 1) {
        if (isLatestGame) {
          setStats(addStatsForCompletedGame(stats, guesses.length + 1))
        }
        setIsGameLost(true)
        showErrorAlert(CORRECT_WORD_MESSAGE(solution), {
          persist: true,
          delayMs: REVEAL_TIME_MS * solution.length + 1,
        })
      }
    }
  }

  if (dictRoute.isOpen) {
    return (
      <div className="relative min-h-screen">
        <NlMapBackground />
        <NlDictionaryView
          initialQuery={dictRoute.query}
          initialTab={dictRoute.tab}
          todaySolution={solution}
          isPuzzleComplete={isGameWon || isGameLost}
          onBackToGame={closeDictionary}
          onCopyShareLink={(url) => {
            if (navigator.clipboard) {
              navigator.clipboard
                .writeText(url)
                .then(() => showSuccessAlert('Dictionary link copied!'))
                .catch(() => showErrorAlert(SHARE_FAILURE_TEXT))
            }
          }}
        />
        <PullToRefresh />
        <AlertContainer />
      </div>
    )
  }

  return (
    <Div100vh>
      <PullToRefresh />
      <NlMapBackground />
      <div className="relative flex h-full flex-col">
        <Navbar
          setIsInfoModalOpen={setIsInfoModalOpen}
          setIsStatsModalOpen={setIsStatsModalOpen}
          setIsDatePickerModalOpen={setIsDatePickerModalOpen}
          setIsSettingsModalOpen={setIsSettingsModalOpen}
          showInstallButton={!isStandaloneApp}
          onInstallClick={handleInstallClick}
          onOpenDictionary={() => openDictionary('')}
        />

        {!isLatestGame && (
          <div className="flex items-center justify-center">
            <ClockIcon className="h-6 w-6 stroke-gray-600 dark:stroke-gray-300" />
            <p className="text-base text-gray-600 dark:text-gray-300">
              {format(gameDate, 'd MMMM yyyy', { locale: DATE_LOCALE })}
            </p>
          </div>
        )}

        <div className="mx-auto flex w-full grow flex-col px-1 pt-2 pb-6 sm:px-6 md:max-w-7xl lg:px-8 short:pb-2 short:pt-2">
          <div className="flex grow flex-col justify-center pb-3 short:pb-2">
            <Grid
              solution={solution}
              guesses={guesses}
              currentGuess={currentGuess}
              isRevealing={isRevealing}
              isWinningBounce={isWinningBounce}
              currentRowClassName={currentRowClass}
            />
          </div>
          {(isGameWon || isGameLost) && !isRevealing && (
            <WordDefinitionCard
              word={solution}
              compact={true}
              onOpenDictionary={openDictionary}
            />
          )}
          <Keyboard
            onChar={onChar}
            onDelete={onDelete}
            onEnter={onEnter}
            solution={solution}
            guesses={guesses}
            isRevealing={isRevealing}
          />
          <InfoModal
            isOpen={isInfoModalOpen}
            handleClose={() => setIsInfoModalOpen(false)}
          />
          <InstallModal
            isOpen={isInstallModalOpen}
            handleClose={() => setIsInstallModalOpen(false)}
          />
          <StatsModal
            isOpen={isStatsModalOpen}
            handleClose={() => setIsStatsModalOpen(false)}
            solution={solution}
            guesses={guesses}
            gameStats={stats}
            isLatestGame={isLatestGame}
            isGameLost={isGameLost}
            isGameWon={isGameWon}
            handleShareToClipboard={() => showSuccessAlert(GAME_COPIED_MESSAGE)}
            handleShareFailure={() =>
              showErrorAlert(SHARE_FAILURE_TEXT, {
                durationMs: LONG_ALERT_TIME_MS,
              })
            }
            handleMigrateStatsButton={() => {
              setIsStatsModalOpen(false)
              setIsMigrateStatsModalOpen(true)
            }}
            isHardMode={isHardMode}
            isDarkMode={isDarkMode}
            isHighContrastMode={isHighContrastMode}
            numberOfGuessesMade={guesses.length}
            onOpenDictionary={openDictionary}
            onReplayCelebration={triggerCelebration}
          />
          <DatePickerModal
            isOpen={isDatePickerModalOpen}
            initialDate={solutionGameDate}
            handleSelectDate={(d) => {
              setIsDatePickerModalOpen(false)
              setGameDate(d)
            }}
            handleClose={() => setIsDatePickerModalOpen(false)}
          />
          <MigrateStatsModal
            isOpen={isMigrateStatsModalOpen}
            handleClose={() => setIsMigrateStatsModalOpen(false)}
          />
          <SettingsModal
            isOpen={isSettingsModalOpen}
            handleClose={() => setIsSettingsModalOpen(false)}
            isHardMode={isHardMode}
            handleHardMode={handleHardMode}
            isDarkMode={isDarkMode}
            handleDarkMode={handleDarkMode}
            isHighContrastMode={isHighContrastMode}
            handleHighContrastMode={handleHighContrastMode}
          />
          <AlertContainer />
          <NlWinCelebration burstCount={celebrationBurstCount} />
        </div>
      </div>
    </Div100vh>
  )
}

export default App
