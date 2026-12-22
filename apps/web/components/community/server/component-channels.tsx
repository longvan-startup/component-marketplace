'use client'

/**
 * Channel list rendered inside a Component Server (matching Discord's channel
 * groups: From Creators -> #instructions, Support & Forum -> #support /
 * #showcase / #ideas-feedback, Quick Chat -> #quick-chat).
 */
import { useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { ChevronDownIcon, ForumIcon, HashIcon } from '../hub/community-icons'

export type ComponentChannelKey = 'guide' | 'help' | 'showcase' | 'ideas' | 'chat'

export function ComponentChannels({
  activeChannel,
  onSelect,
}: {
  activeChannel: ComponentChannelKey
  onSelect: (channel: ComponentChannelKey) => void
}) {
  const hub = useMessages().community.hub
  const [infoOpen, setInfoOpen] = useState(true)
  const [supportOpen, setSupportOpen] = useState(true)
  const [chatOpen, setChatOpen] = useState(true)

  const itemClass = (active: boolean) =>
    `flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      active
        ? 'bg-primary/14 font-semibold text-foreground'
        : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
    }`

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-2.5 py-3.5">
      <section aria-label={hub.compInfoGroup}>
        <button
          type="button"
          aria-expanded={infoOpen}
          onClick={() => setInfoOpen((v) => !v)}
          className="flex w-full cursor-pointer items-center gap-1.5 px-2 pb-1.5 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ChevronDownIcon
            className={`shrink-0 transition-transform duration-150 ${infoOpen ? '' : '-rotate-90'}`}
          />
          <span>{hub.compInfoGroup}</span>
        </button>
        {infoOpen ? (
          <ul className="flex flex-col gap-0.5">
            <li>
              <button
                type="button"
                aria-current={activeChannel === 'guide' ? 'page' : undefined}
                onClick={() => onSelect('guide')}
                className={itemClass(activeChannel === 'guide')}
              >
                <HashIcon
                  size={15}
                  className={
                    activeChannel === 'guide' ? 'shrink-0 text-primary' : 'shrink-0 opacity-70'
                  }
                />
                <span className="truncate">{hub.compChannels.guide}</span>
              </button>
            </li>
          </ul>
        ) : null}
      </section>

      <section aria-label={hub.compSupportGroup}>
        <button
          type="button"
          aria-expanded={supportOpen}
          onClick={() => setSupportOpen((v) => !v)}
          className="flex w-full cursor-pointer items-center gap-1.5 px-2 pb-1.5 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ChevronDownIcon
            className={`shrink-0 transition-transform duration-150 ${supportOpen ? '' : '-rotate-90'}`}
          />
          <span>{hub.compSupportGroup}</span>
        </button>
        {supportOpen ? (
          <ul className="flex flex-col gap-0.5">
            {(['help', 'showcase', 'ideas'] as const).map((key) => {
              const active = activeChannel === key
              return (
                <li key={key}>
                  <button
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onSelect(key)}
                    className={itemClass(active)}
                  >
                    <ForumIcon
                      size={15}
                      className={active ? 'shrink-0 text-primary' : 'shrink-0 opacity-70'}
                    />
                    <span className="truncate">{hub.compChannels[key]}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : null}
      </section>

      <section aria-label={hub.compChatGroup}>
        <button
          type="button"
          aria-expanded={chatOpen}
          onClick={() => setChatOpen((v) => !v)}
          className="flex w-full cursor-pointer items-center gap-1.5 px-2 pb-1.5 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ChevronDownIcon
            className={`shrink-0 transition-transform duration-150 ${chatOpen ? '' : '-rotate-90'}`}
          />
          <span>{hub.compChatGroup}</span>
        </button>
        {chatOpen ? (
          <ul className="flex flex-col gap-0.5">
            <li>
              <button
                type="button"
                aria-current={activeChannel === 'chat' ? 'page' : undefined}
                onClick={() => onSelect('chat')}
                className={itemClass(activeChannel === 'chat')}
              >
                <HashIcon
                  size={15}
                  className={
                    activeChannel === 'chat' ? 'shrink-0 text-primary' : 'shrink-0 opacity-70'
                  }
                />
                <span className="truncate">{hub.compChannels.chat}</span>
              </button>
            </li>
          </ul>
        ) : null}
      </section>
    </div>
  )
}
