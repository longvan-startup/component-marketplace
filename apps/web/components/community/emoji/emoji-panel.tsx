'use client'

/** The emoji picker: search on top, the ones used last, then every group with its tab. */
import { type Emoji, readEmojiGroups, searchEmoji } from '@marketplace/shared/emoji'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { useMemo, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { addRecentEmoji, readRecentEmoji, saveRecentEmoji } from './recent-emoji'

const hasMouse = () => window.matchMedia('(hover: hover)').matches

export default function EmojiPanel({ onPick }: { onPick: (char: string) => void }) {
  const m = useMessages().community.writing
  const locale = useLocale()
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [recent, setRecent] = useState(readRecentEmoji)
  const [tab, setTab] = useState('faces')
  const groups = useMemo(() => readEmojiGroups(locale), [locale])
  const found = useMemo(() => searchEmoji(groups, query), [groups, query])
  const used = useMemo(() => {
    const byChar = new Map(groups.flatMap(({ emoji }) => emoji).map((item) => [item.char, item]))
    return recent.flatMap((char) => byChar.get(char) ?? [])
  }, [groups, recent])
  const searching = query.trim() !== ''

  const pick = (char: string) => {
    onPick(char)
    const next = addRecentEmoji(recent, char)
    saveRecentEmoji(next)
    /* the list on screen stays still; the new order shows next time */
    if (recent.length === 0) setRecent(next)
  }
  const followScroll = () => {
    const list = listRef.current
    if (!list || searching) return
    const shown = [...list.querySelectorAll<HTMLElement>('[data-emoji-group]')].findLast(
      (section) => section.offsetTop <= list.scrollTop + 12,
    )
    setTab(shown?.dataset.emojiGroup ?? 'faces')
  }

  return (
    <div className="flex h-full flex-col">
      <div className="p-2">
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            listRef.current?.scrollTo({ top: 0 })
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            /* the picker sits inside a form: Enter must not send the post */
            event.preventDefault()
            if (found[0]) pick(found[0].char)
          }}
          /* a phone would push the keyboard over the emoji */
          ref={(input) => {
            if (input && hasMouse()) input.focus({ preventScroll: true })
          }}
          placeholder={m.searchEmoji}
          aria-label={m.searchEmoji}
          className="h-9 w-full rounded-lg bg-muted px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <div
        ref={listRef}
        onScroll={followScroll}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2"
      >
        {searching ? (
          found.length > 0 ? (
            <EmojiCells emoji={found} onPick={pick} />
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">{m.noEmoji}</p>
          )
        ) : (
          <>
            {used.length > 0 ? (
              <section>
                <h3 className="px-1 py-1.5 text-sm font-medium">{m.recentEmoji}</h3>
                <EmojiCells emoji={used} onPick={pick} />
              </section>
            ) : null}
            {groups.map(({ id, emoji }) => (
              <section key={id} data-emoji-group={id}>
                <h3 className="px-1 py-1.5 text-sm font-medium">{m.emojiGroups[id]}</h3>
                <EmojiCells emoji={emoji} onPick={pick} />
              </section>
            ))}
          </>
        )}
      </div>
      <div className="flex border-t border-border px-1">
        {groups.map(({ id, emoji }) => (
          <button
            key={id}
            type="button"
            aria-label={m.emojiGroups[id]}
            title={m.emojiGroups[id]}
            aria-pressed={!searching && tab === id}
            onClick={() => {
              setQuery('')
              requestAnimationFrame(() => {
                const list = listRef.current
                const section = list?.querySelector<HTMLElement>(`[data-emoji-group="${id}"]`)
                list?.scrollTo({ top: section?.offsetTop })
              })
            }}
            className="flex-1 cursor-pointer border-t-2 border-transparent py-2 text-lg leading-none opacity-50 grayscale transition hover:opacity-100 aria-pressed:border-foreground aria-pressed:opacity-100 aria-pressed:grayscale-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            {emoji[0]?.char}
          </button>
        ))}
      </div>
    </div>
  )
}

function EmojiCells({
  emoji,
  onPick,
}: {
  emoji: readonly Emoji[]
  onPick: (char: string) => void
}) {
  return (
    <div className="grid grid-cols-8">
      {emoji.map(({ char, name }) => (
        <button
          key={char}
          type="button"
          data-emoji={char}
          aria-label={name}
          title={name}
          onClick={() => onPick(char)}
          className="grid aspect-square cursor-pointer place-items-center rounded-lg text-2xl leading-none transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          {char}
        </button>
      ))}
    </div>
  )
}
