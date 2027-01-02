import { defaultLocale, isLocale, type Locale } from './config'
import messages from './admin-messages.json'

const catalog: Record<string, string[]> = messages
const index = { de: 0, fr: 1, it: 2 } as const

export function adminText(source: string, language: string = defaultLocale): string {
  const code = isLocale(language) ? language : defaultLocale
  if (code === 'es') return source
  const key = source.trim().replace(/\s+/g, ' ')
  const translation = Object.hasOwn(catalog, key) ? catalog[key][index[code]] : undefined
  return translation ? source.replace(source.trim(), () => translation) : source
}

export function adminLabel(source: string): Record<Locale, string> {
  return { es: source, de: adminText(source, 'de'), fr: adminText(source, 'fr'), it: adminText(source, 'it') }
}
