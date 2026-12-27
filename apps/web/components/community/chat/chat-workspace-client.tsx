'use client'

import { buttonClasses } from '@marketplace/web-kit/ui/button'
/** Interactive Community Live Chat workspace (/chat) wired to `useChatWorkspace`. */
import Link from 'next/link'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import type { ChatChannel, ChatMessage } from '../../../features/community/community-types'
import { useChatWorkspace } from '../../../features/community/use-chat-workspace'
import { useMessages } from '../../../i18n/client'
import { CommunityAuthBanner } from '../forum/community-auth-banner'
import { CommunityHeader } from '../forum/community-header'
import { ChatChannelRail } from './chat-channel-rail'
import { ChatMessageRow } from './chat-message-row'

export function ChatWorkspaceClient({
  sourceMode = 'mock',
  initialChannels,
  initialMessages,
}: {
  sourceMode?: ApiMode
  initialChannels?: readonly ChatChannel[]
  initialMessages?: readonly ChatMessage[]
}) {
  const forumM = useMessages().community
  const chatM = useMessages().communityChat
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const {
    channels,
    activeChannel,
    messages,
    wsStatus,
    notice,
    authPrompt,
    loadFailed,
    selectChannel,
    sendMessage,
  } = useChatWorkspace({
    sourceMode,
    initialChannels,
    initialMessages,
    guestAuthorName: forumM.guestAuthor,
  })

  const messageCount = messages.length
  useEffect(() => {
    if (messageCount === 0) return
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messageCount])

  const handleSend = async (e: FormEvent) => {
    e.preventDefault()
    if (await sendMessage(draft)) setDraft('')
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      <CommunityHeader
        mode="chat"
        sourceMode={sourceMode}
        wsStatus={sourceMode === 'live' ? wsStatus : undefined}
        eyebrow={chatM.eyebrow}
        title={chatM.title}
        subtitle={chatM.subtitle}
      />
      {authPrompt ? <CommunityAuthBanner message={chatM.signInToChat} /> : null}
      {loadFailed ? <p className="text-sm text-muted-foreground">{forumM.loadError}</p> : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[240px_1fr]">
        <ChatChannelRail
          channels={channels}
          activeId={activeChannel?.id ?? ''}
          onSelect={selectChannel}
        />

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

            {notice && sourceMode === 'mock' ? (
              <p className="border-t border-border/60 bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
                {chatM.autoReply}
              </p>
            ) : null}

            <form
              onSubmit={(e) => void handleSend(e)}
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
