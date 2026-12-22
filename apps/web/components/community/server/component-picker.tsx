'use client'

/**
 * Custom searchable Component Combobox for `/community/new`, replacing the
 * unstyled native OS `<select>` with a compact Luva UI popover + instant filter.
 */
import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { ChevronDownIcon, CloseIcon, SearchIcon } from '../hub/community-icons'
import { slugInitials } from './community-motion'

export interface ComponentOption {
  slug: string
  name: string
}

export function ComponentPicker({
  options,
  value,
  onChange,
}: {
  options: readonly ComponentOption[]
  value: string
  onChange: (slug: string) => void
}) {
  const m = useMessages().community
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const selected = value ? options.find((o) => o.slug === value) : undefined
  const needle = query.trim().toLowerCase()
  const filtered = needle
    ? options.filter(
        (o) => o.name.toLowerCase().includes(needle) || o.slug.toLowerCase().includes(needle),
      )
    : options

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pick = (slug: string) => {
    onChange(slug)
    setOpen(false)
    setQuery('')
  }

  return (
    <div ref={rootRef} className="relative">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2.5 rounded-xl border bg-card px-3 text-left text-sm font-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            open ? 'border-primary/60' : 'border-border/80 hover:border-border'
          }`}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            {selected ? (
              <>
                <span className="grid size-6 shrink-0 place-items-center rounded-md border border-primary/35 bg-primary/14 font-mono text-[9.5px] font-bold text-primary">
                  {slugInitials(selected.slug)}
                </span>
                <span className="truncate font-medium text-foreground">{selected.name}</span>
                <span className="hidden truncate font-mono text-xs text-muted-foreground sm:inline">
                  c/{selected.slug}
                </span>
              </>
            ) : (
              <span className="truncate text-muted-foreground">{m.composer.componentNone}</span>
            )}
          </span>
          <ChevronDownIcon
            size={14}
            className={`shrink-0 text-muted-foreground transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>

        {selected ? (
          <button
            type="button"
            onClick={() => pick('')}
            aria-label={m.clearFilter}
            title={m.clearFilter}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-border/80 bg-card text-muted-foreground transition-colors hover:border-primary/45 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CloseIcon size={15} />
          </button>
        ) : null}
      </div>

      {open ? (
        <div
          role="listbox"
          aria-label={m.composer.componentLabel}
          className="absolute inset-x-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-2xl border border-border/85 bg-card shadow-xl"
        >
          <div className="border-b border-border/75 p-2">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={m.hub.exploreSearch}
                aria-label={m.hub.exploreSearch}
                className="h-9 w-full rounded-lg border border-border/75 bg-background pl-9 pr-3 text-xs font-normal text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
              />
            </div>
          </div>

          <ul className="max-h-60 overflow-y-auto p-1.5">
            <li>
              <button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => pick('')}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                  !value
                    ? 'bg-primary/14 font-semibold text-primary'
                    : 'text-muted-foreground hover:bg-muted/75 hover:text-foreground'
                }`}
              >
                <span>{m.composer.componentNone}</span>
              </button>
            </li>
            {filtered.map((item) => {
              const active = value === item.slug
              return (
                <li key={item.slug}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => pick(item.slug)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'bg-primary/14 font-semibold text-primary'
                        : 'text-foreground hover:bg-muted/75'
                    }`}
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border/80 bg-muted font-mono text-[9px] font-bold text-foreground">
                      {slugInitials(item.slug)}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      c/{item.slug}
                    </span>
                  </button>
                </li>
              )
            })}
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-muted-foreground">
                {m.emptyTitle}
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
