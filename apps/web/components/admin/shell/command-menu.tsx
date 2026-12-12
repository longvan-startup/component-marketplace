'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { type GsapScopeApi, useGsapScope } from '../../../lib/gsap'
import { IconSearch } from '../../ui/icons'
import { useAdminData } from '../admin-data'
import { IconCube, IconPlus } from '../admin-icons'
import { type Command, CommandList } from './command-list'
import { ADMIN_PAGES } from './nav-items'

/* ⌘K / Ctrl K: one box to jump to a page, start a new component or open any
   component for editing. Arrow keys move, Enter runs, Escape closes. The
   panel drops in from a blur and the active row glides. */
export function CommandMenu({ onClose }: { onClose: () => void }) {
  const m = useMessages().admin.shell
  const router = useRouter()
  const { items, openEditor } = useAdminData()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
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
    gsapRef.current = gsap
    gsap.fromTo(
      scope,
      { y: -16, scale: 0.96, opacity: 0, filter: 'blur(8px)' },
      {
        y: 0,
        scale: 1,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.45,
        ease: 'expo.out',
        clearProps: 'filter',
      },
    )
    return () => {
      gsapRef.current = null
    }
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
      className="m-auto mt-[12dvh] w-[min(620px,calc(100vw-24px))] overflow-visible bg-transparent p-0 text-foreground backdrop:bg-stage/50 backdrop:backdrop-blur-sm"
    >
      <div
        ref={panelRef}
        className="overflow-hidden rounded-[24px] border border-border/60 bg-card/75 shadow-[0_40px_100px_-30px_var(--color-primary)] backdrop-blur-2xl backdrop-saturate-150"
      >
        <div className="flex items-center gap-3 border-b border-border/60 px-4">
          <IconSearch className="size-5 shrink-0 text-muted-foreground" />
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
            className="h-14 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        {commands.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">{m.commandEmpty}</p>
        ) : null}
        <CommandList
          listId={listId}
          title={m.commandTitle}
          commands={commands}
          pick={pick}
          setActive={setActive}
          onKey={onKey}
        />
        <div className="flex items-center gap-4 border-t border-border/60 px-4 py-2.5 text-xs text-muted-foreground">
          <span>
            <kbd className="font-sans">↵</kbd> {m.commandSelect}
          </span>
          <span>
            <kbd className="font-sans">↑↓</kbd> {m.commandMove}
          </span>
          <span className="ml-auto">
            <kbd className="font-sans">Esc</kbd> {m.commandClose}
          </span>
        </div>
      </div>
    </dialog>
  )
}
