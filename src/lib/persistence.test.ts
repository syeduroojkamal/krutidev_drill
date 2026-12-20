import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { createEmptyState, loadAppState, saveAppState } from './persistence'

function deleteDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase('krutidev-drill')
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error ?? new Error('Could not reset test database.'))
    request.onblocked = () => reject(new Error('Test database reset was blocked.'))
  })
}

describe('local progress storage', () => {
  beforeEach(async () => {
    await deleteDatabase()
  })

  it('starts with an empty library when no state exists', async () => {
    await expect(loadAppState()).resolves.toEqual(createEmptyState())
  })

  it('persists and reloads selected lessons and review state', async () => {
    const state = {
      ...createEmptyState(),
      activeDeckIds: ['top-row'],
      reviews: {
        'top-jal': {
          repetitions: 1,
          intervalDays: 1,
          easeFactor: 2.5,
          dueAt: 12345,
          lastRating: 'good' as const,
        },
      },
    }

    await saveAppState(state)
    await expect(loadAppState()).resolves.toEqual(state)
  })
})
