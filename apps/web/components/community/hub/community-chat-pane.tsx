'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
/**
 * Discord-style live text channel stream inside the Community Hub: welcome
 * header, author-grouped messages, auth notice, and docked bottom composer.
 */
import { type FormEvent, useEffect, useRef, useState } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import type { ChatChannel, ChatMessage } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { ChatMessageRow } from '../chat/chat-message-row'
import { CommunityAuthBanner } from '../forum/community-auth-banner'
import { ForumIcon, HashIcon, SendIcon } from './community-icons'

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
  authPrompt,
  loadFailed,
  onSend,
  onSwitchToForum,
}: {
  channel: ChatChannel | undefined
  componentName?: string
  messages: readonly ChatMessage[]
  sourceMode: ApiMode
  notice: boolean
  authPrompt: boolean
  loadFailed: boolean
  onSend: (body: string) => Promise<boolean>
  onSwitchToForum: () => void
}) {
  const m = useMessages().community
  const chatM = useMessages().communityChat
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const prevCountRef = useRef(messages.length)

  useGsapScope(listRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  const activeChannelId = channel?.id ?? ''
  const count = messages.length
  useEffect(() => {
    const prev = prevCountRef.current
    prevCountRef.current = count
    if (!activeChannelId || count === 0) return
    const el = listRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
    if (count > prev && gsapRef.current) {
      const last = el.querySelector<HTMLElement>('[data-chat-seq]:last-of-type')
      if (last) {
        gsapRef.current.fromTo(
          last,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.26, ease: 'back.out(1.6)', clearProps: 'transform' },
        )
      }
    }
  }, [count, activeChannelId])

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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (await onSend(draft)) setDraft('')
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={listRef} className="flex flex-1 flex-col overflow-y-auto px-3 py-4 sm:px-5">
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

      {authPrompt ? (
        <div className="px-3 pb-2 sm:px-4">
          <CommunityAuthBanner message={chatM.signInToChat} />
        </div>
      ) : null}

      {notice && sourceMode === 'mock' ? (
        <p className="border-t border-border/60 bg-muted/45 px-4 py-1.5 text-[11px] text-muted-foreground">
          {chatM.autoReply}
        </p>
      ) : null}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="shrink-0 border-t border-border/80 bg-card/65 p-3.5 shadow-[0_-10px_24px_-20px_rgba(0,0,0,0.4)] sm:px-5"
      >
        <div className="flex items-center gap-2 rounded-2xl border border-border/85 bg-background px-3.5 py-1.5 shadow-xs transition-colors focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring/35">
          <input
            type="text"
            maxLength={2000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={chatM.placeholder(label)}
            aria-label={chatM.placeholder(label)}
            className="h-9 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="submit"
            data-chat-send=""
            disabled={draft.trim().length === 0}
            aria-label={chatM.send}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SendIcon size={14} />
            <span className="hidden sm:inline">{chatM.send}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
