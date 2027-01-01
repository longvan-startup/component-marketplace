'use client'

/** Title row of every Community view: the menu button on phones, the title, one action.
 *  The way back and the tabs are for phones too, the open menu shows both on a wide screen. */
import type { ReactNode } from 'react'
import { useMessages } from '../../../i18n/client'
import { MenuIcon } from './community-icons'

/** The one content column. Every view lines up with it. */
export const COLUMN = 'mx-auto w-full max-w-[720px] px-4 sm:px-6'

/** Keeps the title and the scrolling list on the same column when a scrollbar shows. */
export const GUTTER = '[scrollbar-gutter:stable]'

export function CommunityTopbar({
  title,
  channel,
  isPro = false,
  onOpenDrawer,
  children,
  tabs,
  back,
}: {
  title: string
  /** The open channel of a group. */
  channel?: string
  isPro?: boolean
  onOpenDrawer: () => void
  children?: ReactNode
  tabs?: ReactNode
  back?: ReactNode
}) {
  const m = useMessages().community
  return (
    <header className={`shrink-0 overflow-hidden ${GUTTER}`}>
      <div className={`${COLUMN} pt-5 sm:pt-7`}>
        {back ? <div className="lg:hidden">{back}</div> : null}
        <div className="flex min-h-10 items-center gap-3">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label={m.hub.openMenu}
            className="-ml-2.5 grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring lg:hidden"
          >
            <MenuIcon />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-xl font-semibold tracking-tight text-foreground">
            {title}
            {isPro ? <span className="ml-2 text-sm font-medium text-primary">Pro</span> : null}
            {channel ? (
              <span className="ml-3 hidden text-base font-normal text-muted-foreground lg:inline">
                {channel}
              </span>
            ) : null}
          </h1>
          {children}
        </div>
        {tabs ? <div className="mt-2 lg:hidden">{tabs}</div> : null}
      </div>
    </header>
  )
}
