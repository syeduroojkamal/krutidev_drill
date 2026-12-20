import { toKruti } from '@kovapdf/krutidev-unicode'
import type { DeckDefinition, KeyRow } from './types'

const rowCharacters: Record<KeyRow, string> = {
  top: 'qwertyuiop[]\\QWERTYUIOP{}|',
  home: `asdfghjkl;'ASDFGHJKL:"`,
  bottom: 'zxcvbnm,./ZXCVBNM<>?',
}

interface DeckSource {
  id: string
  title: string
  keyRows: readonly KeyRow[] | 'mixed'
  description: string
  words: readonly string[]
  cardIds?: readonly string[]
}

export function getPhysicalKeyRow(character: string): KeyRow | null {
  if (character.length !== 1) return null

  for (const [row, characters] of Object.entries(rowCharacters) as [KeyRow, string][]) {
    if (characters.includes(character)) return row
  }

  return null
}

export function isSequenceForRow(sequence: string, row: KeyRow): boolean {
  return sequence.length > 0 && [...sequence].every((character) => getPhysicalKeyRow(character) === row)
}

export function isSequenceForRows(sequence: string, rows: readonly KeyRow[]): boolean {
  return sequence.length > 0 && [...sequence].every((character) =>
    rows.some((row) => getPhysicalKeyRow(character) === row),
  )
}

export function usesKeysFromRows(sequence: string, rows: readonly KeyRow[]): boolean {
  return rows.every((row) => [...sequence].some((character) => getPhysicalKeyRow(character) === row))
}

const rowDescriptions: Record<KeyRow, string> = {
  home: 'Practice words centered on home-row keys.',
  top: 'Practice words centered on top-row keys.',
  bottom: 'Practice words centered on bottom-row keys.',
}

