'use client'

/**
 * Vietnamese / English switch: a pill whose thumb springs smoothly to the
 * chosen language while a frosted veil swaps the route cleanly without flicker
 * (see i18n/switch.ts).
 */
import { useRouter } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'
import { useLocale, useMessages } from '../../i18n/client'
import { LOCALE_COOKIE, LOCALE_COOKIE_AGE, LOCALES, type Locale } from '../../i18n/config'
import { switchLanguage } from '../../i18n/switch'
import { tweenTo } from '../../lib/gsap'

const SLIDE_S = 0.24

export function LanguageToggle({
  className = '',
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  const router = useRouter()
  const locale = useLocale()
  const label = useMessages().layout.language
  const thumbRef = useRef<HTMLSpanElement>(null)
  const busy = useRef(false)

  // Reset thumb offset once React commits the new locale position.
  // biome-ignore lint/correctness/useExhaustiveDependencies: locale is the trigger.
  useLayoutEffect(() => {
    busy.current = false
    if (thumbRef.current) tweenTo(thumbRef.current, { x: 0, scaleX: 1, duration: 0 })
  }, [locale])

  function choose(next: Locale) {
    if (next === locale || busy.current) return
    busy.current = true
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not in every supported browser.
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_AGE}; samesite=lax`

    const thumb = thumbRef.current
    if (thumb) {
      const x = (LOCALES.indexOf(next) - LOCALES.indexOf(locale)) * thumb.offsetWidth
      tweenTo(thumb, {
        x,
        scaleX: 1.12,
        duration: SLIDE_S * 0.55,
        ease: 'power2.out',
        onComplete: () => {
          tweenTo(thumb, { scaleX: 1, duration: SLIDE_S * 0.45, ease: 'back.out(2)' })
        },
      })
    }

    void switchLanguage(next, () => router.refresh()).finally(() => {
      busy.current = false
    })
  }

  return (
    <fieldset
      className={`relative inline-flex shrink-0 items-center rounded-badge ${
        compact ? 'h-8 bg-transparent p-0' : 'h-8 bg-muted p-0.5'
      } ${className}`}
    >
      <legend className="sr-only">{label}</legend>
      <span
        ref={thumbRef}
        aria-hidden="true"
        className={`absolute rounded-badge bg-card shadow-xs ${
          compact
            ? `inset-y-0.5 w-7 ${locale === 'en' ? 'left-7' : 'left-0'}`
            : `inset-y-0.5 w-9 ${locale === 'en' ? 'left-[calc(0.125rem+2.25rem)]' : 'left-0.5'}`
        }`}
      />
      {LOCALES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={option === locale}
          onClick={() => choose(option)}
          className={`relative inline-flex items-center justify-center rounded-badge font-semibold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95] ${
            compact ? 'h-7 w-7 text-[11px]' : 'h-7 w-9 text-xs'
          } ${option === locale ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          {option}
        </button>
      ))}
    </fieldset>
  )
}
