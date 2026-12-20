import { getPhysicalKeyRow } from './catalog'
import type { KeyRow, Rating } from './types'

export type KeypressResult =
  | { kind: 'accepted'; complete: boolean; nextPosition: number }
  | { kind: 'mistake'; expected: string; nextPosition: number }
  | { kind: 'ignored' }

export function formatKeySequence(sequence: string): string {
  return [...sequence]
    .map((character) => {
      const codePoint = character.codePointAt(0)
      if (codePoint !== undefined && codePoint >= 0xa0 && codePoint <= 0xff) {
        return `Alt+0${codePoint.toString().padStart(3, '0')}`
      }

      return character
    })
    .join(' · ')
}

export function processKeypress(
  answer: string,
  position: number,
  key: string,
): KeypressResult {
  if (key.length !== 1 || position < 0 || position >= answer.length) return { kind: 'ignored' }

  if (answer[position] !== key) {
    return { kind: 'mistake', expected: answer[position] ?? '', nextPosition: position }
  }

  const nextPosition = position + 1
  return {
    kind: 'accepted',
    complete: nextPosition === answer.length,
    nextPosition,
  }
}

export function getTimerBudgetMs(requiredCharacterCount: number): number {
  if (!Number.isInteger(requiredCharacterCount) || requiredCharacterCount < 1) {
    throw new RangeError('A timed word must require at least one character keystroke.')
  }

  return requiredCharacterCount * 1000
}

export function shouldTimeCard(lastRating: Rating | null | undefined): boolean {
  return lastRating === 'easy'
}

export function getAutomaticRating(hasMistake: boolean, timedOut: boolean): Rating {
  return hasMistake || timedOut ? 'again' : 'good'
}

export function getSessionCardIds(
  deckCardIds: readonly string[],
  reviews: Readonly<Record<string, { dueAt: number }>>,
  now: number,
): string[] {
  return deckCardIds.filter((cardId) => reviews[cardId] === undefined || reviews[cardId].dueAt <= now)
}

export function getDeckReviewCounts(
  deckCardIds: readonly string[],
  reviews: Readonly<Record<string, { dueAt: number }>>,
  now: number,
): { newCount: number; dueCount: number } {
  let newCount = 0
  let dueCount = 0

  for (const cardId of deckCardIds) {
    const review = reviews[cardId]
    if (review === undefined) newCount += 1
    else if (review.dueAt <= now) dueCount += 1
  }

  return { newCount, dueCount }
}

export function isKeyOnRow(character: string, row: KeyRow): boolean {
  return getPhysicalKeyRow(character) === row
}
