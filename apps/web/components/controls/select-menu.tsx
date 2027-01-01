'use client'

/**
 * Picks one of a few values. Replaces the browser's own select, whose open list
 * cannot follow the site's colours. Focus stays on the button while the arrows move.
 */
import { type KeyboardEvent, useId, useRef, useState } from 'react'
import { useDropdownMotion } from '../layout/nav/menus/dropdown-motion'

export interface SelectOption<T extends string> {
  value: T
  label: string
}

export function SelectMenu<T extends string>({
  id,
  label,
  value,
  options,
  disabled = false,
  align = 'left',
  className,
  onSelect,
}: {
  id?: string
  /** Names the control when no visible label points at `id`. */
  label?: string
  value: T
  options: readonly SelectOption<T>[]
  disabled?: boolean
  align?: 'left' | 'right'
  className: string
  onSelect: (value: T) => void
}) {
  const listId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )

  useDropdownMotion(open, listRef)

  const show = () => {
    setActive(selected)
    setOpen(true)
  }
  const choose = (index: number) => {
    const option = options[index]
    setOpen(false)
    if (option && option.value !== value) onSelect(option.value)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const last = options.length - 1
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      Home: 0,
      End: last,
    }
    const next = moves[event.key]
    if (next !== undefined) {
      event.preventDefault()
      if (open) setActive(next)
      else show()
    } else if (open && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      choose(active)
    } else if (open && event.key === 'Escape') {
      event.stopPropagation()
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        className={`flex cursor-pointer items-center justify-between gap-1.5 whitespace-nowrap ${className}`}
      >
        {options[selected]?.label}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={label}
        inert={!open}
        style={{ visibility: 'hidden', opacity: 0 }}
        className={`absolute top-full z-40 mt-2 min-w-full rounded-card border border-border bg-card p-1.5 shadow-xl ${
          align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
        }`}
      >
        {options.map((option, index) => (
          // biome-ignore lint/a11y/useKeyWithClickEvents: the button keeps focus and handles the keys
          <div
            key={option.value}
            id={`${listId}-${index}`}
            role="option"
            tabIndex={-1}
            data-dd-item=""
            aria-selected={index === selected}
            onPointerMove={() => setActive(index)}
            /* a press must not take focus away from the button */
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(index)}
            className={`flex min-h-10 cursor-pointer items-center justify-between gap-6 whitespace-nowrap rounded-lg px-3 text-sm ${
              index === active ? 'bg-muted' : ''
            } ${index === selected ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
          >
            {option.label}
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`size-4 text-primary ${index === selected ? '' : 'invisible'}`}
            >
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  )
}