const deckSources: readonly DeckSource[] = [
  {
    id: 'home-row',
    title: 'Home row',
    keyRows: ['home'],
    description: rowDescriptions.home,
    cardIds: [
      'home-kaha',
      'home-raha',
      'home-saha',
      'home-kar',
      'home-har',
      'home-shak',
      'home-shar',
      'home-raas',
      'home-kaash',
      'home-saar',
    ],
    words: ['कहा', 'रहा', 'सहा', 'कर', 'हर', 'शक', 'शर', 'रास', 'काश', 'सार'],
  },
  {
    id: 'top-row',
    title: 'Top row',
    keyRows: ['top'],
    description: rowDescriptions.top,
    cardIds: [
      'top-jal',
      'top-phal',
      'top-van',
      'top-tan',
      'top-nal',
      'top-pal',
      'top-dhan',
      'top-tal',
      'top-vatan',
      'top-lat',
    ],
    words: ['जल', 'फल', 'वन', 'तन', 'नल', 'पल', 'धन', 'तल', 'वतन', 'लत'],
  },
  {
    id: 'bottom-row',
    title: 'Bottom row',
    keyRows: ['bottom'],
    description: rowDescriptions.bottom,
    cardIds: [
      'bottom-ang',
      'bottom-gan',
      'bottom-gandh',
      'bottom-band',
      'bottom-dang',
      'bottom-chhand',
      'bottom-dhab',
      'bottom-ab',
      'bottom-dab',
      'bottom-angad',
    ],
    words: ['अंग', 'गण', 'गंध', 'बंद', 'दंग', 'छंद', 'ढब', 'अब', 'दब', 'अंगद'],
  },
  {
    id: 'home-top-mix',
    title: 'Home + top mix',
    keyRows: ['home', 'top'],
    description: 'Build fluency shifting between home- and top-row keys.',
    words: ['चावल', 'नमक', 'चीनी', 'केला', 'पानी', 'चाय', 'पिता', 'राम', 'कान', 'लाल'],
  },
  {
    id: 'home-bottom-mix',
    title: 'Home + bottom mix',
    keyRows: ['home', 'bottom'],
    description: 'Build fluency shifting between home- and bottom-row keys.',
    words: ['गाय', 'बकरी', 'बंदर', 'रोटी', 'दही', 'अंडा', 'सेब', 'गोभी', 'भिंडी', 'छाछ'],
  },
  {
    id: 'animals',
    title: 'Animals',
    keyRows: 'mixed',
    description: 'Common animals you may see, talk about, or care for.',
    words: ['कुत्ता', 'बिल्ली', 'गाय', 'भैंस', 'घोड़ा', 'बकरी', 'भेड़', 'हाथी', 'शेर', 'बंदर'],
  },
  {
    id: 'food',
    title: 'Food',
    keyRows: 'mixed',
    description: 'Everyday foods and ingredients.',
    words: ['रोटी', 'चावल', 'दाल', 'सब्ज़ी', 'फल', 'दूध', 'दही', 'नमक', 'चीनी', 'अंडा'],
  },
  {
    id: 'fruits',
    title: 'Fruits',
    keyRows: 'mixed',
    description: 'Common fruits for shopping and meals.',
    words: ['आम', 'केला', 'सेब', 'अंगूर', 'संतरा', 'अमरूद', 'अनार', 'पपीता', 'नारियल', 'नाशपाती'],
  },
  {
    id: 'vegetables',
    title: 'Vegetables',
    keyRows: 'mixed',
    description: 'Common vegetables and produce.',
    words: ['आलू', 'प्याज', 'टमाटर', 'गाजर', 'गोभी', 'मटर', 'बैंगन', 'भिंडी', 'मूली', 'पालक'],
  },
  {
    id: 'drinks',
    title: 'Drinks',
    keyRows: 'mixed',
    description: 'Everyday drinks and refreshments.',
    words: ['पानी', 'चाय', 'कॉफ़ी', 'दूध', 'छाछ', 'लस्सी', 'रस', 'शरबत', 'सूप', 'काढ़ा'],
  },
  {
    id: 'family',
    title: 'Family',
    keyRows: 'mixed',
    description: 'Words for close family and relatives.',
    words: ['माँ', 'पिता', 'भाई', 'बहन', 'बेटा', 'बेटी', 'दादा', 'दादी', 'चाचा', 'चाची'],
  },
  {
    id: 'names',
    title: 'Common names',
    keyRows: 'mixed',
    description: 'Familiar first names written in Hindi.',
    words: ['राम', 'सीता', 'मोहन', 'राधा', 'अमित', 'सीमा', 'राहुल', 'पूजा', 'अजय', 'नेहा'],
  },
  {
    id: 'household',
    title: 'Household items',
    keyRows: 'mixed',
    description: 'Things commonly found around the home.',
    words: ['घर', 'दरवाज़ा', 'खिड़की', 'मेज़', 'कुर्सी', 'बिस्तर', 'चाबी', 'ताला', 'पंखा', 'झाड़ू'],
  },
  {
    id: 'clothing',
    title: 'Clothing',
    keyRows: 'mixed',
    description: 'Common clothes and things you wear.',
    words: ['कपड़ा', 'कमीज़', 'पैंट', 'साड़ी', 'जूता', 'मोज़ा', 'टोपी', 'शर्ट', 'दुपट्टा', 'स्वेटर'],
  },
  {
    id: 'body-parts',
    title: 'Body parts',
    keyRows: 'mixed',
    description: 'Everyday words for the human body.',
    words: ['सिर', 'आँख', 'कान', 'नाक', 'मुँह', 'हाथ', 'पैर', 'दाँत', 'बाल', 'पेट'],
  },
  {
    id: 'colors',
    title: 'Colors',
    keyRows: 'mixed',
    description: 'Common colors used to describe things.',
    words: ['लाल', 'नीला', 'हरा', 'पीला', 'काला', 'सफ़ेद', 'गुलाबी', 'भूरा', 'बैंगनी', 'नारंगी'],
  },
  {
    id: 'numbers',
    title: 'Numbers',
    keyRows: 'mixed',
    description: 'Hindi number words from one to ten.',
    words: ['एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस'],
  },
  {
    id: 'time',
    title: 'Time and day',
    keyRows: 'mixed',
    description: 'Common words for the day and telling time.',
    words: ['आज', 'कल', 'सुबह', 'दोपहर', 'शाम', 'रात', 'समय', 'घंटा', 'मिनट', 'दिन'],
  },
  {
    id: 'weather',
    title: 'Weather',
    keyRows: 'mixed',
    description: 'Words for everyday weather and conditions.',
    words: ['धूप', 'बारिश', 'बादल', 'हवा', 'ठंड', 'गर्मी', 'मौसम', 'आँधी', 'बिजली', 'कोहरा'],
  },
  {
    id: 'nature',
    title: 'Nature',
    keyRows: 'mixed',
    description: 'Common words for the outdoors and landscape.',
    words: ['पेड़', 'फूल', 'पत्ता', 'नदी', 'पहाड़', 'जंगल', 'मिट्टी', 'पत्थर', 'आसमान', 'समुद्र'],
  },
  {
    id: 'travel',
    title: 'Travel and transport',
    keyRows: 'mixed',
    description: 'Words for getting around and travelling.',
    words: ['बस', 'रेल', 'कार', 'साइकिल', 'रिक्शा', 'टिकट', 'स्टेशन', 'सड़क', 'यात्रा', 'सामान'],
  },
  {
    id: 'directions',
    title: 'Directions',
    keyRows: 'mixed',
    description: 'Useful words for asking and giving directions.',
    words: ['दाएँ', 'बाएँ', 'आगे', 'पीछे', 'पास', 'दूर', 'सीधा', 'ऊपर', 'नीचे', 'रास्ता'],
  },
  {
    id: 'shopping',
    title: 'Shopping',
    keyRows: 'mixed',
    description: 'Useful words for shops, prices, and buying things.',
    words: ['दुकान', 'बाज़ार', 'खरीदना', 'बेचना', 'सामान', 'कीमत', 'सस्ता', 'महँगा', 'बिल', 'थैला'],
  },
  {
    id: 'money',
    title: 'Money and banking',
    keyRows: 'mixed',
    description: 'Common words for payments and money.',
    words: ['पैसा', 'रुपये', 'सिक्का', 'नोट', 'नकद', 'बैंक', 'बचत', 'कीमत', 'भुगतान', 'खाता'],
  },
  {
    id: 'health',
    title: 'Health',
    keyRows: 'mixed',
    description: 'Useful words for common health needs.',
    words: ['डॉक्टर', 'दवा', 'दर्द', 'बुखार', 'खाँसी', 'जुकाम', 'अस्पताल', 'आराम', 'स्वास्थ्य', 'गोली'],
  },
  {
    id: 'school',
    title: 'School',
    keyRows: 'mixed',
    description: 'Words for school, lessons, and learning.',
    words: ['किताब', 'कॉपी', 'कलम', 'पेंसिल', 'कक्षा', 'शिक्षक', 'छात्र', 'पाठ', 'सवाल', 'जवाब'],
  },
  {
    id: 'work',
    title: 'Work',
    keyRows: 'mixed',
    description: 'Common words for work and the workplace.',
    words: ['काम', 'दफ्तर', 'नौकरी', 'बैठक', 'पत्र', 'फ़ोन', 'कंप्यूटर', 'फ़ाइल', 'समय', 'छुट्टी'],
  },
  {
    id: 'greetings',
    title: 'Greetings',
    keyRows: 'mixed',
    description: 'Polite greetings and useful social words.',
    words: ['नमस्ते', 'धन्यवाद', 'कृपया', 'माफ़', 'स्वागत', 'शुभकामना', 'नमस्कार', 'प्रणाम', 'अलविदा', 'बधाई'],
  },
  {
    id: 'common-verbs',
    title: 'Common verbs',
    keyRows: 'mixed',
    description: 'Useful everyday verbs in their infinitive form.',
    words: ['करना', 'जाना', 'आना', 'लेना', 'देना', 'खाना', 'पीना', 'बोलना', 'देखना', 'सुनना'],
  },
  {
    id: 'everyday-phrases',
    title: 'Everyday phrases',
    keyRows: 'mixed',
    description: 'Short phrases for common conversations.',
    words: ['सुप्रभात', 'शुभ रात्रि', 'कैसे हैं', 'क्या हाल', 'ठीक है', 'फिर मिलेंगे', 'बहुत अच्छा', 'माफ़ कीजिए', 'धन्यवाद', 'कृपया'],
  },
]

export const DECK_CATALOG: readonly DeckDefinition[] = deckSources.map((source) => ({
  id: source.id,
  title: source.title,
  keyRows: source.keyRows,
  description: source.description,
  cards: source.words.map((word, index) => ({
    id: source.cardIds?.[index] ?? `${source.id}-${String(index + 1).padStart(2, '0')}`,
    word,
    answer: toKruti(word),
  })),
}))

export function getDeck(deckId: string): DeckDefinition | undefined {
  return DECK_CATALOG.find((deck) => deck.id === deckId)
}
