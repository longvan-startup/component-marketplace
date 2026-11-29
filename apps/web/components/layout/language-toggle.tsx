'use client'

/**
 * Vietnamese / English switch: a pill whose thumb slides to the chosen language.
 * The choice is a cookie; the page is then re-read in place (see i18n/switch.ts).
 */
import { useRouter } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'
import { useLocale, useMessages } from '../../i18n/client'
import { LOCALE_COOKIE, LOCALE_COOKIE_AGE, LOCALES, type Locale } from '../../i18n/config'
import { switchLanguage } from '../../i18n/switch'
import { tweenTo } from '../../lib/gsap'

const SLIDE_S = 0.22

export function LanguageToggle({ className = '' }: { className?: string }) {
  const router = useRouter()
  const locale = useLocale()
  const label = useMessages().layout.language
  const thumbRef = useRef<HTMLSpanElement>(null)
  const busy = useRef(false)

  // If this switch survives the language change, the classes now place the thumb.
  // biome-ignore lint/correctness/useExhaustiveDependencies: locale is the trigger.
  useLayoutEffect(() => {
    busy.current = false
    if (thumbRef.current) tweenTo(thumbRef.current, { x: 0, duration: 0 })
  }, [locale])

  function choose(next: Locale) {
    if (next === locale || busy.current) return
    busy.current = true
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not in every supported browser.
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_AGE}; samesite=lax`
    const thumb = thumbRef.current
    if (thumb) {
      const x = (LOCALES.indexOf(next) - LOCALES.indexOf(locale)) * thumb.offsetWidth
      tweenTo(thumb, { x, duration: SLIDE_S, ease: 'power2.inOut' })
    }
    // Let the thumb arrive before the page is held for the cross-fade.
    window.setTimeout(() => switchLanguage(next, () => router.refresh()), SLIDE_S * 1000)
  }

  return (
    <fieldset
      className={`relative inline-flex h-8 shrink-0 items-center rounded-badge bg-muted p-0.5 ${className}`}
    >
      <legend className="sr-only">{label}</legend>
      <span
        ref={thumbRef}
        aria-hidden="true"
        className={`absolute inset-y-0.5 w-9 rounded-badge bg-card shadow-sm ${locale === 'en' ? 'left-[calc(0.125rem+2.25rem)]' : 'left-0.5'}`}
      />
      {LOCALES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={option === locale}
          onClick={() => choose(option)}
          className={`relative inline-flex h-7 w-9 items-center justify-center rounded-badge text-xs font-semibold uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${option === locale ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          {option}
        </button>
      ))}
    </fieldset>
  )
}
