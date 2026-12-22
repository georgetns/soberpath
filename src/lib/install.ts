/**
 * PWA install prompt capture — Android/Chrome emits `beforeinstallprompt`.
 * iOS/Safari nu emite evenimentul → acolo folosim instrucțiuni manuale.
 */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null

export function captureInstallPrompt(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPromptEvent
  })
}

export function canInstall(): boolean {
  return deferred !== null
}

export async function triggerInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferred) return 'unavailable'
  await deferred.prompt()
  const { outcome } = await deferred.userChoice
  deferred = null
  return outcome
}

/** suntem deja ca aplicație instalată? */
export function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // iOS Safari
    (navigator as unknown as { standalone?: boolean }).standalone === true
  )
}

/** PWA-ul este deja instalat pe acest dispozitiv? (Android/Chrome) */
export async function isAppInstalled(): Promise<boolean> {
  const g = (navigator as unknown as { getInstalledRelatedApps?: () => Promise<unknown[]> })
    .getInstalledRelatedApps
  if (!g) return false
  try {
    const related = await g.call(navigator)
    return related.length > 0
  } catch {
    return false
  }
}
