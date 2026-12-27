export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

let deferredPrompt: BeforeInstallPromptEvent | null = null
let installedInSession = false
const listeners = new Set<() => void>()

const notify = () => {
  listeners.forEach((fn) => fn())
}

export const isRunningStandalone = (): boolean => {
  if (installedInSession) return true
  if (typeof window === 'undefined') return false
  const standaloneMedia =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches
  const iosStandalone = Boolean((window.navigator as any).standalone)
  return standaloneMedia || iosStandalone
}

export const initPwaInstallCapture = () => {
  if (typeof window === 'undefined') return

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
    notify()
  })

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    installedInSession = true
    notify()
  })
}

export const subscribePwaInstall = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const hasNativeInstallPrompt = (): boolean => {
  return deferredPrompt !== null
}

export const triggerNativeInstallPrompt = async (): Promise<
  'accepted' | 'dismissed' | 'unavailable'
> => {
  if (!deferredPrompt) {
    return 'unavailable'
  }
  const promptEvent = deferredPrompt
  deferredPrompt = null
  notify()
  await promptEvent.prompt()
  const { outcome } = await promptEvent.userChoice
  return outcome
}

const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T | void> =>
  Promise.race([
    promise,
    new Promise<void>((resolve) => {
      setTimeout(resolve, ms)
    }),
  ])

/**
 * Flushes service worker & Cache Storage entries (with short timeouts so offline
 * or spotty connections never hang) and reloads the page to pick up new deploys.
 */
export const refreshPwaApp = async (): Promise<void> => {
  if (typeof window === 'undefined') return

  try {
    if ('serviceWorker' in navigator) {
      await withTimeout(
        navigator.serviceWorker.getRegistrations().then((regs) =>
          Promise.all(
            regs.map((reg) =>
              reg.update().catch(() => {
                // Ignore update check failure when offline
              })
            )
          )
        ),
        1200
      )
    }

    if ('caches' in window) {
      await withTimeout(
        window.caches
          .keys()
          .then((keys) =>
            Promise.all(keys.map((key) => window.caches.delete(key)))
          ),
        800
      )
    }
  } catch {
    // Ignore storage/SW errors in restricted browser contexts
  }

  window.location.reload()
}
