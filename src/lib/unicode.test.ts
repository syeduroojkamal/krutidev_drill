import { describe, expect, it } from 'vitest'
import { convertKrutiDevToUnicode } from './unicode'

describe('Kruti Dev Unicode preview conversion', () => {
  it('converts Kruti Dev 010 text to Unicode Hindi', () => {
    expect(convertKrutiDevToUnicode('dgk')).toBe('कहा')
    expect(convertKrutiDevToUnicode('esjk uke jke gSA')).toBe('मेरा नाम राम है।')
  })

  it('converts all input as Kruti Dev rather than keeping ASCII words as English', () => {
    expect(convertKrutiDevToUnicode('Word')).not.toBe('Word')
  })

  it('preserves empty input', () => {
    expect(convertKrutiDevToUnicode('')).toBe('')
  })
})
