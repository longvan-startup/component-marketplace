'use client'

/**
 * Discord-style right Member List rail grouped by real roles (Core Team, Pro
 * Members, Members) derived strictly from currently loaded messages and threads.
 */
import Link from 'next/link'
import type { ChatMessage, ThreadSummary } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'

type AuthorItem = NonNullable<ChatMessage['author']>

function collectAuthors(
  messages: readonly ChatMessage[],
  threads: readonly ThreadSummary[],
): AuthorItem[] {
  const map = new Map<string, AuthorItem>()
  for (const msg of messages) {
    if (msg.author && !map.has(msg.author.id)) map.set(msg.author.id, msg.author)
  }
  for (const t of threads) {
    if (t.author && !map.has(t.author.id)) map.set(t.author.id, t.author)
  }
  return [...map.values()]
}

function collectComponents(
  messages: readonly ChatMessage[],
  threads: readonly ThreadSummary[],
): string[] {
  const set = new Set<string>()
  for (const msg of messages) {
    if (msg.linkedComponentSlug) set.add(msg.linkedComponentSlug)
  }
  for (const t of threads) {
    if (t.componentSlug) set.add(t.componentSlug)
  }
  return [...set].slice(0, 8)
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? 'L') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase()
}

function RoleGroup({
  title,
  members,
  badgeLabels,
}: {
  title: string
  members: readonly AuthorItem[]
  badgeLabels: Record<'core' | 'pro', string>
}) {
  if (members.length === 0) return null
  return (
    <section>
      <h2 className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title} ({members.length})
      </h2>
      <ul className="flex flex-col gap-1">
        {members.map((author) => (
          <li
            key={author.id}
            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-muted/70"
          >
            <span className="relative grid size-8 shrink-0 place-items-center rounded-full border border-border/80 bg-card font-mono text-[10px] font-semibold text-foreground">
              {initialsOf(author.name)}
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card bg-emerald-500"
              />
            </span>
            <span className="min-w-0 flex-1 truncate font-medium text-foreground">
              {author.name}
            </span>
            {author.badge ? (
              <span className="shrink-0 rounded bg-primary/14 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-primary">
                {badgeLabels[author.badge]}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function CommunityInfoRail({
  messages,
  threads,
}: {
  messages: readonly ChatMessage[]
  threads: readonly ThreadSummary[]
}) {
  const m = useMessages().community
  const all = collectAuthors(messages, threads)
  const core = all.filter((a) => a.badge === 'core')
  const pro = all.filter((a) => a.badge === 'pro')
  const others = all.filter((a) => !a.badge)
  const components = collectComponents(messages, threads)

  return (
    <aside
      aria-label={m.hub.toggleInfo}
      className="flex h-full w-full flex-col gap-5 overflow-y-auto border-l border-border/80 bg-muted/30 p-3.5"
    >
      <RoleGroup title={m.hub.roleCore} members={core} badgeLabels={m.badges} />
      <RoleGroup title={m.hub.rolePro} members={pro} badgeLabels={m.badges} />
      <RoleGroup title={m.hub.roleMembers} members={others} badgeLabels={m.badges} />

      <section className="rounded-xl border border-border/75 bg-card/80 p-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-foreground">
          {m.hub.guideHeading}
        </h2>
        <ul className="mt-2 flex flex-col gap-1.5 text-xs leading-5 text-muted-foreground">
          <li>{m.hub.guideChat}</li>
          <li>{m.hub.guideForum}</li>
        </ul>
      </section>

      {components.length > 0 ? (
        <section>
          <h2 className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {m.hub.componentsHeading}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {components.map((slug) => (
              <Link
                key={slug}
                href={`/components?open=${encodeURIComponent(slug)}`}
                className="rounded-md border border-border/80 bg-card px-2 py-1 font-mono text-[11px] text-foreground/85 transition-colors hover:border-primary/45 hover:text-primary"
              >
                {slug}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </aside>
  )
}
