'use client'

/**
 * Compact desktop header search trigger. Recesses briefly while the modal lifts
 * out and expands symmetrically into the Search popup box.
 */
import { useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { IconSearch } from '../../ui/icons'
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
      className={`relative inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-1.5 rounded-badge border border-border bg-card/90 px-2.5 text-xs font-medium text-muted-foreground transition-all duration-200 after:absolute after:-inset-x-1 after:-inset-y-1.5 hover:border-primary/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] ${
        open ? 'pointer-events-none scale-90 opacity-0' : 'scale-100 opacity-100'
      } ${className}`}
    >
      <IconSearch className="size-3.5 shrink-0" />
      <span className="sr-only xl:not-sr-only">{m.search.triggerLabel}</span>
    </button>
  )
}
