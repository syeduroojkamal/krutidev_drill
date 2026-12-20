import { describe, expect, it } from 'vitest'
import {
  getDeckReviewCounts,
  getAutomaticRating,
  getSessionCardIds,
  getTimerBudgetMs,
  formatKeySequence,
  processKeypress,
  shouldTimeCard,
} from './input'

describe('review keyboard input', () => {
  it('shows Windows Alt codes for extended Kruti Dev characters in hints', () => {
    expect(formatKeySequence('dqÙkk')).toBe('d · q · Alt+0217 · k · k')
    expect(formatKeySequence('dgk')).toBe('d · g · k')
  })

  it('identifies the expected key without accepting a mistake', () => {
    expect(processKeypress('dgj', 0, 'x')).toEqual({
      kind: 'mistake',
      expected: 'd',
      nextPosition: 0,
    })
  })

  it('completes only after the final expected character', () => {
    expect(processKeypress('dg', 1, 'g')).toEqual({
      kind: 'accepted',
      complete: true,
      nextPosition: 2,
    })
    expect(processKeypress('dg', 0, 'd')).toEqual({
      kind: 'accepted',
      complete: false,
      nextPosition: 1,
    })
    expect(processKeypress('dg', 0, 'x')).toEqual({
      kind: 'mistake',
      expected: 'd',
      nextPosition: 0,
    })
  })

  it('ignores non-character keys and input after the answer length', () => {
    expect(processKeypress('d', 0, 'Backspace')).toEqual({ kind: 'ignored' })
    expect(processKeypress('d', 1, 'g')).toEqual({ kind: 'ignored' })
  })
})

describe('timed review budget', () => {
  it('allows one second per required character keystroke', () => {
    expect(getTimerBudgetMs(1)).toBe(1000)
    expect(getTimerBudgetMs(10)).toBe(10_000)
  })

  it('rejects invalid timer lengths', () => {
    expect(() => getTimerBudgetMs(0)).toThrow(RangeError)
    expect(() => getTimerBudgetMs(2.5)).toThrow(RangeError)
  })

  it('times only cards rated Easy on their previous review', () => {
    expect(shouldTimeCard('easy')).toBe(true)
    expect(shouldTimeCard('good')).toBe(false)
    expect(shouldTimeCard(null)).toBe(false)
  })

  it('automatically rates clean answers Good and mistakes or timeouts Again', () => {
    expect(getAutomaticRating(false, false)).toBe('good')
    expect(getAutomaticRating(true, false)).toBe('again')
    expect(getAutomaticRating(false, true)).toBe('again')
  })
})

describe('review queue', () => {
  it('includes new and due cards but leaves future reviews out', () => {
    const now = 1_000_000
    expect(
      getSessionCardIds(
        ['new', 'due', 'later'],
        { due: { dueAt: now }, later: { dueAt: now + 1 } },
        now,
      ),
    ).toEqual(['new', 'due'])
  })
})

describe('deck review counts', () => {
  it('distinguishes new, due, and scheduled cards', () => {
    expect(
      getDeckReviewCounts(
        ['new', 'due', 'scheduled'],
        { due: { dueAt: 100 }, scheduled: { dueAt: 300 } },
        200,
      ),
    ).toEqual({ newCount: 1, dueCount: 1 })
  })
})
