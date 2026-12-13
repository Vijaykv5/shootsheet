import type { CallSheetDraft } from '../types/callSheet'

export const STORAGE_KEY = 'shootsheet-draft'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

export function loadCallSheet(): CallSheetDraft | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return null

    const value: unknown = JSON.parse(saved)
    if (!isRecord(value) || !isRecord(value.shoot)) return null
    if (!Array.isArray(value.scenes) || !Array.isArray(value.cast)) return null

    const { date, location, generalCallTime } = value.shoot
    if (
      typeof date !== 'string' ||
      typeof location !== 'string' ||
      typeof generalCallTime !== 'string'
    ) {
      return null
    }

    return value as CallSheetDraft
  } catch {
    return null
  }
}

export function saveCallSheet(draft: CallSheetDraft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
  } catch {
    // The editor still works if browser storage is unavailable.
  }
}

export function sortByTime<T>(items: T[], getTime: (item: T) => string) {
  return [...items].sort((first, second) => {
    const firstTime = getTime(first)
    const secondTime = getTime(second)

    if (!firstTime) return 1
    if (!secondTime) return -1
    return firstTime.localeCompare(secondTime)
  })
}

export function formatShootDate(date: string) {
  if (!date) return 'Date to be confirmed'

  return new Intl.DateTimeFormat('en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}
