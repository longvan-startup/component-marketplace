'use client'

import { buttonClasses } from '@marketplace/web-kit/ui/button'
/**
 * Shared editorial header for /community and /chat. Uses the signature Luva UI
 * mono-violet eyebrow kicker, a clean Forum / Live Chat segmented switcher,
 * primary New Thread CTA, and live/mock connection status pill.
 */
import Link from 'next/link'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import type { ChatSocketStatus } from '../../../features/community/chat-socket'
import { useMessages } from '../../../i18n/client'

export function CommunityHeader({
  mode,
  sourceMode = 'mock',
  wsStatus,
  eyebrow,
  title,
  subtitle,
}: {
  mode: 'forum' | 'chat'
  sourceMode?: ApiMode
  wsStatus?: ChatSocketStatus
  eyebrow: string
  title: string
  subtitle: string
}) {
  const m = useMessages().community
  const chatM = useMessages().communityChat

  const statusText =
    sourceMode === 'mock'
      ? m.mockBadge
      : mode === 'chat' && wsStatus
        ? wsStatus === 'connected'
          ? chatM.wsConnected
          : wsStatus === 'reconnecting'
            ? chatM.wsReconnecting
            : wsStatus === 'connecting'
              ? chatM.wsConnecting
              : chatM.wsOffline
        : m.liveBadge

  const dotTone =
    sourceMode === 'mock'
      ? 'bg-primary'
      : wsStatus === 'reconnecting' || wsStatus === 'connecting'
        ? 'bg-amber-500'
        : wsStatus === 'offline'
          ? 'bg-muted-foreground'
          : 'bg-emerald-500'

  return (
    <header className="flex flex-col gap-5 border-b border-border/80 pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-primary">
            {eyebrow}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <nav
            aria-label={m.tabForum}
            className="inline-flex rounded-full border border-border/80 bg-muted/60 p-1"
          >
            <Link
              href="/community"
              aria-current={mode === 'forum' ? 'page' : undefined}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                mode === 'forum'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {m.tabForum}
            </Link>
            <Link
              href="/chat"
              aria-current={mode === 'chat' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                mode === 'chat'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
              {m.tabChat}
            </Link>
          </nav>

          <Link href="/community/new" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
            {m.newThread}
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span
          data-community-status={sourceMode}
          className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/50 px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
        >
          <span aria-hidden="true" className={`size-1.5 rounded-full ${dotTone}`} />
          {statusText}
        </span>
      </div>
    </header>
  )
}
