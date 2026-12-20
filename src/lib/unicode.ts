import { toUnicode } from '@kovapdf/krutidev-unicode'

export function convertKrutiDevToUnicode(text: string): string {
  return toUnicode(text, { keepEnglish: false })
}
