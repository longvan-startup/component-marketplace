'use client'

/**
 * Top channel header bar inside the Community Hub main stage: displays mobile
 * channel drawer trigger, active channel title & topic, new-thread shortcut,
 * and right info-rail toggle.
 */
import { useMessages } from '../../../i18n/client'
import { ForumIcon, HashIcon, InfoIcon, MenuIcon } from './community-icons'

export function CommunityTopbar({
  kind,
  title,
  description,
  onlineCount,
  showInfoToggle = true,
  desktopInfoOpen,
  mobileInfoOpen,
  onOpenDrawer,
  onToggleDesktopInfo,
  onToggleMobileInfo,
}: {
  kind: 'chat' | 'forum'
  title: string
  description: string
  onlineCount?: number
  showInfoToggle?: boolean
  desktopInfoOpen: boolean
  mobileInfoOpen: boolean
  onOpenDrawer: () => void
  onToggleDesktopInfo: () => void
  onToggleMobileInfo: () => void
}) {
  const m = useMessages().community
  const chatM = useMessages().communityChat

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/80 bg-card/60 px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label={m.hub.openChannels}
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <MenuIcon />
        </button>

        <span aria-hidden="true" className="shrink-0 text-primary">
          {kind === 'chat' ? <HashIcon size={18} /> : <ForumIcon size={18} />}
        </span>

        <h1 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
          {title}
        </h1>

        {kind === 'chat' && typeof onlineCount === 'number' && onlineCount > 0 ? (
          <span className="hidden shrink-0 items-center gap-1 rounded-md bg-emerald-500/12 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300 sm:inline-flex">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
            {chatM.onlineCount(onlineCount)}
          </span>
        ) : null}

        <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-border md:block" />
        <p className="hidden min-w-0 truncate text-xs text-muted-foreground md:block">
          {description}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {showInfoToggle ? (
          <>
            <button
              type="button"
              aria-pressed={desktopInfoOpen}
              aria-label={m.hub.toggleInfo}
              title={m.hub.toggleInfo}
              onClick={onToggleDesktopInfo}
              className={`hidden size-9 shrink-0 cursor-pointer place-items-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:grid ${
                desktopInfoOpen
                  ? 'border-primary/45 bg-primary/14 text-primary'
                  : 'border-border/80 bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              <InfoIcon />
            </button>

            <button
              type="button"
              aria-pressed={mobileInfoOpen}
              aria-label={m.hub.toggleInfo}
              title={m.hub.toggleInfo}
              onClick={onToggleMobileInfo}
              className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:hidden ${
                mobileInfoOpen
                  ? 'border-primary/45 bg-primary/14 text-primary'
                  : 'border-border/80 bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              <InfoIcon />
            </button>
          </>
        ) : null}
      </div>
    </header>
  )
}
