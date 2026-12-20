import type { Rating, ReviewProgress } from './types'

const MIN_EASE = 1.3
const MAX_EASE = 2.8
const AGAIN_DELAY_MS = 5 * 60 * 1000

export function scheduleReview(
  previous: ReviewProgress | undefined,
  rating: Rating,
  now: number,
): ReviewProgress {
  const current = previous ?? {
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    dueAt: now,
    lastRating: null,
  }

  if (rating === 'again') {
    return {
      ...current,
      repetitions: 0,
      intervalDays: 0,
      easeFactor: Math.max(MIN_EASE, current.easeFactor - 0.2),
      dueAt: now + AGAIN_DELAY_MS,
      lastRating: rating,
    }
  }

  const easeDelta = rating === 'easy' ? 0.15 : rating === 'hard' ? -0.15 : 0
  const easeFactor = Math.min(MAX_EASE, Math.max(MIN_EASE, current.easeFactor + easeDelta))
  const repetitions = current.repetitions + 1

  let intervalDays: number
  if (rating === 'hard') {
    intervalDays = current.repetitions === 0 ? 1 : Math.max(1, Math.round(current.intervalDays * 1.2))
  } else if (rating === 'easy') {
    intervalDays =
      current.repetitions === 0
        ? 4
        : current.repetitions === 1
          ? 10
          : Math.max(1, Math.round(current.intervalDays * easeFactor * 1.3))
  } else {
    intervalDays =
      current.repetitions === 0
        ? 1
        : current.repetitions === 1
          ? 6
          : Math.max(1, Math.round(current.intervalDays * easeFactor))
  }

  return {
    repetitions,
    intervalDays,
    easeFactor,
    dueAt: now + intervalDays * 24 * 60 * 60 * 1000,
    lastRating: rating,
  }
}

export function isDue(progress: ReviewProgress | undefined, now: number): boolean {
  return progress === undefined || progress.dueAt <= now
}
