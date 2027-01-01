'use client'

import type { CommunityAttachment } from '@marketplace/shared'
/** A chat channel: messages grouped by author, then the message box. */
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import { useRef } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import type { ChatChannel, ChatMessage } from '../../../features/community/community-types'
import type { CommunityProblem } from '../../../features/community/live/community-problem'
import { useMessages } from '../../../i18n/client'
import { ChatComposer } from '../chat/chat-composer'
import { ChatMessageRow } from '../chat/chat-message-row'
import { useChatScroll } from '../chat/use-chat-scroll'
import { CommunityAuthBanner } from '../forum/community-auth-banner'
import { COLUMN, GUTTER } from './community-topbar'

const GROUP_WINDOW_MS = 5 * 60 * 1000

function isFollowup(prev: ChatMessage | undefined, curr: ChatMessage): boolean {
  if (!prev || prev.isDeleted || curr.isDeleted) return false
  if (!prev.author?.id || prev.author.id !== curr.author?.id) return false
  const delta = Date.parse(curr.createdAt) - Date.parse(prev.createdAt)
  return !Number.isNaN(delta) && delta >= 0 && delta <= GROUP_WINDOW_MS
}

export function CommunityChatPane({
  channel,
  name,
  inGroup,
  scrollKey,
  messages,
  sourceMode,
  notice,
  problem,
  loadFailed,
  hasOlder,
  loadingOlder,
  onLoadOlder,
  onTurnIntoPost,
  onSend,
}: {
  channel: ChatChannel | undefined
  /** The group or channel the message goes to. */
  name: string
  inGroup: boolean
  /** Changes when another conversation opens, so the list starts at its end. */
  scrollKey: string
  messages: readonly ChatMessage[]
  sourceMode: ApiMode
  notice: boolean
  problem: CommunityProblem | null
  loadFailed: boolean
  hasOlder: boolean
  loadingOlder: boolean
  onLoadOlder: () => void
  onTurnIntoPost: (body: string) => void
  onSend: (body: string, attachments: CommunityAttachment[]) => Promise<boolean>
}) {
  const m = useMessages().community
  const chatM = useMessages().communityChat
  const listRef = useRef<HTMLDivElement>(null)
  const scroll = useChatScroll(listRef, messages, scrollKey)

  if (!channel) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        {loadFailed ? m.loadError : m.loading}
      </p>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={listRef}
        onScroll={scroll.onScroll}
        className={`min-h-0 flex-1 overflow-y-auto ${GUTTER}`}
      >
        <div className={`${COLUMN} flex flex-col py-5`}>
          {loadFailed ? <p className="mb-4 text-sm text-danger">{m.loadError}</p> : null}
          {hasOlder ? (
            <button
              type="button"
              disabled={loadingOlder}
              onClick={onLoadOlder}
              className={buttonClasses({
                variant: 'ghost',
                size: 'sm',
                className: 'mb-4 self-center text-muted-foreground',
              })}
            >
              {loadingOlder ? m.loading : m.loadOlderMessages}
            </button>
          ) : null}
          {messages.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">{chatM.empty}</p>
          ) : (
            messages.map((msg, idx) => (
              <ChatMessageRow
                key={msg.id}
                message={msg}
                compact={isFollowup(messages[idx - 1], msg)}
                inGroup={inGroup}
                onTurnIntoPost={onTurnIntoPost}
              />
            ))
          )}
        </div>
      </div>

      <div className={`shrink-0 overflow-hidden ${GUTTER}`}>
        <div className={`${COLUMN} flex flex-col gap-3 pb-5 pt-2`}>
          {problem === 'signin' ? <CommunityAuthBanner message={chatM.signInToChat} /> : null}
          {problem && problem !== 'signin' ? (
            <p role="alert" className="text-sm text-danger">
              {m.problems[problem]}
            </p>
          ) : null}
          {notice && sourceMode === 'mock' ? (
            <p className="text-xs text-muted-foreground">{chatM.previewOnly}</p>
          ) : null}
          <ChatComposer
            key={scrollKey}
            name={name}
            sourceMode={sourceMode}
            onSend={(body, attachments) => {
              scroll.followNext()
              return onSend(body, attachments)
            }}
          />
        </div>
      </div>
    </div>
  )
}
