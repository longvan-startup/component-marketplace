'use client'

/** The messages for Client Components. Server Components use ./server instead. */
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { type Messages, messagesFor } from './messages'

/**
 * @returns Every UI message in the language being shown.
 * @throws Error when no LocaleProvider is above the component.
 */
export function useMessages(): Messages {
  return messagesFor(useLocale())
}
