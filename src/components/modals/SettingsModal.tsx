import { RefreshIcon } from '@heroicons/react/outline'
import { useState } from 'react'

import {
  HARD_MODE_DESCRIPTION,
  HIGH_CONTRAST_MODE_DESCRIPTION,
} from '../../constants/strings'
import { refreshPwaApp } from '../../lib/pwaInstall'
import { BaseModal } from './BaseModal'
import { SettingsToggle } from './SettingsToggle'

type Props = {
  isOpen: boolean
  handleClose: () => void
  isHardMode: boolean
  handleHardMode: Function
  isDarkMode: boolean
  handleDarkMode: Function
  isHighContrastMode: boolean
  handleHighContrastMode: Function
}

export const SettingsModal = ({
  isOpen,
  handleClose,
  isHardMode,
  handleHardMode,
  isDarkMode,
  handleDarkMode,
  isHighContrastMode,
  handleHighContrastMode,
}: Props) => {
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefreshClick = () => {
    if (isRefreshing) return
    setIsRefreshing(true)
    refreshPwaApp()
  }

  return (
    <BaseModal title="Settings" isOpen={isOpen} handleClose={handleClose}>
      <div className="mt-2 flex flex-col divide-y">
        <SettingsToggle
          settingName="Hard Mode"
          flag={isHardMode}
          handleFlag={handleHardMode}
          description={HARD_MODE_DESCRIPTION}
        />
        <SettingsToggle
          settingName="Dark Mode"
          flag={isDarkMode}
          handleFlag={handleDarkMode}
        />
        <SettingsToggle
          settingName="High Contrast Mode"
          flag={isHighContrastMode}
          handleFlag={handleHighContrastMode}
          description={HIGH_CONTRAST_MODE_DESCRIPTION}
        />
        <div className="flex items-center justify-between gap-3 py-3 text-left">
          <div className="text-gray-500 dark:text-gray-300">
            <p className="leading-none">Update App</p>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-300">
              Reload the latest version (or pull down from the top)
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefreshClick}
            disabled={isRefreshing}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#133c6e] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1b4d89] disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <RefreshIcon
              className={`h-4 w-4 text-amber-300 ${
                isRefreshing ? 'animate-spin' : ''
              }`}
            />
            <span>{isRefreshing ? 'Updating…' : 'Refresh'}</span>
          </button>
        </div>
      </div>
    </BaseModal>
  )
}
