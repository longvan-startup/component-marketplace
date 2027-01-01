'use client'

/** Tags of the post. Enter or a comma adds one, Backspace on an empty field takes the last back. */
import { FORUM_LIMITS } from '@marketplace/shared'
import { useState } from 'react'
import { useMessages } from '../../../i18n/client'

export function TagField({
  tags,
  onAdd,
  onRemove,
}: {
  tags: readonly string[]
  onAdd: (tag: string) => void
  onRemove: (tag: string) => void
}) {
  const c = useMessages().community.composer
  const [text, setText] = useState('')
  const commit = (value: string) => {
    onAdd(value)
    setText('')
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 text-sm">
      {tags.map((tag) => (
        <button
          key={tag}
          type="button"
          onClick={() => onRemove(tag)}
          aria-label={c.removeTag(tag)}
          className="min-h-9 cursor-pointer text-foreground hover:line-through focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          #{tag}
        </button>
      ))}
      {tags.length < FORUM_LIMITS.maxThreadTags ? (
        <input
          type="text"
          value={text}
          maxLength={FORUM_LIMITS.maxTagLength}
          placeholder={c.addTag}
          aria-label={c.addTag}
          onChange={(e) => {
            const value = e.target.value
            if (value.endsWith(',')) commit(value.slice(0, -1))
            else setText(value)
          }}
          onBlur={() => commit(text)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Enter') {
              e.preventDefault()
              commit(text)
            }
            const last = tags.at(-1)
            if (e.key === 'Backspace' && text === '' && last) onRemove(last)
          }}
          className="h-9 min-w-24 flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
      ) : null}
    </div>
  )
}
