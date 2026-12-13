// Color themes. Vars are applied as inline CSS custom properties on <html>,
// so adding a theme = one entry here, no CSS changes.
export interface ThemeDef {
  id: string
  emoji: string
  ro: string
  en: string
  vars: {
    '--bg': string
    '--bg-soft': string
    '--card': string
    '--line': string
    '--text': string
    '--dim': string
    '--accent': string
    '--accent-ink': string
    '--green': string
    '--red': string
  }
}

export const THEMES: ThemeDef[] = [
  {
    id: 'noapte',
    emoji: '🌙',
    ro: 'Noapte',
    en: 'Night',
    vars: {
      '--bg': '#0b1220', '--bg-soft': '#101a2e', '--card': '#16233c', '--line': '#24365a',
      '--text': '#e8eefc', '--dim': '#8ba0c4', '--accent': '#ffc857', '--accent-ink': '#241a02',
      '--green': '#6ee7a8', '--red': '#ff6b7a',
    },
  },
  {
    id: 'zori',
    emoji: '🌅',
    ro: 'Zori',
    en: 'Dawn',
    vars: {
      '--bg': '#1c1210', '--bg-soft': '#271812', '--card': '#302016', '--line': '#43291c',
      '--text': '#f7ece2', '--dim': '#b8968a', '--accent': '#ff8a5c', '--accent-ink': '#2b1206',
      '--green': '#a8d8a0', '--red': '#ff6b7a',
    },
  },
  {
    id: 'padure',
    emoji: '🌲',
    ro: 'Pădure',
    en: 'Forest',
    vars: {
      '--bg': '#0b1a12', '--bg-soft': '#12251a', '--card': '#163023', '--line': '#1f3a29',
      '--text': '#e9f3ec', '--dim': '#8db3a0', '--accent': '#7fd1a8', '--accent-ink': '#042114',
      '--green': '#6ee7a8', '--red': '#ff6b7a',
    },
  },
  {
    id: 'seren',
    emoji: '🌸',
    ro: 'Seren',
    en: 'Serenity',
    vars: {
      '--bg': '#171125', '--bg-soft': '#221838', '--card': '#2a1f45', '--line': '#382c58',
      '--text': '#efeaf8', '--dim': '#a99cc4', '--accent': '#c4a5ff', '--accent-ink': '#221046',
      '--green': '#8fd0c8', '--red': '#ff8b9e',
    },
  },
  {
    id: 'ocean',
    emoji: '🌊',
    ro: 'Ocean',
    en: 'Ocean',
    vars: {
      '--bg': '#071a1f', '--bg-soft': '#0d2530', '--card': '#123042', '--line': '#1c4152',
      '--text': '#e6f2f4', '--dim': '#8fb4bd', '--accent': '#5fd4e0', '--accent-ink': '#052730',
      '--green': '#6ee7a8', '--red': '#ff6b7a',
    },
  },
  {
    id: 'carbon',
    emoji: '⚫',
    ro: 'Carbon',
    en: 'Carbon',
    vars: {
      '--bg': '#000000', '--bg-soft': '#0d0d0d', '--card': '#161616', '--line': '#2a2a2a',
      '--text': '#f2f2f2', '--dim': '#9b9b9b', '--accent': '#6ea8ff', '--accent-ink': '#0a1526',
      '--green': '#6ee7a8', '--red': '#ff6b7a',
    },
  },
  {
    id: 'zi',
    emoji: '☀️',
    ro: 'Zi',
    en: 'Day',
    vars: {
      '--bg': '#f4f6fb', '--bg-soft': '#e9edf5', '--card': '#ffffff', '--line': '#d8dfec',
      '--text': '#1c2740', '--dim': '#5c6b87', '--accent': '#d97706', '--accent-ink': '#fff7ec',
      '--green': '#16803c', '--red': '#dc2626',
    },
  },
  {
    id: 'hartie',
    emoji: '📜',
    ro: 'Hârtie',
    en: 'Paper',
    vars: {
      '--bg': '#f6efe3', '--bg-soft': '#eee3d0', '--card': '#fdf9f0', '--line': '#ddd0b8',
      '--text': '#3d2f1e', '--dim': '#8a755a', '--accent': '#b4531f', '--accent-ink': '#fff4ea',
      '--green': '#4d7c0f', '--red': '#c0392b',
    },
  },
]

export const DEFAULT_THEME = 'noapte'

export function getTheme(id: string): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}
