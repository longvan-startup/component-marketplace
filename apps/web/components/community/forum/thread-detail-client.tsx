'use client'

/**
 * Thread detail reading view with upvote toggle, nested reply tree (depth <= 4),
 * accepted-answer toggling for Q&A threads, and live reply composer.
 */
import Link from 'next/link'
import { type FormEvent, useEffect, useMemo, useState } from 'react'
import {
  addReply,
  type CommunityState,
  createInitialCommunityState,
  loadCommunityState,
  saveCommunityState,
  setAcceptedReply,
  toggleThreadUpvote,
} from '../../../features/community/community-store'
import type { ForumReply } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { buttonClasses } from '../../ui/button'
import { ReplyItem } from './reply-item'
import { ThreadArticle } from './thread-article'

export function ThreadDetailClient({ threadId }: { threadId: string }) {
  const m = useMessages().community
  const [state, setState] = useState<CommunityState>(() => createInitialCommunityState())
  const [replyBody, setReplyBody] = useState('')
  const [replyTarget, setReplyTarget] = useState<ForumReply | null>(null)

  useEffect(() => {
    setState(loadCommunityState())
  }, [])

  const thread = useMemo(
    () => state.threads.find((t) => t.id === threadId || t.slug === threadId) ?? null,
    [state.threads, threadId],
  )
  const replies = useMemo(
    () => (thread ? state.replies.filter((r) => r.threadId === thread.id) : []),
    [state.replies, thread],
  )
  const rootReplies = useMemo(() => replies.filter((r) => !r.parentReplyId), [replies])

  if (!thread) {
    return (
      <div className="flex flex-col items-start gap-4 py-12">
        <p className="text-lg font-semibold text-foreground">{m.threadNotFound}</p>
        <Link href="/community" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          {m.backToForum}
        </Link>
      </div>
    )
  }

  const handleUpvote = () => {
    setState((prev) => {
      const next = toggleThreadUpvote(prev, thread.id)
      saveCommunityState(next)
      return next
    })
  }

  const handleToggleAccepted = (replyId: string) => {
    setState((prev) => {
      const next = setAcceptedReply(prev, thread.id, replyId)
      saveCommunityState(next)
      return next
    })
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!replyBody.trim()) return
    setState((prev) => {
      const { state: next } = addReply(prev, {
        threadId: thread.id,
        parentReplyId: replyTarget?.id ?? null,
        body: replyBody,
        author: { id: '10000000-0000-4000-8000-000000000099', name: m.guestAuthor },
      })
      saveCommunityState(next)
      return next
    })
    setReplyBody('')
    setReplyTarget(null)
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-10">
      <Link
        href="/community"
        className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        >
          <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {m.backToForum}
      </Link>

      <ThreadArticle
        thread={thread}
        upvoted={state.upvotedIds.includes(thread.id)}
        onUpvote={handleUpvote}
      />

      <section aria-label={m.repliesCount(replies.length)} className="flex flex-col gap-2">
        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-primary">
          {m.repliesCount(replies.length)}
        </h2>
        <div className="divide-y divide-border/70">
          {rootReplies.map((reply) => (
            <ReplyItem
              key={reply.id}
              reply={reply}
              allReplies={replies}
              isQuestion={thread.threadType === 'question'}
              acceptedReplyId={thread.acceptedReplyId}
              onReply={setReplyTarget}
              onToggleAccepted={handleToggleAccepted}
            />
          ))}
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4"
      >
        {replyTarget ? (
          <div className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
            <span>{m.replyingTo(replyTarget.author?.name ?? m.deletedAuthor)}</span>
            <button
              type="button"
              onClick={() => setReplyTarget(null)}
              className="cursor-pointer font-medium text-primary hover:underline"
            >
              {m.cancelReply}
            </button>
          </div>
        ) : null}
        <textarea
          rows={3}
          value={replyBody}
          onChange={(e) => setReplyBody(e.target.value)}
          placeholder={m.replyPlaceholder}
          aria-label={m.replyPlaceholder}
          className="w-full resize-y rounded-xl border border-border/80 bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <div className="flex justify-end">
          <button type="submit" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
            {m.postReply}
          </button>
        </div>
      </form>
    </div>
  )
}
