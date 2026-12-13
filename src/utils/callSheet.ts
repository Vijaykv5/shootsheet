import type { CallSheetDraft } from '../types/callSheet'

export const STORAGE_KEY = 'shootsheet-draft'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const hasStringFields = (value: unknown, fields: string[]) =>
  isRecord(value) && fields.every((field) => typeof value[field] === 'string')

function isCallSheetDraft(value: unknown): value is CallSheetDraft {
  if (!isRecord(value)) return false
  const shoot = value.shoot
  if (!isRecord(shoot)) return false
  if (!Array.isArray(value.scenes) || !Array.isArray(value.cast)) return false

  const shootIsValid = ['date', 'location', 'generalCallTime'].every(
    (field) => typeof shoot[field] === 'string',
  )
  const scenesAreValid = value.scenes.every((scene) =>
    hasStringFields(scene, ['id', 'number', 'description', 'time']),
  )
  const castIsValid = value.cast.every((member) =>
    hasStringFields(member, ['id', 'name', 'character', 'callTime']),
  )

  return shootIsValid && scenesAreValid && castIsValid
}

export function loadCallSheet(): CallSheetDraft | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return null

    const value: unknown = JSON.parse(saved)
    return isCallSheetDraft(value) ? value : null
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

export function encodeCallSheet(draft: CallSheetDraft) {
  return btoa(encodeURIComponent(JSON.stringify(draft)))
}

export function decodeCallSheet(encoded: string): CallSheetDraft | null {
  try {
    const value: unknown = JSON.parse(decodeURIComponent(atob(encoded)))
    return isCallSheetDraft(value) ? value : null
  } catch {
    return null
  }
}

export function createShareUrl(draft: CallSheetDraft) {
  const url = new URL(window.location.href)
  url.hash = new URLSearchParams({ sheet: encodeCallSheet(draft) }).toString()
  return url.toString()
}

export function loadSharedCallSheet() {
  const encoded = new URLSearchParams(window.location.hash.slice(1)).get('sheet')
  return encoded ? decodeCallSheet(encoded) : null
}
