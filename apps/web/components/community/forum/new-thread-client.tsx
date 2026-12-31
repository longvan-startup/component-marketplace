'use client'

import { FORUM_LIMITS } from '@marketplace/shared'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
/**
 * Thread composer for /community/new. Publishes to `POST /community/threads`
 * in live mode (showing inline sign-in guidance on 401) or local mock storage.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useEffect, useState } from 'react'
import type { ApiMode } from '../../../features/catalog/catalog-source'
import { createForumThreadLive, parseTagInput } from '../../../features/community/community-api'
import {
  addThread,
  loadCommunityState,
  saveCommunityState,
} from '../../../features/community/community-store'
import {
  FORUM_CATEGORIES,
  type ForumCategorySlug,
} from '../../../features/community/community-types'
import { communityProblem } from '../../../features/community/live/community-problem'
import {
  clearThreadDraft,
  readThreadDraft,
  saveThreadDraft,
} from '../../../features/community/live/thread-draft'
import { useMessages } from '../../../i18n/client'
import { ComponentPicker } from '../server/component-picker'
import { CategoryPicker } from './category-picker'
import { BackToForumLink, CommunityAuthBanner } from './community-auth-banner'

const FIELD =
  'rounded-xl border border-border/80 bg-card text-sm font-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function NewThreadClient({
  sourceMode = 'mock',
  componentOptions,
  initialComponent = '',
  initialCategory = '',
  initialBody = '',
}: {
  sourceMode?: ApiMode
  componentOptions: readonly { slug: string; name: string }[]
  initialComponent?: string
  initialCategory?: string
  initialBody?: string
}) {
  const m = useMessages().community
  const router = useRouter()
  const validCat = FORUM_CATEGORIES.find((c) => !c.modOnly && c.slug === initialCategory)?.slug
  const [category, setCategory] = useState<ForumCategorySlug>(validCat ?? 'help')
  const [componentSlug, setComponentSlug] = useState(initialComponent)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState(initialBody)
  const [tagsRaw, setTagsRaw] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [authPrompt, setAuthPrompt] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Signing in leaves this page, so what was written comes back afterwards.
  useEffect(() => {
    const draft = readThreadDraft()
    if (!draft || initialBody) return
    setCategory(draft.category)
    setComponentSlug(draft.componentSlug)
    setTitle(draft.title)
    setBody(draft.body)
    setTagsRaw(draft.tagsRaw)
  }, [initialBody])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 8) return setError(m.composer.errorTitle)
    if (body.trim().length < 20) return setError(m.composer.errorBody)
    const tags = parseTagInput(tagsRaw)
    const { maxThreadTags, maxTagLength } = FORUM_LIMITS
    if (tags.length > maxThreadTags || tags.some((tag) => tag.length > maxTagLength)) {
      return setError(m.composer.errorTags)
    }
    setError(null)
    setAuthPrompt(false)

    if (sourceMode === 'mock') {
      const { state: next, thread } = addThread(loadCommunityState(), {
        title,
        body,
        categorySlug: category,
        componentSlug: componentSlug || null,
        tags,
        author: { id: '10000000-0000-4000-8000-000000000099', name: m.guestAuthor },
      })
      saveCommunityState(next)
      return router.push(`/community/threads/${thread.id}`)
    }

    setSubmitting(true)
    try {
      const created = await createForumThreadLive({
        title: title.trim(),
        body: body.trim(),
        categorySlug: category,
        componentSlug: componentSlug || null,
        tags,
      })
      clearThreadDraft()
      router.push(`/community/threads/${created.id}`)
    } catch (err) {
      const problem = communityProblem(err)
      if (problem === 'signin') {
        saveThreadDraft({ category, componentSlug, title, body, tagsRaw })
        setAuthPrompt(true)
      } else setError(m.problems[problem])
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 pb-10">
      <BackToForumLink componentSlug={initialComponent || undefined} />
      <header className="flex flex-col gap-1.5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-primary">
          {m.composer.eyebrow}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{m.composer.title}</h1>
        <p className="text-sm text-muted-foreground">{m.composer.subtitle}</p>
      </header>
      {authPrompt ? <CommunityAuthBanner /> : null}

      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-5">
        <CategoryPicker value={category} onChange={setCategory} />

        <div className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          <span>{m.composer.componentLabel}</span>
          <ComponentPicker
            options={componentOptions}
            value={componentSlug}
            onChange={setComponentSlug}
          />
        </div>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          {m.composer.titleLabel}
          <input
            type="text"
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={m.composer.titlePlaceholder}
            className={`h-11 px-3.5 ${FIELD}`}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          {m.composer.bodyLabel}
          <textarea
            rows={6}
            maxLength={FORUM_LIMITS.maxThreadBodyLength}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={m.composer.bodyPlaceholder}
            className={`resize-y p-3.5 leading-6 ${FIELD}`}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          {m.composer.tagsLabel}
          <input
            type="text"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder={m.composer.tagsPlaceholder}
            className={`h-10 px-3.5 font-mono text-xs ${FIELD}`}
          />
        </label>

        {error ? (
          <p role="alert" className="text-xs font-medium text-rose-500">
            {error}
          </p>
        ) : null}

        <div className="flex items-center justify-end gap-3 pt-1">
          <Link href="/community" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {m.cancelReply}
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className={buttonClasses({ variant: 'primary', size: 'sm' })}
          >
            {m.composer.submit}
          </button>
        </div>
      </form>
    </div>
  )
}
