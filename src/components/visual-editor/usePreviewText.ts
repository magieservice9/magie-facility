'use client'

import { adminText } from '@/i18n/admin'
import { usePageVisual } from './PageVisualContext'

// The preview is rendered outside Payload and can show a different content locale.
export function usePreviewText() {
  const language = usePageVisual()?.language
  return (source: string) => adminText(source, language)
}
