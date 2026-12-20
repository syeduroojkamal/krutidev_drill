export type KeyRow = 'top' | 'home' | 'bottom'

export type Rating = 'again' | 'hard' | 'good' | 'easy'

export interface WordCard {
  id: string
  word: string
  answer: string
}

export interface DeckDefinition {
  id: string
  title: string
  keyRows: readonly KeyRow[] | 'mixed'
  description: string
  cards: readonly WordCard[]
}

export interface ReviewProgress {
  repetitions: number
  intervalDays: number
  easeFactor: number
  dueAt: number
  lastRating: Rating | null
}

export interface AppState {
  schemaVersion: 1
  activeDeckIds: string[]
  reviews: Record<string, ReviewProgress>
}

export interface BackupFile {
  format: 'krutidev-drill-backup'
  version: 1
  exportedAt: string
  state: AppState
}
