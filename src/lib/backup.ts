import { DECK_CATALOG } from './catalog'
import type { AppState, BackupFile, Rating, ReviewProgress } from './types'

const ratings = new Set<Rating>(['again', 'hard', 'good', 'easy'])
const cardIds = new Set(DECK_CATALOG.flatMap((deck) => deck.cards.map((card) => card.id)))
const deckIds = new Set(DECK_CATALOG.map((deck) => deck.id))

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseReview(value: unknown, cardId: string): ReviewProgress {
  if (!isRecord(value)) throw new Error(`Review data for "${cardId}" is invalid.`)

  const { repetitions, intervalDays, easeFactor, dueAt, lastRating } = value
  if (
    !Number.isInteger(repetitions) ||
    (repetitions as number) < 0 ||
    typeof intervalDays !== 'number' ||
    !Number.isFinite(intervalDays) ||
    intervalDays < 0 ||
    typeof easeFactor !== 'number' ||
    !Number.isFinite(easeFactor) ||
    easeFactor < 1.3 ||
    easeFactor > 2.8 ||
    typeof dueAt !== 'number' ||
    !Number.isFinite(dueAt) ||
    !(lastRating === null || (typeof lastRating === 'string' && ratings.has(lastRating as Rating)))
  ) {
    throw new Error(`Review data for "${cardId}" is invalid.`)
  }

  return {
    repetitions: repetitions as number,
    intervalDays,
    easeFactor,
    dueAt,
    lastRating: lastRating as Rating | null,
  }
}

export function createBackup(state: AppState, exportedAt = new Date().toISOString()): BackupFile {
  return {
    format: 'krutidev-drill-backup',
    version: 1,
    exportedAt,
    state,
  }
}

export function parseBackup(serialized: string): AppState {
  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    throw new Error('The selected file is not valid JSON.', { cause: error })
  }

  if (!isRecord(parsed) || parsed.format !== 'krutidev-drill-backup' || parsed.version !== 1) {
    throw new Error('This file is not a supported Kruti Dev Drill backup.')
  }

  const state = parsed.state
  if (!isRecord(state) || state.schemaVersion !== 1) {
    throw new Error('The backup data version is not supported.')
  }

  const activeDeckIds = state.activeDeckIds
  if (
    !Array.isArray(activeDeckIds) ||
    activeDeckIds.some((id) => typeof id !== 'string' || !deckIds.has(id)) ||
    new Set(activeDeckIds).size !== activeDeckIds.length
  ) {
    throw new Error('The backup contains invalid lesson selections.')
  }

  if (!isRecord(state.reviews)) throw new Error('The backup contains invalid review data.')

  const reviews: Record<string, ReviewProgress> = {}
  for (const [cardId, value] of Object.entries(state.reviews)) {
    if (!cardIds.has(cardId)) throw new Error(`The backup contains an unknown card "${cardId}".`)
    reviews[cardId] = parseReview(value, cardId)
  }

  return {
    schemaVersion: 1,
    activeDeckIds: [...activeDeckIds] as string[],
    reviews,
  }
}

export function serializeBackup(state: AppState): string {
  return JSON.stringify(createBackup(state), null, 2)
}
