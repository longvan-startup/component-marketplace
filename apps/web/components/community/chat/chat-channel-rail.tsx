'use client'

/** Responsive channel rail for /chat (vertical sidebar on desktop, pill bar on mobile). */
import type { ChatChannel } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'

export function ChatChannelRail({
  channels,
  activeId,
  onSelect,
}: {
  channels: readonly ChatChannel[]
  activeId: string
  onSelect: (channelId: string) => void
}) {
  const chatM = useMessages().communityChat

  return (
    <aside aria-label={chatM.channelsLabel} className="flex flex-col gap-2">
      <p className="hidden font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground lg:block">
        {chatM.channelsLabel}
      </p>
      <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {channels.map((ch) => {
          const active = ch.id === activeId
          return (
            <button
              key={ch.id}
              type="button"
              data-chat-channel={ch.slug}
              aria-pressed={active}
              onClick={() => onSelect(ch.id)}
              className={`flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors sm:text-sm ${
                active
                  ? 'border-primary/45 bg-primary/12 text-primary'
                  : 'border-border/80 bg-card text-muted-foreground hover:border-border hover:text-foreground'
              }`}
            >
              <span className="font-mono">{ch.displayName}</span>
              <span className="font-mono text-[10.5px] opacity-75">{ch.onlineCount}</span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
