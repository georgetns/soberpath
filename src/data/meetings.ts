// ⚠️ SEED DATA — verify with AA România (https://aa-romania.ro) before public launch.
// This is placeholder content showing the intended format. Replace with verified
// meetings (ideally fetched from a Backend once community sync is connected).

export interface Meeting {
  id: string
  city: string
  name: string
  weekday: number // 0 = Sunday … 6 = Saturday
  time: string // "18:00"
  address: string
  lang: string // meeting language
  online?: boolean
  info?: string
}

export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] // display order starts Monday in UI

export const SEED_MEETINGS: Meeting[] = [
  {
    id: 'bh-sfanta-ierarhi',
    city: 'Timișoara',
    name: 'Grupul Sf. Alionuț',
    weekday: 3,
    time: '18:00',
    address: 'str. Martin Luther 5',
    lang: 'ro',
  },
  {
    id: 'bh-sfanta-ierarhi2',
    city: 'Timișoara',
    name: 'Grupul Sf. Alionuț',
    weekday: 3,
    time: '19:00',
    address: 'str. Martin Luther 6',
    lang: 'ro',
  },
  {
    id: 'bh-sfanta-ierarhi3',
    city: 'Timișoara',
    name: 'Grupul Sf. Alionuț',
    weekday: 3,
    time: '19:30',
    address: 'str. Martin Luther 7',
    lang: 'ro',
  },
]

export const MEETING_CITIES = [...new Set(SEED_MEETINGS.map((m) => m.city))].sort()

export function mapsUrl(m: Meeting): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${m.address}, ${m.city}, România`,
  )}`
}
