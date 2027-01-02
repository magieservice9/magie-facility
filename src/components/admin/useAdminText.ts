'use client'

import { useTranslation } from '@payloadcms/ui'
import { useCallback } from 'react'
import { adminText } from '@/i18n/admin'

export function useAdminText() {
  const { i18n } = useTranslation()
  return useCallback((source: string) => adminText(source, i18n.language), [i18n.language])
}
