import type { CallSheetDraft, Scene } from '../types/callSheet'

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

export type SceneImportResult = {
  scenes: Omit<Scene, 'id'>[]
  skipped: number
}

export function parseSceneList(text: string): SceneImportResult {
  const scenes: Omit<Scene, 'id'>[] = []
  let skipped = 0

  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const timeMatch = line.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/)
      if (!timeMatch || timeMatch.index === undefined) {
        skipped += 1
        return
      }

      const withoutTime = `${line.slice(0, timeMatch.index)}${line.slice(
        timeMatch.index + timeMatch[0].length,
      )}`
        .replace(/\s*(?:@|\||-|–|—)\s*$/, '')
        .trim()
      const sceneMatch = withoutTime.match(
        /^\s*(?:scene\s*)?#?([a-z0-9]+(?:[.-][a-z0-9]+)?)\s*(?:[|:.)-]\s*|\s+)(.+)$/i,
      )
      const description = sceneMatch?.[2]
        ?.replace(/^\s*(?:[|:.)-])+\s*/, '')
        .replace(/\s*(?:@|\||-|–|—)\s*$/, '')
        .trim()

      if (!sceneMatch || !description) {
        skipped += 1
        return
      }

      scenes.push({
        number: sceneMatch[1],
        description,
        time: `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}`,
      })
    })

  return { scenes, skipped }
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
