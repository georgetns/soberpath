/**
 * Gentle evening reminder, scheduled locally (no push server needed yet).
 * Honest limitation, told to the user in the UI: the reminder fires while the
 * app/PWA is open (or parked in the background on Android). Real push comes
 * with the server version later.
 */
const MESSAGES: Record<string, string[]> = {
  ro: [
    'Un minut pentru inventarul de seară?',
    'Cum a fost azi? Trei rânduri în jurnal ajută.',
    'Seara liniștită e o victorie. Noteaz-o.',
    'Ziua s-a încheiat — tu ești aici, sobru. 🌙',
    'Recunoștința de seară scurtează drumul. 🙏',
  ],
  en: [
    'A minute for the evening inventory?',
    'How was today? Three lines in the journal help.',
    'A quiet evening is a victory. Write it down.',
    'The day is over — you’re here, sober. 🌙',
    'Evening gratitude shortens the road. 🙏',
  ],
}

let timer: number | undefined

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator
}

export async function ensurePermission(): Promise<boolean> {
  if (!notificationsSupported()) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  const res = await Notification.requestPermission()
  return res === 'granted'
}

export function cancelEveningNotif(): void {
  window.clearTimeout(timer)
  timer = undefined
}

/** Schedule the next evening notification at HH:MM (today or tomorrow). */
export function scheduleEveningNotif(timeHHMM: string, lang: string): void {
  cancelEveningNotif()
  const [h, m] = timeHHMM.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return

  const schedule = (delay: number) => {
    timer = window.setTimeout(() => {
      void fire(lang)
      scheduleEveningNotif(timeHHMM, lang) // roll over to the next day
    }, Math.max(0, delay))
  }

  const next = new Date()
  next.setHours(h, m, 0, 0)
  if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1)
  schedule(next.getTime() - Date.now())
}

async function fire(lang: string): Promise<void> {
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  const msgs = MESSAGES[lang] ?? MESSAGES.ro
  const body = msgs[Math.floor(Math.random() * msgs.length)]
  try {
    const reg = await navigator.serviceWorker.getRegistration()
    if (reg) {
      await reg.showNotification('Alcoholycs 🌙', {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
      })
    } else {
      new Notification('Alcoholycs 🌙', { body, icon: '/icons/icon-192.png' })
    }
  } catch {
    /* notification failures are never fatal */
  }
}
