'use client'

import { IconClose } from '@marketplace/web-kit/ui/icons'
import { type KeyboardEvent, useState } from 'react'
import { useMessages } from '../../../i18n/client'

/* Monospace tag chips inside one sharp field. Enter or comma adds a lower-case
   unique tag; Backspace on an empty input removes the last tag. */
export function TagInput({
  id,
  tags,
  onChange,
  invalid,
  describedBy,
}: {
  id: string
  tags: string[]
  onChange: (tags: string[]) => void
  invalid: boolean
  describedBy?: string
}) {
  const m = useMessages().admin.catalog
  const [draft, setDraft] = useState('')

  const add = () => {
    const tag = draft.trim().toLowerCase().slice(0, 40)
    setDraft('')
    if (tag && !tags.includes(tag) && tags.length < 12) onChange([...tags, tag])
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      add()
    } else if (event.key === 'Backspace' && !draft && tags.length) {
      onChange(tags.slice(0, -1))
    }
  }

  return (
    <div
      className={`flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border bg-card px-2 py-1.5 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring ${invalid ? 'border-danger' : 'border-border'}`}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-[4px] border border-border bg-muted py-0.5 pl-2 pr-1 font-mono text-xs text-foreground"
        >
          {tag}
          <button
            type="button"
            aria-label={m.removeTag(tag)}
            onClick={() => onChange(tags.filter((item) => item !== tag))}
            className="inline-flex size-4 items-center justify-center rounded-[3px] text-muted-foreground hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <IconClose className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        className="h-7 min-w-24 flex-1 bg-transparent px-1 text-sm text-foreground outline-none"
      />
    </div>
  )
}
