'use client'

import { type KeyboardEvent, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { IconClose } from '../../ui/icons'

/* Tags as chips inside one field. Enter or a comma adds the typed tag
   (lower-cased, no repeats); Backspace in the empty field removes the last.
   New chips pop in. */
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
      className={`flex min-h-10 flex-wrap items-center gap-1.5 rounded-[10px] border bg-card px-2 py-1.5 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring ${invalid ? 'border-danger' : 'border-border'}`}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full bg-primary/12 py-0.5 pl-2.5 pr-1 text-xs font-medium text-primary transition-[opacity,scale] duration-300 motion-safe:starting:scale-50 motion-safe:starting:opacity-0"
        >
          {tag}
          <button
            type="button"
            aria-label={m.removeTag(tag)}
            onClick={() => onChange(tags.filter((item) => item !== tag))}
            className="inline-flex size-5 items-center justify-center rounded-full hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
