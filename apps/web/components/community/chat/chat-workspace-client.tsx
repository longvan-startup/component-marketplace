'use client'

/**
 * Interactive Community Live Chat workspace (/chat). Keeps channels and seq-sorted
 * messages strictly aligned with RFC-01 while offering a responsive channel rail
 * (sidebar on desktop, pill strip on mobile) and instant local preview sending.
 */
import Link from 'next/link'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import {
  appendChatMessage,
  type CommunityState,
  createInitialCommunityState,
  listChatChannels,
  loadCommunityState,
  messagesForChannel,
  saveCommunityState,
} from '../../../features/community/community-store'
import { useMessages } from '../../../i18n/client'
import { buttonClasses } from '../../ui/button'
import { CommunityHeader } from '../forum/community-header'
import { ChatMessageRow } from './chat-message-row'

export function ChatWorkspaceClient() {
  const forumM = useMessages().community
  const chatM = useMessages().communityChat
  const channels = useMemo(() => listChatChannels(), [])
  const [state, setState] = useState<CommunityState>(() => createInitialCommunityState())
  const [activeId, setActiveId] = useState<string>(() => channels[0]?.id ?? '')
  const [draft, setDraft] = useState('')
  const [notice, setNotice] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setState(loadCommunityState())
  }, [])

  const activeChannel = useMemo(
    () => channels.find((c) => c.id === activeId) ?? channels[0],
    [channels, activeId],
  )
  const messages = useMemo(
    () => (activeChannel ? messagesForChannel(state.messages, activeChannel.id) : []),
    [state.messages, activeChannel],
  )

  const messageCount = messages.length
  useEffect(() => {
    if (messageCount === 0) return
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messageCount])

  const handleSend = (e: FormEvent) => {
    e.preventDefault()
    if (!activeChannel || !draft.trim()) return
    setState((prev) => {
      const { state: next } = appendChatMessage(prev, {
        channelId: activeChannel.id,
        body: draft,
        author: { id: '10000000-0000-4000-8000-000000000099', name: forumM.guestAuthor },
      })
      saveCommunityState(next)
      return next
    })
    setDraft('')
    setNotice(true)
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      <CommunityHeader
        mode="chat"
        eyebrow={chatM.eyebrow}
        title={chatM.title}
        subtitle={chatM.subtitle}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[240px_1fr]">
        <aside aria-label={chatM.channelsLabel} className="flex flex-col gap-2">
          <p className="hidden font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground lg:block">
            {chatM.channelsLabel}
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {channels.map((ch) => {
              const active = ch.id === activeChannel?.id
              return (
                <button
                  key={ch.id}
                  type="button"
                  data-chat-channel={ch.slug}
                  aria-pressed={active}
                  onClick={() => {
                    setActiveId(ch.id)
                    setNotice(false)
                  }}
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

        {activeChannel ? (
          <section
            aria-label={activeChannel.displayName}
            className="flex min-h-[460px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card"
          >
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-4 py-3.5">
              <div className="flex min-w-0 flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <h2 className="font-mono text-sm font-semibold text-foreground sm:text-base">
                    {activeChannel.displayName}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 font-mono text-[10.5px] font-medium text-emerald-700 dark:text-emerald-300">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
                    {chatM.onlineCount(activeChannel.onlineCount)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {chatM.channelDescriptions[activeChannel.slug]}
                </p>
              </div>
              <Link
                href="/community/new"
                className="shrink-0 rounded-full border border-border/80 bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary"
              >
                {chatM.promoteToForum}
              </Link>
            </header>

            <div ref={listRef} className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-3">
              {messages.map((msg) => (
                <ChatMessageRow key={msg.id} message={msg} />
              ))}
            </div>

            {notice ? (
              <p className="border-t border-border/60 bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
                {chatM.autoReply}
              </p>
            ) : null}

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-border/80 bg-background/70 p-3"
            >
              <input
                type="text"
                maxLength={2000}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={chatM.placeholder(activeChannel.displayName)}
                aria-label={chatM.placeholder(activeChannel.displayName)}
                className="h-10 min-w-0 flex-1 rounded-full border border-border/80 bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="submit"
                data-chat-send=""
                className={buttonClasses({ variant: 'primary', size: 'sm' })}
              >
                {chatM.send}
              </button>
            </form>
          </section>
        ) : null}
      </div>
    </div>
  )
}
