import { ClockIcon, ShareIcon } from '@heroicons/react/outline'
import { format } from 'date-fns'
import Countdown from 'react-countdown'

import {
  DATE_LOCALE,
  ENABLE_ARCHIVED_GAMES,
  ENABLE_MIGRATE_STATS,
} from '../../constants/settings'
import {
  ARCHIVE_GAMEDATE_TEXT,
  GUESS_DISTRIBUTION_TEXT,
  NEW_WORD_TEXT,
  SHARE_TEXT,
  STATISTICS_TITLE,
} from '../../constants/strings'
import { GameStats } from '../../lib/localStorage'
import { shareStatus } from '../../lib/share'
import { solutionGameDate, tomorrow } from '../../lib/words'
import {
  CodFishIcon,
  MooseIcon,
  SnowCrabIcon,
} from '../celebration/NlWinCelebration'
import { WordDefinitionCard } from '../dictionary/WordDefinitionCard'
import { Histogram } from '../stats/Histogram'
import { MigrationIntro } from '../stats/MigrationIntro'
import { StatBar } from '../stats/StatBar'
import { BaseModal } from './BaseModal'

type Props = {
  isOpen: boolean
  handleClose: () => void
  solution: string
  guesses: string[]
  gameStats: GameStats
  isLatestGame: boolean
  isGameLost: boolean
  isGameWon: boolean
  handleShareToClipboard: () => void
  handleShareFailure: () => void
  handleMigrateStatsButton: () => void
  isHardMode: boolean
  isDarkMode: boolean
  isHighContrastMode: boolean
  numberOfGuessesMade: number
  onOpenDictionary?: (word: string) => void
  onReplayCelebration?: () => void
}

export const StatsModal = ({
  isOpen,
  handleClose,
  solution,
  guesses,
  gameStats,
  isLatestGame,
  isGameLost,
  isGameWon,
  handleShareToClipboard,
  handleShareFailure,
  handleMigrateStatsButton,
  isHardMode,
  isDarkMode,
  isHighContrastMode,
  numberOfGuessesMade,
  onOpenDictionary,
  onReplayCelebration,
}: Props) => {
  const replayButton =
    isGameWon && onReplayCelebration ? (
      <button
        type="button"
        onClick={onReplayCelebration}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-gradient-to-r from-amber-100/90 via-sky-50 to-rose-100/90 px-3.5 py-2 text-xs font-extrabold tracking-wide text-[#0b2545] shadow-sm transition hover:scale-[1.01] hover:border-amber-400 hover:shadow dark:border-amber-400/40 dark:from-slate-700 dark:via-slate-800 dark:to-slate-700 dark:text-amber-200 sm:text-sm"
      >
        <span className="inline-block h-4 w-7 shrink-0">
          <CodFishIcon />
        </span>
        <span className="inline-block h-5 w-6 shrink-0">
          <SnowCrabIcon />
        </span>
        <span>Release the Cod, Crab &amp; Moose!</span>
        <span className="inline-block h-5 w-6 shrink-0">
          <MooseIcon />
        </span>
      </button>
    ) : null

  if (gameStats.totalGames <= 0) {
    return (
      <BaseModal
        title={STATISTICS_TITLE}
        isOpen={isOpen}
        handleClose={handleClose}
      >
        <StatBar gameStats={gameStats} />
        {replayButton}
        {(isGameLost || isGameWon) && (
          <WordDefinitionCard
            word={solution}
            onOpenDictionary={onOpenDictionary}
          />
        )}
        {ENABLE_MIGRATE_STATS && (
          <MigrationIntro handleMigrateStatsButton={handleMigrateStatsButton} />
        )}
      </BaseModal>
    )
  }
  return (
    <BaseModal
      title={STATISTICS_TITLE}
      isOpen={isOpen}
      handleClose={handleClose}
    >
      <StatBar gameStats={gameStats} />
      <h4 className="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100">
        {GUESS_DISTRIBUTION_TEXT}
      </h4>
      <Histogram
        isLatestGame={isLatestGame}
        gameStats={gameStats}
        isGameWon={isGameWon}
        numberOfGuessesMade={numberOfGuessesMade}
      />
      {(isGameLost || isGameWon) && (
        <>
          {replayButton}
          <WordDefinitionCard
            word={solution}
            onOpenDictionary={onOpenDictionary}
          />
          <div className="mt-4 columns-2 items-center items-stretch justify-center text-center dark:text-white sm:mt-5">
            <div className="inline-block w-full text-left">
              {(!ENABLE_ARCHIVED_GAMES || isLatestGame) && (
                <div>
                  <h5>{NEW_WORD_TEXT}</h5>
                  <Countdown
                    className="text-lg font-medium text-gray-900 dark:text-gray-100"
                    date={tomorrow}
                    daysInHours={true}
                  />
                </div>
              )}
              {ENABLE_ARCHIVED_GAMES && !isLatestGame && (
                <div className="mt-2 inline-flex">
                  <ClockIcon className="mr-1 mt-2 mt-1 h-5 w-5 stroke-black dark:stroke-white" />
                  <div className="mt-1 ml-1 text-center text-sm sm:text-base">
                    <strong>{ARCHIVE_GAMEDATE_TEXT}:</strong>
                    <br />
                    {format(solutionGameDate, 'd MMMM yyyy', {
                      locale: DATE_LOCALE,
                    })}
                  </div>
                </div>
              )}
            </div>
            <div>
              <button
                type="button"
                className="mt-2 inline-flex w-full items-center justify-center rounded-lg border border-transparent bg-gradient-to-r from-[#0b2545] to-[#1b4d89] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-md transition hover:from-[#133c6e] hover:to-[#2563eb] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 dark:from-teal-600 dark:to-sky-600 dark:hover:from-teal-500 dark:hover:to-sky-500 sm:text-base"
                onClick={() => {
                  shareStatus(
                    solution,
                    guesses,
                    isGameLost,
                    isHardMode,
                    isDarkMode,
                    isHighContrastMode,
                    handleShareToClipboard,
                    handleShareFailure
                  )
                }}
              >
                <ShareIcon className="mr-2 h-6 w-6 cursor-pointer dark:stroke-white" />
                {SHARE_TEXT}
              </button>
            </div>
          </div>
        </>
      )}
      {ENABLE_MIGRATE_STATS && (
        <div>
          <hr className="mt-4 -mb-4 border-gray-500" />
          <MigrationIntro handleMigrateStatsButton={handleMigrateStatsButton} />
        </div>
      )}
    </BaseModal>
  )
}
