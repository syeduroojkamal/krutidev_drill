import { describe, expect, it } from 'vitest'
import { scheduleReview } from './scheduler'
import type { Rating, ReviewProgress } from './types'

const now = Date.UTC(2026, 0, 1)

describe('review scheduling', () => {
  it('repeats an Again card soon and lowers its ease factor', () => {
    const review = scheduleReview(undefined, 'again', now)
    expect(review.repetitions).toBe(0)
    expect(review.intervalDays).toBe(0)
    expect(review.dueAt).toBe(now + 5 * 60 * 1000)
    expect(review.easeFactor).toBe(2.3)
  })

  it.each([
    ['hard', 1, 2.35],
    ['good', 1, 2.5],
    ['easy', 4, 2.65],
  ] as const)('schedules a new %s card', (rating, intervalDays, easeFactor) => {
    const review = scheduleReview(undefined, rating, now)
    expect(review.intervalDays).toBe(intervalDays)
    expect(review.easeFactor).toBe(easeFactor)
    expect(review.dueAt).toBe(now + intervalDays * 24 * 60 * 60 * 1000)
    expect(review.lastRating).toBe(rating)
  })

  it('grows intervals with successful reviews and enforces the ease floor', () => {
    const hard: ReviewProgress = {
      repetitions: 2,
      intervalDays: 6,
      easeFactor: 1.35,
      dueAt: now,
      lastRating: 'good',
    }
    const review = scheduleReview(hard, 'hard', now)
    expect(review.intervalDays).toBe(7)
    expect(review.easeFactor).toBe(1.3)
  })

  it('uses the maximum ease cap for repeated Easy ratings', () => {
    const previous: ReviewProgress = {
      repetitions: 3,
      intervalDays: 10,
      easeFactor: 2.75,
      dueAt: now,
      lastRating: 'easy',
    }
    const review = scheduleReview(previous, 'easy', now)
    expect(review.easeFactor).toBe(2.8)
    expect(review.intervalDays).toBe(36)
  })

  it('supports all rating values', () => {
    const grades: Rating[] = ['again', 'hard', 'good', 'easy']
    expect(grades.map((grade) => scheduleReview(undefined, grade, now).lastRating)).toEqual(grades)
  })
})
