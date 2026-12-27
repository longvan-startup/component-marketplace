'use client'

/** The language of the page for Client Components. Each app adds its own messages on top. */
import { createContext, type ReactNode, useContext, useLayoutEffect } from 'react'
import type { Locale } from './config'
import { kitMessages } from './messages'
import { localeShown } from './switch'

const LocaleContext = createContext<Locale | null>(null)

/**
 * Makes the language of the current route available to Client Components.
 *
 * @param props.locale - The language of the `app/[lang]` route being shown.
 * @param props.children - The subtree that reads it.
 * @returns The context provider.
 */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  // Lets a language switch know the new text is on screen.
  useLayoutEffect(() => {
    localeShown(locale)
  }, [locale])
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

/**
 * @returns The language being shown.
 * @throws Error when no LocaleProvider is above the component.
 */
export function useLocale(): Locale {
  const locale = useContext(LocaleContext)
  if (!locale) throw new Error('useLocale must be used inside LocaleProvider')
  return locale
}

/**
 * @returns The text used inside the kit, in the language being shown.
 * @throws Error when no LocaleProvider is above the component.
 */
export function useKitMessages() {
  return kitMessages[useLocale()]
}
