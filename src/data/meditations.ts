// "Meditația zilei" — daily meditation in Romanian, synced from the official
// AA România site (alcooliciianonimi.ro/pentru-membri/meditatia-zilei):
//   node scripts/sync-aa-data.mjs
// 366 entries, one for each day of the year, keyed by month (m) and day (d).
// Source attribution is shown in the UI. For permission questions:
// help@alcooliciianonimi.ro
import meditationsJson from './meditations.json'
import sfdimitrieJson from './sfdimitrie-meditations.json'

export interface Meditation {
  m: number // month 1-12
  d: number // day 1-31
  title: string
  quote: string
  source: string
  text: string
}

export interface MeditationSource {
  id: string
  label: string // display name in the Journal switcher
  link: string // official page
  items: Meditation[]
}

export const AA_MEDITATIONS = meditationsJson as unknown as Meditation[]

// Daily meditations from Programul Sf. Dimitrie (Asociația Christiana, Cluj).
// The program's site keeps this behind a login/AJAX, so the set is filled via
//   node scripts/import-sfdimitrie.mjs <file>
// once the program shares its materials (see docs/email-sfdimitrie.md).
export const SF_DIMITRIE_MEDITATIONS = sfdimitrieJson as unknown as Meditation[]

export const MEDITATION_SOURCES: MeditationSource[] = [
  {
    id: 'aa-ro',
    label: 'AA România',
    link: 'https://alcooliciianonimi.ro/pentru-membri/meditatia-zilei',
    items: AA_MEDITATIONS,
  },
  {
    id: 'sfdimitrie',
    label: 'Sf. Dimitrie',
    link: 'https://sfdimitrie.ro',
    items: SF_DIMITRIE_MEDITATIONS,
  },
]

export function meditationSource(id: string): MeditationSource {
  return MEDITATION_SOURCES.find((s) => s.id === id) ?? MEDITATION_SOURCES[0]
}

function pick(items: Meditation[], date: Date): Meditation | undefined {
  const m = date.getMonth() + 1
  const d = date.getDate()
  const exact = items.find((x) => x.m === m && x.d === d)
  if (exact) return exact
  const doy = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000)
  return items.length > 0 ? items[doy % items.length] : undefined
}

/** Meditation for a given date (defaults to today); falls back to day-of-year rotation. */
export function meditationFor(sourceId = 'aa-ro', date = new Date()): Meditation | undefined {
  return pick(meditationSource(sourceId).items, date)
}
