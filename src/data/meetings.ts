// Real AA România meeting data, synced from the official site:
//   node scripts/sync-aa-data.mjs
// Source: alcooliciianonimi.ro/intalniri — verify before attending; groups may move.
import groupsJson from './aa-meetings.json'
import { MEETINGS_EXTRA } from './meetings-extra'

export type Region = 'transilvania' | 'moldova' | 'muntenia'

export interface MeetingSlot {
  day: number // 0 = Sunday … 6 = Saturday
  time: string // "18:00" or a note like "sunați persoana de contact"
}

export interface MeetingGroup {
  id: string
  region: Region
  city: string // "Online" for online-only groups
  name: string
  phone?: string | string[]
  address?: string
  slots: MeetingSlot[]
  online?: boolean
  link?: string // Zoom / meeting URL
  password?: string
  meetingId?: string
  note?: string
  founded?: string
}

// day codes used by the source: L Ma Mi J V S D → Mon..Sun (D = Sunday = 0)
const DAY_CODE_TO_DOW: Record<string, number> = { L: 1, Ma: 2, Mi: 3, J: 4, V: 5, S: 6, D: 0 }

interface RawGroup {
  region: string
  city: string
  name: string
  phone?: string | string[]
  address?: string
  schedule?: { days: string[]; time: string }[]
  online?: boolean
  link?: string
  password?: string
  meetingId?: string
  note?: string
  founded?: string
}

export const AA_GROUPS: MeetingGroup[] = [
  ...(groupsJson as unknown as RawGroup[]).map((g, gi) => ({
    ...g,
    region: g.region as Region,
    id: `${g.city}-${g.name}-${gi}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    slots: (g.schedule ?? [])
      .flatMap((s) => s.days.map((d) => ({ day: DAY_CODE_TO_DOW[d] ?? 0, time: s.time })))
      .sort((a, b) => a.day - b.day || a.time.localeCompare(b.time)),
  })),
  // întâlniri adăugate manual (supraviețuiesc sync-ului săptămânal)
  ...MEETINGS_EXTRA,
]

// UI-facing flattened view: one entry per (group, slot)
export interface Meeting extends MeetingGroup {
  slot: MeetingSlot
}

export function allMeetings(): Meeting[] {
  // luni întâi: duminică (0) merge la final
  const mondayFirst = (d: number) => (d + 6) % 7
  return AA_GROUPS
    .flatMap((g) => g.slots.map((slot) => ({ ...g, slot })))
    .sort(
      (a, b) =>
        mondayFirst(a.slot.day) - mondayFirst(b.slot.day) || a.slot.time.localeCompare(b.slot.time),
    )
}

export function meetingCities(groups: MeetingGroup[] = AA_GROUPS): string[] {
  return [...new Set(groups.map((g) => g.city))].sort((a, b) => a.localeCompare(b, 'ro'))
}

export function mapsQuery(g: MeetingGroup): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${g.address}, ${g.city}, România`,
  )}`
}

export const phonesOf = (g: MeetingGroup): string[] =>
  Array.isArray(g.phone) ? g.phone : g.phone ? [g.phone] : []

export const AA_SITE = 'https://alcooliciianonimi.ro/intalniri'
