'use client'

import { useKitMessages } from '../i18n/locale'

/** The default text of a busy button, in the page's language. */
export function LoadingLabel() {
  return useKitMessages().processing
}
