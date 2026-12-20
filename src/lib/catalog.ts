import type { DeckDefinition, KeyRow } from './types'

const rowCharacters: Record<KeyRow, string> = {
  top: 'qwertyuiop[]\\QWERTYUIOP{}|',
  home: `asdfghjkl;'ASDFGHJKL:"`,
  bottom: 'zxcvbnm,./ZXCVBNM<>?',
}

export function getPhysicalKeyRow(character: string): KeyRow | null {
  if (character.length !== 1) return null

  for (const [row, characters] of Object.entries(rowCharacters) as [
    KeyRow,
    string,
  ][]) {
    if (characters.includes(character)) return row
  }

  return null
}

export function isSequenceForRow(sequence: string, row: KeyRow): boolean {
  return sequence.length > 0 && [...sequence].every((character) => getPhysicalKeyRow(character) === row)
}

export const DECK_CATALOG: readonly DeckDefinition[] = [
  {
    id: 'home-row',
    title: 'Home row',
    row: 'home',
    description: 'Build accuracy using keys on the home row.',
    cards: [
      { id: 'home-kaha', word: 'कहा', answer: 'dgk' },
      { id: 'home-raha', word: 'रहा', answer: 'jgk' },
      { id: 'home-saha', word: 'सहा', answer: 'lgk' },
      { id: 'home-kar', word: 'कर', answer: 'dj' },
      { id: 'home-har', word: 'हर', answer: 'gj' },
      { id: 'home-shak', word: 'शक', answer: "'d" },
      { id: 'home-shar', word: 'शर', answer: "'j" },
      { id: 'home-raas', word: 'रास', answer: 'jkl' },
      { id: 'home-kaash', word: 'काश', answer: "dk'" },
      { id: 'home-saar', word: 'सार', answer: 'lkj' },
    ],
  },
  {
    id: 'top-row',
    title: 'Top row',
    row: 'top',
    description: 'Practice words formed with the top letter row.',
    cards: [
      { id: 'top-jal', word: 'जल', answer: 'ty' },
      { id: 'top-phal', word: 'फल', answer: 'qy' },
      { id: 'top-van', word: 'वन', answer: 'ou' },
      { id: 'top-tan', word: 'तन', answer: 'ru' },
      { id: 'top-nal', word: 'नल', answer: 'uy' },
      { id: 'top-pal', word: 'पल', answer: 'iy' },
      { id: 'top-dhan', word: 'धन', answer: '\\u' },
      { id: 'top-tal', word: 'तल', answer: 'ry' },
      { id: 'top-vatan', word: 'वतन', answer: 'oru' },
      { id: 'top-lat', word: 'लत', answer: 'yr' },
    ],
  },
  {
    id: 'bottom-row',
    title: 'Bottom row',
    row: 'bottom',
    description: 'Practice words formed with the bottom letter row.',
    cards: [
      { id: 'bottom-ang', word: 'अंग', answer: 'vzx' },
      { id: 'bottom-gan', word: 'गण', answer: 'x.' },
      { id: 'bottom-gandh', word: 'गंध', answer: 'xz/' },
      { id: 'bottom-band', word: 'बंद', answer: 'czn' },
      { id: 'bottom-dang', word: 'दंग', answer: 'nzx' },
      { id: 'bottom-chhand', word: 'छंद', answer: '?zn' },
      { id: 'bottom-dhab', word: 'ढब', answer: '<c' },
      { id: 'bottom-ab', word: 'अब', answer: 'vc' },
      { id: 'bottom-dab', word: 'दब', answer: 'nc' },
      { id: 'bottom-angad', word: 'अंगद', answer: 'vzxn' },
    ],
  },
]

export function getDeck(deckId: string): DeckDefinition | undefined {
  return DECK_CATALOG.find((deck) => deck.id === deckId)
}
