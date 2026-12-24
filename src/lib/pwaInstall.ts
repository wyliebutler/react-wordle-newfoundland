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
