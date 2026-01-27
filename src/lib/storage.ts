const STORAGE_KEYS = {
  THEME: 'v3-theme',
  LAST_OPENED: 'v3-last-opened',
  EVENT_CONTEXT: 'v3-event-context',
} as const

export type Theme = 'light' | 'dark' | 'system'

export interface LastOpened {
  riderId: string
  riderName: string
  bikeKind: string
  subTab: string
}

export function getStoredTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEYS.THEME)
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored
  }
  return 'system'
}

export function setStoredTheme(theme: Theme): void {
  localStorage.setItem(STORAGE_KEYS.THEME, theme)
}

export function getLastOpened(): LastOpened | null {
  const stored = localStorage.getItem(STORAGE_KEYS.LAST_OPENED)
  if (!stored) return null
  try {
    return JSON.parse(stored) as LastOpened
  } catch {
    return null
  }
}

export function setLastOpened(data: LastOpened): void {
  localStorage.setItem(STORAGE_KEYS.LAST_OPENED, JSON.stringify(data))
}

export function clearLastOpened(): void {
  localStorage.removeItem(STORAGE_KEYS.LAST_OPENED)
}

// Event context (remembers last used per user/device)
export function getEventContext(): string {
  return localStorage.getItem(STORAGE_KEYS.EVENT_CONTEXT) || ''
}

export function setEventContext(context: string): void {
  localStorage.setItem(STORAGE_KEYS.EVENT_CONTEXT, context)
}
