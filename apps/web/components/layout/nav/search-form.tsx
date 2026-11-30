'use client'

/**
 * Header search — Figma `Input/Search` (8:62). A plain GET form to the
 * catalog (`/components?q=…`), so it works without client JavaScript.
 */
import { useMessages } from '../../../i18n/client'
import { IconSearch } from '../../ui/icons'
import { Input } from '../../ui/input'

export function SearchForm({
  className = '',
  placeholder,
}: {
  className?: string
  placeholder?: string
}) {
  const { searchComponents } = useMessages().layout
  return (
    <form
      action="/components"
      method="get"
      className={`flex h-10 items-center gap-2 rounded-badge border border-border bg-card px-3.5 text-muted-foreground focus-within:border-ring focus-within:ring-1 focus-within:ring-ring ${className}`}
    >
      <IconSearch className="shrink-0" />
      <Input
        variant="bare"
        type="search"
        name="q"
        aria-label={searchComponents}
        placeholder={placeholder}
        className="h-full"
      />
    </form>
  )
}
