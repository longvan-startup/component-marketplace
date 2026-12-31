'use client'

/**
 * Discord-style live text channel stream inside the Community Hub: welcome
 * header, author-grouped messages, auth notice, and docked bottom composer.
 */
import { useRef } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import type { ChatChannel, ChatMessage } from '../../../features/community/community-types'
import type { CommunityProblem } from '../../../features/community/live/community-problem'
import { useMessages } from '../../../i18n/client'
import { ChatComposer } from '../chat/chat-composer'
import { ChatMessageRow } from '../chat/chat-message-row'
import { useChatScroll } from '../chat/use-chat-scroll'
import { CommunityAuthBanner } from '../forum/community-auth-banner'
import { ForumIcon, HashIcon } from './community-icons'

const GROUP_WINDOW_MS = 5 * 60 * 1000

function isCompactFollowup(prev: ChatMessage | undefined, curr: ChatMessage): boolean {
  if (!prev || prev.isDeleted || curr.isDeleted) return false
  if (!prev.author?.id || prev.author.id !== curr.author?.id) return false
  const delta = Date.parse(curr.createdAt) - Date.parse(prev.createdAt)
  return !Number.isNaN(delta) && delta >= 0 && delta <= GROUP_WINDOW_MS
}

export function CommunityChatPane({
  channel,
  componentName,
  messages,
  sourceMode,
  notice,
  problem,
  loadFailed,
  hasOlder,
  loadingOlder,
  onLoadOlder,
  onSend,
  onSwitchToForum,
}: {
  channel: ChatChannel | undefined
  componentName?: string
  messages: readonly ChatMessage[]
  sourceMode: ApiMode
  notice: boolean
  problem: CommunityProblem | null
  loadFailed: boolean
  hasOlder: boolean
  loadingOlder: boolean
  onLoadOlder: () => void
  onSend: (body: string) => Promise<boolean>
  onSwitchToForum: () => void
}) {
  const m = useMessages().community
  const chatM = useMessages().communityChat
  const listRef = useRef<HTMLDivElement>(null)
  const scroll = useChatScroll(listRef, messages, `${channel?.id ?? ''}|${componentName ?? ''}`)

  if (!channel) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
        {loadFailed ? m.loadError : m.loading}
      </div>
    )
  }

  const label = componentName
    ? `#${m.hub.compChannels.chat}`
    : `#${m.hub.channelNames[channel.slug] ?? channel.slug}`
  const description = componentName
    ? m.hub.compChannelDesc.chat(componentName)
    : (chatM.channelDescriptions[channel.slug] ?? '')

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={listRef}
        onScroll={scroll.onScroll}
        className="flex flex-1 flex-col overflow-y-auto px-3 py-4 sm:px-5"
      >
        <section className="mb-5 border-b border-border/75 pb-5">
          <div className="mb-3 grid size-12 place-items-center rounded-2xl bg-primary/14 text-primary">
            <HashIcon size={24} />
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {m.hub.welcomeChatTitle(label)}
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{m.hub.welcomeChatTip}</span>
            <button
              type="button"
              onClick={onSwitchToForum}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border/80 bg-card px-2.5 py-1 font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ForumIcon size={13} />
              <span>{m.hub.switchToForum}</span>
            </button>
          </div>
        </section>

        {loadFailed ? <p className="mb-3 text-sm text-rose-500">{m.loadError}</p> : null}

        {hasOlder ? (
          <button
            type="button"
            disabled={loadingOlder}
            onClick={onLoadOlder}
            className="mx-auto mb-3 inline-flex min-h-9 cursor-pointer items-center rounded-xl border border-border/80 bg-card px-4 text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {loadingOlder ? m.loading : m.loadOlderMessages}
          </button>
        ) : null}

        <div className="flex flex-col">
          {messages.length === 0 && componentName ? (
            <p className="rounded-xl border border-dashed border-border/80 bg-card/60 px-4 py-6 text-center text-sm text-muted-foreground">
              {m.hub.emptyCompChat(componentName)}
            </p>
          ) : (
            messages.map((msg, idx) => (
              <ChatMessageRow
                key={msg.id}
                message={msg}
                compact={isCompactFollowup(messages[idx - 1], msg)}
              />
            ))
          )}
        </div>
      </div>

      {problem === 'signin' ? (
        <div className="px-3 pb-2 sm:px-4">
          <CommunityAuthBanner message={chatM.signInToChat} />
        </div>
      ) : null}

      {problem && problem !== 'signin' ? (
        <p role="alert" className="px-4 pb-2 text-sm text-danger sm:px-5">
          {m.problems[problem]}
        </p>
      ) : null}

      {notice && sourceMode === 'mock' ? (
        <p className="border-t border-border/60 bg-muted/45 px-4 py-1.5 text-[11px] text-muted-foreground">
          {chatM.autoReply}
        </p>
      ) : null}

      <ChatComposer
        key={label}
        label={label}
        onSend={(body) => {
          scroll.followNext()
          return onSend(body)
        }}
      />
    </div>
  )
}
