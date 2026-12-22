'use client'

/**
 * Thread composer for /community/new. Automatically enforces RFC-01 category ->
 * threadType mapping, optional component slug linking, and minimum character
 * validation before redirecting to the newly created thread.
 */
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import {
  addThread,
  loadCommunityState,
  saveCommunityState,
} from '../../../features/community/community-store'
import {
  FORUM_CATEGORIES,
  type ForumCategorySlug,
} from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { buttonClasses } from '../../ui/button'

export function NewThreadClient({
  componentOptions,
  initialComponent = '',
}: {
  componentOptions: readonly { slug: string; name: string }[]
  initialComponent?: string
}) {
  const m = useMessages().community
  const router = useRouter()
  const [category, setCategory] = useState<ForumCategorySlug>('help')
  const [componentSlug, setComponentSlug] = useState(initialComponent)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tagsRaw, setTagsRaw] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 8) {
      setError(m.composer.errorTitle)
      return
    }
    if (body.trim().length < 20) {
      setError(m.composer.errorBody)
      return
    }
    setError(null)
    const current = loadCommunityState()
    const tags = tagsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const { state: next, thread } = addThread(current, {
      title,
      body,
      categorySlug: category,
      componentSlug: componentSlug || null,
      tags,
      author: { id: '10000000-0000-4000-8000-000000000099', name: m.guestAuthor },
    })
    saveCommunityState(next)
    router.push(`/community/threads/${thread.id}`)
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 pb-10">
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

      <header className="flex flex-col gap-1.5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-primary">
          {m.composer.eyebrow}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{m.composer.title}</h1>
        <p className="text-sm text-muted-foreground">{m.composer.subtitle}</p>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs font-semibold text-foreground">
            {m.composer.categoryLabel}
          </legend>
          <div className="flex flex-wrap gap-2">
            {FORUM_CATEGORIES.filter((c) => !c.modOnly).map((cat) => (
              <button
                key={cat.slug}
                type="button"
                aria-pressed={category === cat.slug}
                onClick={() => setCategory(cat.slug)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  category === cat.slug
                    ? 'border-primary/50 bg-primary/14 text-primary'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                {m.categories[cat.slug]}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          {m.composer.componentLabel}
          <select
            value={componentSlug}
            onChange={(e) => setComponentSlug(e.target.value)}
            className="h-10 rounded-xl border border-border/80 bg-card px-3 text-sm font-normal text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">{m.composer.componentNone}</option>
            {componentOptions.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name} ({item.slug})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          {m.composer.titleLabel}
          <input
            type="text"
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={m.composer.titlePlaceholder}
            className="h-11 rounded-xl border border-border/80 bg-card px-3.5 text-sm font-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          {m.composer.bodyLabel}
          <textarea
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={m.composer.bodyPlaceholder}
            className="resize-y rounded-xl border border-border/80 bg-card p-3.5 text-sm font-normal leading-6 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
          {m.composer.tagsLabel}
          <input
            type="text"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder={m.composer.tagsPlaceholder}
            className="h-10 rounded-xl border border-border/80 bg-card px-3.5 font-mono text-xs font-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
          <button type="submit" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
            {m.composer.submit}
          </button>
        </div>
      </form>
    </div>
  )
}
