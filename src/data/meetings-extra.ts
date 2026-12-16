// Întâlniri adăugate manual — NU sunt în programul oficial alcooliciianonimi.ro,
// deci sync-ul automat (săptămânal) nu le atinge. Adaugă aici grupuri noi.
import type { MeetingGroup } from './meetings'

export const MEETINGS_EXTRA: MeetingGroup[] = [
  {
    id: 'timisoara-vip',
    region: 'transilvania',
    city: 'Timișoara',
    name: 'VIP Timișoara',
    phone: '0741 963 638',
    address: 'Str. Martir Marius Nemtoc 5',
    slots: [{ day: 2, time: '17:45' }], // marți
  },
]
