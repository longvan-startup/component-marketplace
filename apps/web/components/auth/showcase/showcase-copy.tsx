'use client'

import { stripLocale } from '@marketplace/web-kit/i18n/config'
import { usePathname } from 'next/navigation'
import { useMessages } from '../../../i18n/client'
import { RouteFade } from '../route-fade'

/* The headline under the showcase cards. The showcase itself stays mounted across
   the auth pages, so only this text changes with the route. */
const PAGES = {
  '/login': 'login',
  '/forgot-password': 'forgot',
  '/reset-password': 'reset',
  '/register': 'register',
} as const

export function ShowcaseCopy() {
  const path = stripLocale(usePathname())
  const page = path in PAGES ? PAGES[path as keyof typeof PAGES] : 'register'
  const copy = useMessages().auth.showcase[page]
  return (
    <RouteFade className="flex w-[420px] max-w-full flex-col items-center gap-3 px-4 text-center text-white">
      <p className="text-3xl font-bold">{copy.title}</p>
      <p className="max-w-[380px] text-[15px] opacity-60">{copy.subtitle}</p>
    </RouteFade>
  )
}
