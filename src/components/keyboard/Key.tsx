import classnames from 'classnames'
import { ReactNode } from 'react'

import { REVEAL_TIME_MS } from '../../constants/settings'
import { getStoredIsHighContrastMode } from '../../lib/localStorage'
import { CharStatus } from '../../lib/statuses'
import { solution } from '../../lib/words'

type Props = {
  children?: ReactNode
  value: string
  width?: number
  status?: CharStatus
  onClick: (value: string) => void
  isRevealing?: boolean
}

export const Key = ({
  children,
  status,
  width = 40,
  value,
  onClick,
  isRevealing,
}: Props) => {
  const keyDelayMs = REVEAL_TIME_MS * solution.length
  const isHighContrast = getStoredIsHighContrastMode()

  const isEnter = value === 'ENTER'
  const isSingleLetter = value.length === 1

  const classes = classnames(
    'xxshort:h-8 xxshort:w-8 xshort:w-10 xshort:h-10 flex short:h-12 h-14 items-center justify-center rounded-lg mx-0.5 leading-none cursor-pointer select-none border-b-2 shadow-sm',
    {
      'text-xl font-extrabold short:text-lg xxshort:text-sm': isSingleLetter,
      'text-sm font-bold xxshort:text-xs': !isSingleLetter,
      'transition ease-in-out': isRevealing,
      'bg-[#133c6e] hover:bg-[#1b4d89] active:bg-[#0b2545] text-amber-200 border-[#081a30] dark:bg-teal-600 dark:hover:bg-teal-500 dark:text-white dark:border-teal-800':
        !status && isEnter,
      'bg-white/90 hover:bg-sky-50 active:bg-sky-100 text-slate-800 border-sky-300/90 dark:bg-[#173657] dark:hover:bg-[#1f466f] dark:active:bg-[#122b46] dark:text-sky-50 dark:border-[#0c1f35]':
        !status && !isEnter,
      'bg-slate-500 dark:bg-slate-800/95 text-white border-slate-600 dark:border-slate-900':
        status === 'absent',
      'bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white border-orange-700':
        status === 'correct' && isHighContrast,
      'bg-cyan-500 hover:bg-cyan-600 active:bg-cyan-700 text-white border-cyan-700':
        status === 'present' && isHighContrast,
      'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white border-emerald-800':
        status === 'correct' && !isHighContrast,
      'bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white border-amber-700':
        status === 'present' && !isHighContrast,
    }
  )

  const styles = {
    transitionDelay: isRevealing ? `${keyDelayMs}ms` : 'unset',
    width: `${width}px`,
  }

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    onClick(value)
    event.currentTarget.blur()
  }

  return (
    <button
      style={styles}
      aria-label={`${value}${status ? ' ' + status : ''}`}
      className={classes}
      onClick={handleClick}
    >
      {children || value}
    </button>
  )
}
