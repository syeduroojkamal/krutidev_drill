import { toUnicode } from '@kovapdf/krutidev-unicode'
import { describe, expect, it } from 'vitest'
import { DECK_CATALOG, isSequenceForRow, isSequenceForRows, usesKeysFromRows } from './catalog'

describe('starter deck catalog', () => {
  it('provides 30 lessons with 10 to 20 cards each', () => {
    expect(DECK_CATALOG).toHaveLength(30)
    expect(DECK_CATALOG.every((deck) => deck.cards.length >= 10 && deck.cards.length <= 20)).toBe(true)
    expect(new Set(DECK_CATALOG.map((deck) => deck.id)).size).toBe(DECK_CATALOG.length)
    const cardIds = DECK_CATALOG.flatMap((deck) => deck.cards.map((card) => card.id))
    expect(new Set(cardIds).size).toBe(cardIds.length)
  })

  it('preserves identifiers for existing cards and includes the requested mixed lessons', () => {
    const home = DECK_CATALOG.find((deck) => deck.id === 'home-row')
    const top = DECK_CATALOG.find((deck) => deck.id === 'top-row')
    const bottom = DECK_CATALOG.find((deck) => deck.id === 'bottom-row')

    expect(home?.cards.map((card) => card.id)).toContain('home-kaha')
    expect(top?.cards.map((card) => card.id)).toContain('top-jal')
    expect(bottom?.cards.map((card) => card.id)).toContain('bottom-ang')
    expect(DECK_CATALOG.map((deck) => deck.id)).toContain('home-top-mix')
    expect(DECK_CATALOG.map((deck) => deck.id)).toContain('home-bottom-mix')
    expect(DECK_CATALOG.map((deck) => deck.id)).toContain('animals')
    expect(DECK_CATALOG.map((deck) => deck.id)).toContain('food')
    expect(DECK_CATALOG.map((deck) => deck.id)).toContain('names')
  })

  it('uses the named physical rows in focused and row-pair lessons', () => {
    for (const deck of DECK_CATALOG) {
      if (deck.keyRows === 'mixed') continue

      for (const card of deck.cards) {
        expect(usesKeysFromRows(card.answer, deck.keyRows), `${deck.id}: ${card.answer}`).toBe(true)
        if (deck.keyRows.length > 1) {
          expect(isSequenceForRows(card.answer, deck.keyRows), `${deck.id}: ${card.answer}`).toBe(true)
        }
      }
    }

    expect(DECK_CATALOG.find((deck) => deck.id === 'home-row')?.cards.every(
      (card) => isSequenceForRow(card.answer, 'home'),
    )).toBe(true)
  })

  it('round-trips every Hindi spelling through the Kruti Dev converter', () => {
    for (const deck of DECK_CATALOG) {
      for (const card of deck.cards) {
        expect(
          toUnicode(card.answer, { keepEnglish: false }).normalize('NFC'),
          `${deck.id}/${card.id}: ${card.word}`,
        ).toBe(card.word.normalize('NFC'))
      }
    }
  })

  it('allows shifted keys by the position of their physical key', () => {
    expect(isSequenceForRow('{', 'top')).toBe(true)
    expect(isSequenceForRow('?', 'bottom')).toBe(true)
    expect(isSequenceForRow('"', 'home')).toBe(true)
    expect(isSequenceForRow('1', 'top')).toBe(false)
  })
})
