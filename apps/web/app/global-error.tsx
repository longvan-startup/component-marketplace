'use client'

import {
  DEFAULT_LOCALE,
  hasLocale,
  LOCALE_COOKIE,
  type Locale,
} from '@marketplace/web-kit/i18n/config'
import { useEffect, useState } from 'react'
import { messagesFor } from '../i18n/messages'

/* Last line of defence: replaces the root layout when the layout itself fails,
   so it cannot use the layout's styles or fonts. Keep it self-contained. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE)
  const m = messagesFor(locale).common

  useEffect(() => {
    console.error(error)
  }, [error])

  // This page replaces the root layout, so it reads the language cookie itself.
  useEffect(() => {
    const saved = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`))?.[1] ?? ''
    if (hasLocale(saved)) setLocale(saved)
  }, [])

  return (
    <html lang={locale}>
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          padding: 24,
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          background: '#fafafa',
          color: '#18181b',
        }}
      >
        <h1 style={{ fontSize: 28, margin: 0 }}>{m.errorTitle}</h1>
        <p style={{ margin: 0, color: '#52525b' }}>{m.globalErrorBody}</p>
        <button
          type="button"
          onClick={reset}
          style={{
            height: 48,
            padding: '0 24px',
            borderRadius: 9999,
            border: 0,
            background: '#7c3aed',
            color: '#ffffff',
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          {m.retry}
        </button>
      </body>
    </html>
  )
}
