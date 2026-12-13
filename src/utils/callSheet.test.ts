import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CallSheetDraft } from '../types/callSheet'
import {
  decodeCallSheet,
  encodeCallSheet,
  loadCallSheet,
  saveCallSheet,
  sortByTime,
  STORAGE_KEY,
} from './callSheet'

const draft: CallSheetDraft = {
  shoot: {
    date: '2026-12-14',
    location: 'Studio 4',
    generalCallTime: '07:00',
  },
  scenes: [],
  cast: [],
}

describe('call sheet utilities', () => {
  const storage = new Map<string, string>()

  beforeEach(() => {
    storage.clear()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    })
  })

  it('sorts entries by time without changing the original list', () => {
    const scenes = [
      { time: '11:30', number: '3' },
      { time: '07:45', number: '1' },
      { time: '09:00', number: '2' },
    ]

    const sorted = sortByTime(scenes, (scene) => scene.time)

    expect(sorted.map((scene) => scene.number)).toEqual(['1', '2', '3'])
    expect(scenes[0].number).toBe('3')
  })

  it('puts entries without a time at the end', () => {
    const cast = [
      { callTime: '', name: 'No time' },
      { callTime: '06:30', name: 'First call' },
    ]

    const sorted = sortByTime(cast, (member) => member.callTime)

    expect(sorted.map((member) => member.name)).toEqual([
      'First call',
      'No time',
    ])
  })

  it('saves and restores a draft from browser storage', () => {
    saveCallSheet(draft)

    expect(loadCallSheet()).toEqual(draft)
  })

  it('ignores invalid saved data', () => {
    storage.set(STORAGE_KEY, '{not-valid-json')

    expect(loadCallSheet()).toBeNull()
  })

  it('encodes and decodes a shareable sheet', () => {
    const sheetWithUnicode = {
      ...draft,
      shoot: { ...draft.shoot, location: 'Café Studio' },
    }

    expect(decodeCallSheet(encodeCallSheet(sheetWithUnicode))).toEqual(
      sheetWithUnicode,
    )
  })
})
