import { DownloadIcon } from '@heroicons/react/outline'

import { BaseModal } from './BaseModal'

type Props = {
  isOpen: boolean
  handleClose: () => void
}

export const InstallModal = ({ isOpen, handleClose }: Props) => {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  const isIOS = /iPad|iPhone|iPod/i.test(ua)
  const isAndroid = /Android/i.test(ua)

  return (
    <BaseModal
      title="Install NL Wordle"
      isOpen={isOpen}
      handleClose={handleClose}
    >
      <div className="mt-2 space-y-3 text-left text-sm text-slate-600 dark:text-slate-300">
        <p>
          Install{' '}
          <strong className="text-slate-900 dark:text-white">NL Wordle</strong>{' '}
          as an app for instant one-tap launch and a full-screen coastal view:
        </p>

        {isIOS ? (
          <div className="rounded-lg border border-sky-200 bg-sky-50/80 p-3 dark:border-sky-800 dark:bg-slate-900/70">
            <p className="font-semibold text-slate-900 dark:text-amber-300">
              iPhone / iPad (Safari)
            </p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-5">
              <li>
                Tap the <strong>Share</strong> button (square with upward arrow)
                in Safari&apos;s toolbar.
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong>.
              </li>
            </ol>
          </div>
        ) : isAndroid ? (
          <div className="rounded-lg border border-sky-200 bg-sky-50/80 p-3 dark:border-sky-800 dark:bg-slate-900/70">
            <p className="font-semibold text-slate-900 dark:text-amber-300">
              Android (Chrome / Edge)
            </p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-5">
              <li>
                Tap the browser menu <strong>(&#8942;)</strong> in the top-right
                corner.
              </li>
              <li>
                Tap <strong>Install app</strong> or{' '}
                <strong>Add to Home screen</strong>.
              </li>
            </ol>
          </div>
        ) : (
          <div className="rounded-lg border border-sky-200 bg-sky-50/80 p-3 dark:border-sky-800 dark:bg-slate-900/70">
            <p className="inline-flex items-center font-semibold text-slate-900 dark:text-amber-300">
              <DownloadIcon className="mr-1.5 h-4 w-4 text-sky-700 dark:text-amber-300" />
              Chrome or Edge (Desktop)
            </p>
            <ol className="mt-1.5 list-decimal space-y-1.5 pl-5">
              <li>
                Look on the <strong>right end of your address bar</strong> for
                the <strong>Install / App available</strong> icon (monitor with
                downward arrow) and click it, <em>or</em>:
              </li>
              <li>
                Open the browser menu <strong>(&#8942; or &hellip;)</strong>{' '}
                &rarr;{' '}
                <strong>
                  Cast, save, and share / Apps &rarr; Install NL Wordle
                </strong>
                .
              </li>
            </ol>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              (Browsers temporarily hide the automatic popup if it was recently
              closed, but the address-bar icon and menu option always work!)
            </p>
          </div>
        )}
      </div>
    </BaseModal>
  )
}
