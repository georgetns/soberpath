export interface Milestone {
  days: number
  emoji: string
}

// Sobriety milestones — displayed as badges on Home.
export const MILESTONES: Milestone[] = [
  { days: 1, emoji: '🌅' },
  { days: 3, emoji: '🔥' },
  { days: 7, emoji: '⭐' },
  { days: 14, emoji: '🌙' },
  { days: 30, emoji: '🏆' },
  { days: 60, emoji: '💎' },
  { days: 90, emoji: '🏔️' },
  { days: 180, emoji: '🦋' },
  { days: 365, emoji: '👑' },
  { days: 500, emoji: '🌟' },
  { days: 730, emoji: '🌋' },
  { days: 1000, emoji: '🚀' },
]

export function milestoneFor(days: number): Milestone | undefined {
  return MILESTONES.filter((m) => m.days <= days).at(-1)
}

export function nextMilestone(days: number): Milestone {
  return MILESTONES.find((m) => m.days > days) ?? MILESTONES[MILESTONES.length - 1]
}
