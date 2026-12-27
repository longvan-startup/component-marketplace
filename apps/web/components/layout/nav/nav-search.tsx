'use client'

import { IconSearch } from '@marketplace/web-kit/ui/icons'
/**
 * Compact desktop header search trigger. Recesses briefly while the modal lifts
 * out and expands symmetrically into the Search popup box.
 */
import { useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { useNavSearch } from '../search/search-context'

export function NavSearch({ className = '' }: { className?: string }) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { open, openSearch } = useNavSearch()
  const m = useMessages().layout

  return (
    <button
      ref={triggerRef}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => openSearch({ originRef: triggerRef, viaKeyboard: false })}
      className={`relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-4 rounded-badge border border-border/80 bg-muted/65 px-3.5 text-[13px] font-medium text-muted-foreground transition-[background-color,border-color,color,transform,opacity] duration-200 hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] ${
        open ? 'pointer-events-none scale-95 opacity-0' : 'scale-100 opacity-100'
      } ${className}`}
    >
      <span className="inline-flex items-center gap-2">
        <IconSearch className="size-3.5 shrink-0" />
        <span>{m.search.triggerLabel}</span>
      </span>
      <kbd className="shrink-0 font-mono text-[11px] font-medium text-muted-foreground/75">
        {m.search.shortcutHint}
      </kbd>
    </button>
  )
}
