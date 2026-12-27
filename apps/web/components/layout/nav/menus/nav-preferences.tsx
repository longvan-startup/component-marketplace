'use client'

import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_AGE,
  LOCALES,
  type Locale,
} from '@marketplace/web-kit/i18n/config'
import { useKitMessages, useLocale } from '@marketplace/web-kit/i18n/locale'
import { switchLanguage } from '@marketplace/web-kit/i18n/switch'
import {
  currentTheme,
  restoreTheme,
  subscribeTheme,
  type Theme,
} from '@marketplace/web-kit/theme/theme'
import { switchTheme } from '@marketplace/web-kit/theme/theme-transition'
/**
 * Compact inline Theme and Language preference rows shared by the desktop
 * split-CTA dropdown, UserMenu, and MobileMenuPanel. Ambient sound lives
 * directly on the Navbar's 3-bar equalizer button so nothing is duplicated.
 */
import { useRouter } from 'next/navigation'
import { type MouseEvent, useLayoutEffect, useSyncExternalStore } from 'react'
import { useMessages } from '../../../../i18n/client'

const serverTheme = (): Theme => 'light'
const SEGMENT_BTN =
  'grid h-7 w-8 cursor-pointer place-items-center rounded-badge transition-[background-color,color,transform] duration-150 active:scale-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function NavPreferences({ onAction }: { onAction?: () => void }) {
  const router = useRouter()
  const locale = useLocale()
  const m = useMessages().layout
  const kit = useKitMessages()
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme)

  useLayoutEffect(() => {
    restoreTheme()
  }, [])

  const pickTheme = (next: Theme, event: MouseEvent<HTMLButtonElement>) => {
    if (next === theme) return
    const box = event.currentTarget.getBoundingClientRect()
    void switchTheme(next, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
  }

  const pickLocale = (next: Locale) => {
    if (next === locale) return
    // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store API is not universal.
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_AGE}; samesite=lax`
    onAction?.()
    void switchLanguage(next, () => router.refresh())
  }

  return (
    <div className="flex flex-col gap-2 px-3 py-2">
      <div data-dd-item="" className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{m.themeLabel}</span>
        <div className="inline-flex items-center gap-0.5 rounded-badge border border-border/80 bg-muted/70 p-0.5">
          <button
            type="button"
            aria-label={kit.toLight}
            aria-pressed={theme === 'light'}
            onClick={(e) => pickTheme('light', e)}
            className={`${SEGMENT_BTN} ${
              theme === 'light'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
              <path
                d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <button
            type="button"
            aria-label={kit.toDark}
            aria-pressed={theme === 'dark'}
            onClick={(e) => pickTheme('dark', e)}
            className={`${SEGMENT_BTN} ${
              theme === 'dark'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div data-dd-item="" className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{kit.language}</span>
        <div className="inline-flex items-center gap-0.5 rounded-badge border border-border/80 bg-muted/70 p-0.5">
          {LOCALES.map((code) => (
            <button
              key={code}
              type="button"
              lang={code}
              aria-pressed={locale === code}
              onClick={() => pickLocale(code)}
              className={`${SEGMENT_BTN} font-mono text-[11px] font-semibold uppercase ${
                locale === code
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
