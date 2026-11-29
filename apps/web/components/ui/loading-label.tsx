'use client'

import { useMessages } from '../../i18n/client'

/** The default text of a busy button, in the page's language. */
export function LoadingLabel() {
  return useMessages().common.processing
}
