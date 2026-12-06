export interface Helpline {
  labelKey: string
  detailKey: string
  href?: string
  tel?: string
}

// ✅ 112 is Romania's single emergency number.
// ⚠️ Everything else here intentionally links to official websites instead of
// unverified phone numbers — verify hotlines before adding them.
export const HELPLINES: Helpline[] = [
  {
    labelKey: 'help.emergency.label',
    detailKey: 'help.emergency.detail',
    tel: '112',
  },
  {
    labelKey: 'help.aa.label',
    detailKey: 'help.aa.detail',
    href: 'https://aa-romania.ro',
  },
  {
    labelKey: 'help.doctor.label',
    detailKey: 'help.doctor.detail',
  },
]
