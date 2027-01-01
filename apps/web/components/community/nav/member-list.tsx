'use client'

/** Who is in the open group: you once you join, then everyone who wrote in it. */
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import type { ComponentProps } from 'react'
import type { PublicAuthor } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { CloseIcon, PeopleIcon } from '../hub/community-icons'
import { CommunitySheet } from './community-sheet'

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/)
  return `${words[0]?.[0] ?? 'L'}${words.length > 1 ? (words.at(-1)?.[0] ?? '') : ''}`.toUpperCase()
}

function MemberRow({ name, role }: { name: string; role?: string }) {
  return (
    <li className="flex min-h-11 items-center gap-3 px-2.5">
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-foreground"
      >
        {initialsOf(name)}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm text-foreground">{name}</span>
      {role ? <span className="text-xs font-medium text-primary">{role}</span> : null}
    </li>
  )
}

export function MembersButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const hub = useMessages().community.hub
  return (
    <button
      type="button"
      aria-label={hub.members}
      title={hub.members}
      aria-pressed={open}
      onClick={onToggle}
      className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
        open ? 'bg-muted text-foreground' : 'text-muted-foreground'
      }`}
    >
      <PeopleIcon />
    </button>
  )
}

function MemberList({
  people,
  joined,
  onClose,
}: {
  people: readonly PublicAuthor[]
  joined: boolean
  onClose: () => void
}) {
  const m = useMessages().community
  const { user } = useNavSession()
  const others = joined
    ? people.filter(({ id, name }) => id !== user?.id && name !== m.guestAuthor)
    : people
  return (
    <aside
      aria-label={m.hub.members}
      className="flex h-full w-full flex-col overflow-y-auto px-2.5 pb-5 pt-4"
    >
      <div className="flex min-h-11 items-center justify-between pb-2 pl-2.5">
        <h2 className="text-base font-semibold text-foreground">{m.hub.members}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={m.hub.closeMembers}
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <CloseIcon />
        </button>
      </div>
      <ul className="flex flex-col">
        {joined ? <MemberRow name={user ? `${user.name} (${m.hub.you})` : m.hub.you} /> : null}
        {others.map((person) => (
          <MemberRow
            key={person.id}
            name={person.name}
            role={person.badge ? m.badges[person.badge] : undefined}
          />
        ))}
      </ul>
      <p className="px-2.5 pt-3 text-xs leading-5 text-muted-foreground">{m.hub.membersNote}</p>
    </aside>
  )
}

/** A column on a wide screen, a sheet from the right on a narrow one. */
export function MembersPanel(props: ComponentProps<typeof MemberList>) {
  const hub = useMessages().community.hub
  return (
    <>
      <div className="hidden h-full w-60 shrink-0 border-l border-border lg:block">
        <MemberList {...props} />
      </div>
      <CommunitySheet open side="right" closeLabel={hub.closeMembers} onClose={props.onClose}>
        <MemberList {...props} />
      </CommunitySheet>
    </>
  )
}
