'use client'

/**
 * Writes a post without leaving the page: one sheet to type on, like a note, rather
 * than a form. The topic changes the question the sheet asks.
 */
import { FORUM_LIMITS } from '@marketplace/shared'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { ThreadSummary } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { useModalLifecycle } from '../../effects/use-modal-lifecycle'
import { CommunityAuthBanner } from '../forum/community-auth-banner'
import { CloseIcon } from '../hub/community-icons'
import { PicturePreviews } from '../media/picture-previews'
import type { TextField } from '../media/type-into'
import { pastePictures, WritingTools } from '../media/writing-tools'
import { AttachedComponent, ComponentList } from './component-attach'
import { TagField } from './tag-field'
import { TopicDock } from './topic-dock'
import type { ComposeStart } from './topics'
import { useCompose } from './use-compose'

export function ComposeDialog({
  sourceMode,
  items,
  start,
  onPublished,
  onClose,
}: {
  sourceMode: ApiMode
  items: readonly CatalogItem[]
  start: ComposeStart
  onPublished: (thread: ThreadSummary) => void
  /** Keep this function the same between renders, or the dialog opens again. */
  onClose: () => void
}) {
  const m = useMessages().community
  const c = m.composer
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  /** The box written in last: that is where an emoji goes. */
  const fieldRef = useRef<TextField>(null)
  const [picking, setPicking] = useState(false)
  const requestClose = useModalLifecycle(dialogRef, panelRef, onClose)
  const post = useCompose({ sourceMode, start, guestName: m.guestAuthor, onPublished })
  const attached = items.find((item) => item.slug === post.componentSlug)

  const keepDraftRef = useRef(post.keepDraft)
  keepDraftRef.current = post.keepDraft
  useEffect(() => {
    titleRef.current?.focus()
    return () => keepDraftRef.current()
  }, [])

  const started = post.title.trim() !== '' || post.body.trim() !== ''
  const missing =
    post.titleMissing > 0
      ? c.titleMissing(post.titleMissing)
      : post.bodyMissing > 0
        ? c.bodyMissing(post.bodyMissing)
        : null

  return (
    <dialog
      ref={dialogRef}
      aria-label={c.title}
      className="m-auto max-h-none w-[min(640px,100vw)] max-w-none overflow-visible bg-transparent p-0 text-foreground backdrop:bg-black/60 max-sm:mb-0"
    >
      <div
        ref={panelRef}
        className="flex max-h-[min(720px,92dvh)] flex-col overflow-hidden rounded-t-2xl border border-border bg-background shadow-2xl sm:rounded-2xl"
      >
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault()
            void post.publish()
          }}
          onPaste={(e) => pastePictures(e, post.pictures)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex items-center gap-2 px-3 pt-3 sm:px-4">
            <TopicDock value={post.topic} onChange={post.setTopic} />
            <button
              type="button"
              onClick={requestClose}
              aria-label={c.close}
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 pb-4 pt-5 sm:px-7">
            <input
              ref={titleRef}
              type="text"
              maxLength={160}
              onFocus={(e) => {
                fieldRef.current = e.currentTarget
              }}
              value={post.title}
              onChange={(e) => post.setTitle(e.target.value)}
              placeholder={c.ask[post.topic]}
              aria-label={c.titleLabel}
              className="w-full shrink-0 bg-transparent text-2xl font-semibold tracking-tight text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <textarea
              maxLength={FORUM_LIMITS.maxThreadBodyLength}
              onFocus={(e) => {
                fieldRef.current = e.currentTarget
              }}
              value={post.body}
              onChange={(e) => post.setBody(e.target.value)}
              placeholder={c.tell[post.topic]}
              aria-label={c.bodyLabel}
              className="min-h-40 w-full shrink-0 resize-none bg-transparent text-base leading-7 text-foreground [field-sizing:content] placeholder:text-muted-foreground focus:outline-none"
            />
            <PicturePreviews pictures={post.pictures} />
            {attached ? (
              <AttachedComponent item={attached} onRemove={() => post.setComponentSlug('')} />
            ) : picking ? (
              <ComponentList
                items={items}
                onPick={(slug) => {
                  post.setComponentSlug(slug)
                  setPicking(false)
                }}
              />
            ) : null}
            <TagField tags={post.tags} onAdd={post.addTag} onRemove={post.removeTag} />
            {post.problem === 'signin' ? <CommunityAuthBanner /> : null}
            {post.problem && post.problem !== 'signin' ? (
              <p role="alert" className="text-sm text-danger">
                {m.problems[post.problem]}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-4 py-3 sm:px-5">
            <WritingTools pictures={post.pictures} fieldRef={fieldRef} />
            {attached ? null : (
              <button
                type="button"
                aria-expanded={picking}
                onClick={() => setPicking((open) => !open)}
                className={buttonClasses({ variant: 'ghost', size: 'sm', className: 'px-2' })}
              >
                {c.attach}
              </button>
            )}
            <p
              aria-live="polite"
              className="min-w-0 flex-1 text-right text-xs leading-4 text-muted-foreground max-sm:-order-1 max-sm:basis-full max-sm:text-left max-sm:empty:hidden"
            >
              {started ? missing : null}
            </p>
            <button
              type="submit"
              disabled={post.sending || post.pictures.sending || missing !== null}
              className={buttonClasses({ size: 'sm', className: 'ml-auto' })}
            >
              {post.sending ? m.sending : c.submit}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
