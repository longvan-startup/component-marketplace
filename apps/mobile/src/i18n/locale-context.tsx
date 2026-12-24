import { createContext, type ReactNode, useContext, useMemo, useState } from 'react'

import { type Locale, type TranslationKey, translate } from './dictionary'

interface LocaleContextValue {
  locale: Locale
  setLocale: (next: Locale) => void
  t: (key: TranslationKey) => string
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function LocaleProvider({
  children,
  initialLocale = 'vi',
  onChange,
}: {
  children: ReactNode
  initialLocale?: Locale
  onChange?: (next: Locale) => void
}) {
  const [locale, setLocale] = useState<Locale>(initialLocale)

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale: (next) => {
        setLocale(next)
        onChange?.(next)
      },
      t: (key) => translate(locale, key),
    }),
    [locale, onChange],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext)
  if (!ctx) {
    throw new Error('useLocale must be used inside LocaleProvider')
  }
  return ctx
}
