'use client'

import { useTranslation } from '@payloadcms/ui'
import { adminText } from '@/i18n/admin'
import { locales, localeLabels, isLocale } from '@/i18n/config'

export default function AdminLanguage() {
  const { i18n, switchLanguage } = useTranslation()
  return (
    <label style={{ display: 'grid', gap: 4, fontSize: 13, marginBlock: 12 }}>
      {adminText('Idioma del panel', i18n.language)}
      <select style={{ padding: '6px 10px', borderRadius: 8, color: '#14333b', background: '#fff', width: '100%' }}
        value={i18n.language} onChange={event => {
          const language = event.target.value
          if (isLocale(language)) void switchLanguage?.(language)
        }}>
        {locales.map(code => <option key={code} value={code}>{localeLabels[code]}</option>)}
      </select>
    </label>
  )
}
