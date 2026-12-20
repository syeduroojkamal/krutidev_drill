import { describe, expect, it } from 'vitest'
import { DECK_CATALOG, isSequenceForRow } from './catalog'

describe('starter deck catalog', () => {
  it('provides three ten-word lessons', () => {
    expect(DECK_CATALOG.map((deck) => deck.id)).toEqual([
      'home-row',
      'top-row',
      'bottom-row',
    ])
    expect(DECK_CATALOG.every((deck) => deck.cards.length === 10)).toBe(true)
  })

  it('keeps every answer on the physical row named by its deck', () => {
    for (const deck of DECK_CATALOG) {
      for (const card of deck.cards) {
        expect(isSequenceForRow(card.answer, deck.row), `${card.id}: ${card.answer}`).toBe(true)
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
