// "Meditația zilei" — daily meditation in Romanian, synced from the official
// AA România site (alcooliciianonimi.ro/pentru-membri/meditatia-zilei):
//   node scripts/sync-aa-data.mjs
// 366 entries, one for each day of the year, keyed by month (m) and day (d).
// Source attribution is shown in the UI. For permission questions:
// help@alcooliciianonimi.ro
import meditationsJson from './meditations.json'

export interface Meditation {
  m: number // month 1-12
  d: number // day 1-31
  title: string
  quote: string
  source: string
  text: string
}

export const MEDITATIONS = meditationsJson as unknown as Meditation[]

/** Meditation for a given date (defaults to today); falls back to day-of-year rotation. */
export function meditationFor(date = new Date()): Meditation {
  const m = date.getMonth() + 1
  const d = date.getDate()
  const exact = MEDITATIONS.find((x) => x.m === m && x.d === d)
  if (exact) return exact
  const doy = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000)
  return MEDITATIONS[doy % MEDITATIONS.length]
}
