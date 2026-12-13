export type Lang = 'ro' | 'en'

export interface Profile {
  id: string // random anonymous id — never an email
  nickname: string
  lang: Lang
  // ISO date string of sobriety start; null = "still deciding / not counting yet"
  sobrietyStart: string | null
  bestStreakDays: number
  createdAt: number
  reasons?: string[] // personal motivation list, shown in SOS
}

export interface Post {
  id: string
  authorId: string
  authorNickname: string
  text: string
  createdAt: number
  reactions: number // "solidarity" 👏 reactions
  seed?: boolean // sample content, shown until a real backend is connected
  reacted?: boolean // did I react?
}

export interface JournalEntry {
  id: string
  date: string // ISO date the entry is for
  mood: string // emoji
  type: JournalType
  text: string
  createdAt: number
}

export type JournalType = 'gratitude' | 'intent' | 'evening' | 'free'

export interface CravingLog {
  id: string
  at: number // epoch ms
}

export interface AppState {
  profile: Profile | null
  posts: Post[]
  journal: JournalEntry[]
  cravings: CravingLog[]
}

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
