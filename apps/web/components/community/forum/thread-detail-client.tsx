'use client'

import { buttonClasses } from '@marketplace/web-kit/ui/button'
/** A post with its replies, inside the feed or on its own page. */
import Link from 'next/link'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { ForumReply, ThreadDetail } from '../../../features/community/community-types'
import { usePictures } from '../../../features/community/media/use-pictures'
import { useJoinedComponents } from '../../../features/community/use-joined-components'
import { useThreadDetail } from '../../../features/community/use-thread-detail'
import { useMessages } from '../../../i18n/client'
import { groupName } from '../server/group-name'
import { JoinButton } from '../server/join-button'
import { BackButton, BackToForumLink, CommunityAuthBanner } from './community-auth-banner'
import { ReplyComposer } from './reply-composer'
import { ReplyItem } from './reply-item'
import { ThreadArticle } from './thread-article'

export function ThreadDetailClient({
  threadId,
  sourceMode = 'mock',
  initialThread,
  initialReplies,
  items,
  onOpenGroup,
  onBack,
  onThreadChange,
}: {
  threadId: string
  sourceMode?: ApiMode
  initialThread?: ThreadDetail | null
  initialReplies?: readonly ForumReply[]
  /** Gives the component of the post its name and picture. */
  items: readonly CatalogItem[]
  onOpenGroup?: (slug: string) => void
  onBack?: () => void
  /** Newer numbers of this thread, for the list behind it. */
  onThreadChange?: (thread: ThreadDetail) => void
}) {
  const m = useMessages().community
  const { isJoined, toggleJoin } = useJoinedComponents()
  const [replyBody, setReplyBody] = useState('')
  const [replyTarget, setReplyTarget] = useState<ForumReply | null>(null)
  const [sending, setSending] = useState(false)
  const pictures = usePictures(sourceMode)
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
      <div className="flex flex-col items-start gap-4 py-6">
        <p className="text-sm text-foreground">{detail.errorText ?? m.threadNotFound}</p>
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            {m.backToFeed}
          </button>
        ) : (
          <Link href="/community" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {m.backToFeed}
          </Link>
        )}
      </div>
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending || pictures.sending) return
    setSending(true)
    const sent = await detail.postReply(replyBody, replyTarget?.id ?? null, pictures.attachments)
    setSending(false)
    if (sent) {
      setReplyBody('')
      pictures.clear()
      setReplyTarget(null)
    }
  }

  const slug = detail.thread.componentSlug
  const isLocked = detail.thread.isLocked

  const replyCount = detail.replies.filter((r) => !r.isDeleted).length

  return (
    <div className={onBack ? 'flex flex-col' : 'mx-auto flex w-full max-w-[720px] flex-col pb-10'}>
      <div className="flex items-center justify-between gap-4 pb-4">
        {onBack ? <BackButton label={m.backToFeed} onClick={onBack} /> : <BackToForumLink />}
        {slug ? (
          <JoinButton
            joined={isJoined(slug)}
            group={groupName(slug, items)}
            onToggle={() => toggleJoin(slug)}
          />
        ) : null}
      </div>
      {detail.authPrompt ? (
        <div className="pb-4">
          <CommunityAuthBanner />
        </div>
      ) : null}
      {detail.errorText ? (
        <p role="alert" className="pb-4 text-sm text-danger">
          {detail.errorText}
        </p>
      ) : null}

      <ThreadArticle
        thread={detail.thread}
        reaction={detail.reaction}
        items={items}
        onReact={(kind) => void detail.react(kind)}
        onOpenGroup={onOpenGroup}
      />

      <section aria-labelledby="thread-replies" className="mt-6 border-t border-border pt-6">
        <h2 id="thread-replies" className="pb-3 text-base font-semibold text-foreground">
          {m.repliesCount(replyCount)}
        </h2>
        {isLocked ? (
          <p className="text-sm text-muted-foreground">{m.lockedNotice}</p>
        ) : (
          <ReplyComposer
            value={replyBody}
            pictures={pictures}
            replyTarget={replyTarget}
            sending={sending}
            onChange={setReplyBody}
            onCancelReply={() => setReplyTarget(null)}
            onSubmit={(e) => void handleSubmit(e)}
          />
        )}
        <div className="divide-y divide-border">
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
