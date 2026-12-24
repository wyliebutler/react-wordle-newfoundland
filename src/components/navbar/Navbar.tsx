import {
  BookOpenIcon,
  CalendarIcon,
  ChartBarIcon,
  CogIcon,
  DownloadIcon,
  InformationCircleIcon,
} from '@heroicons/react/outline'

import { ENABLE_ARCHIVED_GAMES } from '../../constants/settings'
import { GAME_TITLE } from '../../constants/strings'

type Props = {
  setIsInfoModalOpen: (value: boolean) => void
  setIsStatsModalOpen: (value: boolean) => void
  setIsDatePickerModalOpen: (value: boolean) => void
  setIsSettingsModalOpen: (value: boolean) => void
  showInstallButton?: boolean
  onInstallClick?: () => void
  onOpenDictionary?: () => void
}

export const Navbar = ({
  setIsInfoModalOpen,
  setIsStatsModalOpen,
  setIsDatePickerModalOpen,
  setIsSettingsModalOpen,
  showInstallButton = false,
  onInstallClick,
  onOpenDictionary,
}: Props) => {
  return (
    <header className="navbar shadow-md">
      <div className="bg-gradient-to-r from-[#0b2545] via-[#133c6e] to-[#0e355e] text-white">
        <div className="navbar-content mx-auto max-w-5xl px-3 sm:px-6 short:h-auto">
          <div className="flex flex-1 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              aria-label="How to play"
              onClick={() => setIsInfoModalOpen(true)}
              className="rounded-lg bg-white/10 p-1.5 text-sky-100 transition hover:bg-amber-400/20 hover:text-amber-300"
            >
              <InformationCircleIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            {ENABLE_ARCHIVED_GAMES && (
              <button
                type="button"
                aria-label="Choose date"
                onClick={() => setIsDatePickerModalOpen(true)}
                className="rounded-lg bg-white/10 p-1.5 text-sky-100 transition hover:bg-amber-400/20 hover:text-amber-300"
              >
                <CalendarIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            )}
            {showInstallButton && onInstallClick && (
              <button
                type="button"
                aria-label="Install app"
                onClick={onInstallClick}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300/50 bg-amber-400/20 px-2 py-1 text-xs font-bold text-amber-200 shadow-sm transition hover:border-amber-300 hover:bg-amber-400/30 hover:text-white"
              >
                <DownloadIcon className="h-4 w-4 shrink-0 text-amber-300" />
                <span className="xs:inline hidden sm:inline">Install</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Stylized NL Flag Emblem */}
            <svg
              aria-hidden="true"
              viewBox="0 0 36 22"
              className="h-5 w-8 shrink-0 rounded-sm shadow-sm ring-1 ring-white/30"
            >
              <rect width="36" height="22" fill="#ffffff" />
              <polygon points="1,2 15,2 1,10" fill="#133c6e" />
              <polygon points="1,20 15,20 1,12" fill="#133c6e" />
              <polygon points="3,2 15,9 15,2" fill="#0d9488" opacity="0.2" />
              <polygon
                points="19,2 35,11 19,11"
                fill="none"
                stroke="#c8102e"
                strokeWidth="2"
              />
              <polygon
                points="19,20 35,11 19,11"
                fill="none"
                stroke="#c8102e"
                strokeWidth="2"
              />
              <polygon
                points="18,11 34,11 26,9.3 26,12.7"
                fill="#f59e0b"
                stroke="#d97706"
                strokeWidth="0.6"
              />
            </svg>
            <div className="flex flex-col items-center leading-tight">
              <p className="text-lg font-extrabold tracking-wide text-white sm:text-xl">
                {GAME_TITLE}
              </p>
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300/90 sm:block">
                Newfoundland &amp; Labrador
              </span>
            </div>
          </div>

          <div className="right-icons flex-1 items-center justify-end gap-1.5 sm:gap-2">
            <a
              href="/dictionary"
              aria-label="Open Newfoundland Dictionary"
              onClick={(e) => {
                if (
                  onOpenDictionary &&
                  !e.ctrlKey &&
                  !e.metaKey &&
                  !e.shiftKey &&
                  e.button === 0
                ) {
                  e.preventDefault()
                  onOpenDictionary()
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-300/40 bg-white/10 px-2 py-1 text-xs font-bold text-sky-100 shadow-sm transition hover:border-amber-300 hover:bg-amber-400/20 hover:text-amber-200"
            >
              <BookOpenIcon className="h-4 w-4 shrink-0 text-amber-300" />
              <span className="hidden sm:inline">Dictionary</span>
            </a>
            <button
              type="button"
              aria-label="Statistics"
              onClick={() => setIsStatsModalOpen(true)}
              className="rounded-lg bg-white/10 p-1.5 text-sky-100 transition hover:bg-amber-400/20 hover:text-amber-300"
            >
              <ChartBarIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <button
              type="button"
              aria-label="Settings"
              onClick={() => setIsSettingsModalOpen(true)}
              className="rounded-lg bg-white/10 p-1.5 text-sky-100 transition hover:bg-amber-400/20 hover:text-amber-300"
            >
              <CogIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>
        </div>
      </div>
      {/* Jellybean Row / NL Flag Colour Ribbon */}
      <div className="flex h-1 w-full">
        <div className="w-1/4 bg-[#1d4ed8]" />
        <div className="w-1/4 bg-[#0d9488]" />
        <div className="w-1/4 bg-[#f59e0b]" />
        <div className="w-1/4 bg-[#e11d48]" />
      </div>
    </header>
  )
}
