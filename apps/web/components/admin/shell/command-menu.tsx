'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { IconSearch } from '@marketplace/web-kit/ui/icons'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useAdminData } from '../admin-data'
import { IconCube, IconPlus } from '../admin-icons'
import { type Command, CommandList } from './command-list'
import { ADMIN_PAGES } from './nav-items'

/* ⌘K / Ctrl K command palette: crisp solid dialog for jumping to pages,
   creating a draft, or opening any component in the inspector drawer. */
export function CommandMenu({ onClose }: { onClose: () => void }) {
  const m = useMessages().admin.shell
  const router = useRouter()
  const { items, openEditor } = useAdminData()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const commands = useMemo(() => {
    const done = (run: () => void) => () => {
      run()
      dialogRef.current?.close()
    }
    const pages: Command[] = ADMIN_PAGES.map(({ key, href, Icon }) => ({
      id: `page-${key}`,
      group: m.commandPages,
      label: m[key],
      run: done(() => router.push(href)),
      Icon,
    }))
    const actions: Command[] = [
      {
        id: 'new',
        group: m.commandActions,
        label: m.commandNew,
        run: done(() => openEditor(null)),
        Icon: IconPlus,
      },
    ]
    const components: Command[] = items.map((item) => ({
      id: `c-${item.slug}`,
      group: m.commandComponents,
      label: item.name,
      hint: item.slug,
      slug: item.slug,
      category: item.category,
      published: item.isPublished,
      run: done(() => openEditor(item.slug)),
      Icon: IconCube,
    }))
    const needle = query.trim().toLowerCase()
    const all = [...pages, ...actions, ...components]
    const found = needle
      ? all.filter((command) =>
          `${command.label} ${command.hint ?? ''}`.toLowerCase().includes(needle),
        )
      : [...pages, ...actions, ...components.slice(0, 5)]
    return found.slice(0, 12)
  }, [items, m, openEditor, query, router])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    const closeOnBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close()
    }
    dialog.addEventListener('close', onClose)
    dialog.addEventListener('click', closeOnBackdrop)
    return () => {
      dialog.removeEventListener('close', onClose)
      dialog.removeEventListener('click', closeOnBackdrop)
    }
  }, [onClose])

  useGsapScope(panelRef, ({ gsap, scope }) => {
    gsap.fromTo(
      scope,
      { y: -8, scale: 0.985, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.2, ease: 'power3.out', clearProps: 'transform' },
    )
    return undefined
  })

  const pick = Math.min(active, Math.max(commands.length - 1, 0))
  const onKey = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((pick + step + commands.length) % Math.max(commands.length, 1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      commands[pick]?.run()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={m.commandTitle}
      className="m-auto mt-[12dvh] w-[min(580px,calc(100vw-24px))] overflow-visible bg-transparent p-0 text-foreground backdrop:bg-stage/55"
    >
      <div
        ref={panelRef}
        className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <IconSearch className="size-4 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={commands[pick] ? `${listId}-${commands[pick].id}` : undefined}
            aria-label={m.commandPlaceholder}
            placeholder={m.commandPlaceholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            onKeyDown={onKey}
            className="h-12 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={m.commandClose}
            className="rounded-[4px] border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ESC
          </button>
        </div>
        {commands.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">{m.commandEmpty}</p>
        ) : null}
        <CommandList
          listId={listId}
          title={m.commandTitle}
          commands={commands}
          pick={pick}
          setActive={setActive}
          onKey={onKey}
        />
        <div className="flex items-center gap-4 border-t border-border bg-muted/35 px-4 py-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-[4px] border border-border bg-card px-1.5 py-px font-mono text-[10px]">
              ↵
            </kbd>
            {m.commandSelect}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-[4px] border border-border bg-card px-1.5 py-px font-mono text-[10px]">
              ↑↓
            </kbd>
            {m.commandMove}
          </span>
          <span className="ml-auto inline-flex items-center gap-1.5">
            <kbd className="rounded-[4px] border border-border bg-card px-1.5 py-px font-mono text-[10px]">
              Esc
            </kbd>
            {m.commandClose}
          </span>
        </div>
      </div>
    </dialog>
  )
}
