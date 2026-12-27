'use client'

import { stripLocale } from '@marketplace/web-kit/i18n/config'
/**
 * Adapts the site shell on full-viewport app workspaces (`/community` and
 * `/chat`): locks the outer viewport on desktop so only inner panes scroll,
 * hides the marketing footer, and leaves every other page completely unchanged.
 */
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

export function isCommunityArea(pathname: string): boolean {
  const path = stripLocale(pathname)
  return path === '/community' || path.startsWith('/community/') || path === '/chat'
}

export function isFullBleedWorkspace(pathname: string): boolean {
  const path = stripLocale(pathname)
  return path === '/community' || path === '/chat'
}

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (isFullBleedWorkspace(pathname)) {
    return (
      <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background text-foreground">
        {children}
      </div>
    )
  }
  return <div className="flex min-h-screen flex-col bg-background text-foreground">{children}</div>
}

export function SiteMain({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (isFullBleedWorkspace(pathname)) {
    return <main className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">{children}</main>
  }
  return (
    <main className="mx-auto min-h-[calc(100svh-4.5rem)] w-full max-w-5xl flex-1 px-4 py-8">
      {children}
    </main>
  )
}

export function FooterVisibility({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (isCommunityArea(pathname)) return null
  return <>{children}</>
}
