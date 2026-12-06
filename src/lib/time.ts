const DAY = 24 * 60 * 60 * 1000

export function daysSince(isoDate: string, now = Date.now()): number {
  const start = new Date(`${isoDate}T00:00:00`).getTime()
  return Math.max(0, Math.floor((startOfToday(now) - start) / DAY))
}

export function startOfToday(now = Date.now()): number {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function todayIso(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10)
}

export function isoToHuman(iso: string, lang: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function timeAgo(ts: number, lang: string): string {
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return lang === 'ro' ? 'acum' : 'now'
  if (min < 60) return lang === 'ro' ? `acum ${min} min` : `${min} min ago`
  const h = Math.floor(min / 60)
  if (h < 24) return lang === 'ro' ? `acum ${h}h` : `${h}h ago`
  const d = Math.floor(h / 24)
  return lang === 'ro' ? `acum ${d}z` : `${d}d ago`
}
