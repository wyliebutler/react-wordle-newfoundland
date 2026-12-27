import classnames from 'classnames'

import { REVEAL_TIME_MS } from '../../constants/settings'
import { getStoredIsHighContrastMode } from '../../lib/localStorage'
import { CharStatus } from '../../lib/statuses'

type Props = {
  value?: string
  status?: CharStatus
  isRevealing?: boolean
  isCompleted?: boolean
  isWinningBounce?: boolean
  position?: number
}

export const Cell = ({
  value,
  status,
  isRevealing,
  isCompleted,
  isWinningBounce,
  position = 0,
}: Props) => {
  const isFilled = value && !isCompleted
  const shouldReveal = isRevealing && isCompleted
  const shouldBounce = !shouldReveal && isWinningBounce && isCompleted
  const animationDelay = shouldBounce
    ? `${position * 75}ms`
    : `${position * REVEAL_TIME_MS}ms`
  const isHighContrast = getStoredIsHighContrastMode()

  const classes = classnames(
    'xxshort:w-11 xxshort:h-11 short:text-2xl short:w-12 short:h-12 w-14 h-14 border-solid border-2 flex items-center justify-center mx-0.5 text-4xl font-extrabold rounded-lg transition-shadow dark:text-white',
    {
      'bg-white/75 dark:bg-slate-900/70 border-sky-300/90 dark:border-sky-400/40 text-slate-900 shadow-sm':
        !status,
      'border-[#133c6e] dark:border-amber-300 bg-white/95 dark:bg-slate-800/90 shadow-md':
        value && !status,
      'absent shadowed bg-slate-500 dark:bg-slate-700/95 text-white border-slate-600 dark:border-slate-600 shadow':
        status === 'absent',
      'correct shadowed bg-orange-500 text-white border-orange-600 shadow':
        status === 'correct' && isHighContrast,
      'present shadowed bg-cyan-500 text-white border-cyan-600 shadow':
        status === 'present' && isHighContrast,
      'correct shadowed bg-emerald-600 text-white border-emerald-700 shadow':
        status === 'correct' && !isHighContrast,
      'present shadowed bg-amber-500 text-white border-amber-600 shadow':
        status === 'present' && !isHighContrast,
      'cell-fill-animation': isFilled,
      'cell-reveal': shouldReveal,
      'cell-win-bounce': shouldBounce,
    }
  )

  return (
    <div className={classes} style={{ animationDelay }}>
      <div className="letter-container" style={{ animationDelay }}>
        {value}
      </div>
    </div>
  )
}
