import { describe, expect, it } from 'vitest'
import { parseBackup, serializeBackup } from './backup'
import { createEmptyState } from './persistence'

describe('backup import and export', () => {
  it('round-trips an app state with lesson selections and review progress', () => {
    const state = {
      ...createEmptyState(),
      activeDeckIds: ['home-row'],
      reviews: {
        'home-kaha': {
          repetitions: 2,
          intervalDays: 6,
          easeFactor: 2.5,
          dueAt: 123456,
          lastRating: 'good' as const,
        },
      },
    }

    expect(parseBackup(serializeBackup(state))).toEqual(state)
  })

  it('rejects malformed JSON and unsupported backup versions', () => {
    expect(() => parseBackup('{')).toThrow('not valid JSON')
    expect(() => parseBackup(JSON.stringify({ format: 'krutidev-drill-backup', version: 2 }))).toThrow(
      'not a supported',
    )
  })

  it('rejects unknown lesson ids, card ids, and invalid scheduling values', () => {
    const invalidDeck = {
      format: 'krutidev-drill-backup',
      version: 1,
      state: { schemaVersion: 1, activeDeckIds: ['unknown'], reviews: {} },
    }
    expect(() => parseBackup(JSON.stringify(invalidDeck))).toThrow('lesson selections')

    const invalidCard = {
      format: 'krutidev-drill-backup',
      version: 1,
      state: { schemaVersion: 1, activeDeckIds: [], reviews: { unknown: {} } },
    }
    expect(() => parseBackup(JSON.stringify(invalidCard))).toThrow('unknown card')

    const invalidReview = {
      format: 'krutidev-drill-backup',
      version: 1,
      state: {
        schemaVersion: 1,
        activeDeckIds: [],
        reviews: {
          'home-kaha': {
            repetitions: -1,
            intervalDays: 1,
            easeFactor: 2.5,
            dueAt: 1,
            lastRating: 'good',
          },
        },
      },
    }
    expect(() => parseBackup(JSON.stringify(invalidReview))).toThrow('Review data')
  })
})
