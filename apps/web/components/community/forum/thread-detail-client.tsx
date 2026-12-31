'use client'

import { buttonClasses } from '@marketplace/web-kit/ui/button'
/** Thread detail reading UI wired to `useThreadDetail` (Reddit-style inline & standalone). */
import Link from 'next/link'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import type { ForumReply, ThreadDetail } from '../../../features/community/community-types'
import { useThreadDetail } from '../../../features/community/use-thread-detail'
import { useMessages } from '../../../i18n/client'
import { BackToForumLink, CommunityAuthBanner } from './community-auth-banner'
import { ReplyComposer } from './reply-composer'
import { ReplyItem } from './reply-item'
import { ThreadArticle } from './thread-article'

export function ThreadDetailClient({
  threadId,
  sourceMode = 'mock',
  initialThread,
  initialReplies,
  isJoined,
  onToggleJoin,
  onOpenCommunity,
  onBack,
  onThreadChange,
}: {
  threadId: string
  sourceMode?: ApiMode
  initialThread?: ThreadDetail | null
  initialReplies?: readonly ForumReply[]
  isJoined?: (slug: string) => boolean
  onToggleJoin?: (slug: string) => void
  onOpenCommunity?: (slug: string) => void
  onBack?: () => void
  /** Newer numbers of this thread, for the list behind it. */
  onThreadChange?: (thread: ThreadDetail) => void
}) {
  const m = useMessages().community
  const [replyBody, setReplyBody] = useState('')
  const [replyTarget, setReplyTarget] = useState<ForumReply | null>(null)
  const [sending, setSending] = useState(false)
  const detail = useThreadDetail({
    threadId,
    sourceMode,
    initialThread,
    initialReplies,
    guestAuthorName: m.guestAuthor,
    loadErrorLabel: m.loadError,
    problemLabels: m.problems,
  })
  const onChangeRef = useRef(onThreadChange)
  onChangeRef.current = onThreadChange
  useEffect(() => {
    if (detail.thread) onChangeRef.current?.(detail.thread)
  }, [detail.thread])

  const rootReplies = useMemo(
    () => detail.replies.filter((r) => !r.parentReplyId),
    [detail.replies],
  )

  if (detail.loading) {
    return <p className="py-12 text-center text-sm text-muted-foreground">{m.loading}</p>
  }

  if (!detail.thread) {
    return (
      <div className="flex flex-col items-start gap-4 p-6">
        <p className="text-base font-semibold text-foreground">
          {detail.errorText ?? m.threadNotFound}
        </p>
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            {m.hub.backToList}
          </button>
        ) : (
          <Link href="/community" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {m.backToForum}
          </Link>
        )}
      </div>
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    setSending(true)
    const sent = await detail.postReply(replyBody, replyTarget?.id ?? null)
    setSending(false)
    if (sent) {
      setReplyBody('')
      setReplyTarget(null)
    }
  }

  const slug = detail.thread.componentSlug
  const isLocked = detail.thread.isLocked
  const joined = slug && isJoined ? isJoined(slug) : false

  return (
    <div
      className={`mx-auto flex w-full flex-col gap-5 ${onBack ? 'max-w-3xl p-4 sm:p-6' : 'max-w-3xl pb-10'}`}
    >
      {onBack ? null : <BackToForumLink componentSlug={slug ?? undefined} />}
      {detail.authPrompt ? <CommunityAuthBanner /> : null}
      {detail.errorText ? (
        <p role="alert" className="text-xs font-medium text-rose-500">
          {detail.errorText}
        </p>
      ) : null}

      <ThreadArticle
        thread={detail.thread}
        replyCount={detail.replies.filter((r) => !r.isDeleted).length}
        upvoted={detail.upvoted}
        joined={joined}
        onUpvote={() => void detail.toggleUpvote()}
        onToggleJoin={onToggleJoin}
        onOpenCommunity={onOpenCommunity}
        onBack={onBack}
      />

      {isLocked ? (
        <p className="rounded-2xl border border-dashed border-border bg-card/50 px-4 py-3 text-sm text-muted-foreground">
          {m.lockedNotice}
        </p>
      ) : (
        <ReplyComposer
          value={replyBody}
          replyTarget={replyTarget}
          sending={sending}
          onChange={setReplyBody}
          onCancelReply={() => setReplyTarget(null)}
          onSubmit={(e) => void handleSubmit(e)}
        />
      )}

      <section aria-label={m.repliesCount(detail.replies.length)} className="flex flex-col gap-2">
        <div className="divide-y divide-border/70">
          {rootReplies.map((reply) => (
            <ReplyItem
              key={reply.id}
              reply={reply}
              allReplies={detail.replies}
              canAccept={detail.canAccept}
              isLocked={isLocked}
              acceptedReplyId={detail.thread?.acceptedReplyId}
              onReply={setReplyTarget}
              onToggleAccepted={(id) => void detail.toggleAccepted(id)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
