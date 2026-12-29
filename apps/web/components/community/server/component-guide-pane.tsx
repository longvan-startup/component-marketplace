'use client'

import { TIER_LABEL } from '@marketplace/web-kit/catalog/labels'
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
/**
 * Signature Luva UI `# instructions` view inside a Component Group: opens with
 * a live interactive miniature `CatalogStage` hero banner of the component,
 * followed by a 1-click CLI install strip and tactile channel jump cards.
 */
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import {
  browserApiUrl,
  CLI_DEFAULT_API_URL,
  freeInstallCommand,
  proInstallCommand,
} from '../../../features/catalog/registry-install-command'
import { useMessages } from '../../../i18n/client'
import { CatalogStage } from '../../catalog/gallery/catalog-stage'
import { ForumIcon, HashIcon } from '../hub/community-icons'

export function ComponentGuidePane({
  component,
  joined,
  onToggleJoin,
  onJumpChannel,
}: {
  component: CatalogItem
  joined: boolean
  onToggleJoin: () => void
  onJumpChannel: (channel: 'help' | 'showcase' | 'ideas' | 'chat') => void
}) {
  const m = useMessages()
  const c = m.community
  const hub = c.hub
  const [copied, setCopied] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const summary = m.catalog.componentCopy[component.slug]?.summary ?? component.summary
  const [apiUrl, setApiUrl] = useState(CLI_DEFAULT_API_URL)
  useEffect(() => setApiUrl(browserApiUrl(window.location.origin)), [])
  const installCmd =
    component.accessTier === 'pro'
      ? proInstallCommand(component.slug)
      : freeInstallCommand({ apiUrl, ...component })

  useGsapScope(rootRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  useEffect(() => {
    const gsap = gsapRef.current
    const root = rootRef.current
    if (!gsap || !root || !component.slug) return
    const items = root.querySelectorAll<HTMLElement>('[data-guide-anim]')
    if (!items.length) return
    gsap.fromTo(
      items,
      { opacity: 0, y: 14, scale: 0.985 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.38,
        stagger: 0.06,
        ease: 'power3.out',
        overwrite: 'auto',
        clearProps: 'transform',
      },
    )
  }, [component.slug])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(installCmd)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div ref={rootRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-7">
      <article className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-6">
        <header
          data-guide-anim=""
          className="relative overflow-hidden rounded-2xl border border-border/85 bg-zinc-950 shadow-[0_18px_40px_-22px_rgba(0,0,0,0.65)]"
        >
          <div className="relative h-48 w-full sm:h-56">
            <CatalogStage item={component} inset="flush" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/65 to-zinc-950/15"
            />
            <div className="absolute inset-x-5 bottom-5 z-10 flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-white/15 bg-zinc-950/80 px-2 py-0.5 font-mono text-[10.5px] text-zinc-200">
                    c/{component.slug}
                  </span>
                  <span className="rounded-md border border-white/15 bg-zinc-950/80 px-2 py-0.5 font-mono text-[10.5px] text-zinc-300">
                    v{component.latestVersion}
                  </span>
                  {component.accessTier ? (
                    <span className="rounded-md bg-violet-600/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                      {TIER_LABEL[component.accessTier]}
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-[26px]">
                  {component.name}
                </h2>
                <p className="mt-1 max-w-xl text-sm leading-6 text-zinc-200/90">{summary}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-pressed={joined}
                  onClick={onToggleJoin}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    joined
                      ? 'border border-white/25 bg-zinc-900/90 text-white hover:border-rose-400/60 hover:text-rose-300'
                      : 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90'
                  }`}
                >
                  {joined ? hub.joinedAction : hub.joinAction}
                </button>
                <Link
                  href={`/components?open=${encodeURIComponent(component.slug)}`}
                  className="rounded-full border border-white/20 bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {hub.openInStudio}
                </Link>
              </div>
            </div>
          </div>
        </header>

        <section data-guide-anim="" className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {hub.guideInstallTitle}
          </h3>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-border/85 bg-card px-4 py-3 shadow-xs">
            <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs text-foreground sm:text-[13px]">
              {installCmd}
            </code>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="shrink-0 cursor-pointer rounded-lg border border-border/80 bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copied ? hub.copiedLabel : hub.copyLabel}
            </button>
          </div>
        </section>

        <section data-guide-anim="" className="flex flex-col gap-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {hub.guideChannelsTitle}
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {(
              [
                { key: 'help', text: hub.guideStepHelp, icon: 'forum' },
                { key: 'showcase', text: hub.guideStepShowcase, icon: 'forum' },
                { key: 'chat', text: hub.guideStepChat, icon: 'hash' },
              ] as const
            ).map((entry) => (
              <button
                key={entry.key}
                type="button"
                onClick={() => onJumpChannel(entry.key)}
                className="group flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-border/80 bg-card/85 p-3.5 text-left transition-[border-color,background-color,transform] duration-150 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/14 px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                  {entry.icon === 'hash' ? <HashIcon size={12} /> : <ForumIcon size={12} />}
                  <span>{hub.compChannels[entry.key]}</span>
                </span>
                <p className="text-xs leading-5 text-muted-foreground group-hover:text-foreground">
                  {entry.text}
                </p>
              </button>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-border/75 pt-4">
          <Link
            href={`/community/new?component=${encodeURIComponent(component.slug)}`}
            className={buttonClasses({ variant: 'primary', size: 'sm' })}
          >
            {hub.postInComponent(component.slug)}
          </Link>
        </div>
      </article>
    </div>
  )
}
