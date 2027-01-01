'use client'

/** One row of plain text tabs, used for feed topics, group pages and group categories. */
export function TextTabs<T extends string>({
  label,
  items,
  value,
  onSelect,
}: {
  label: string
  items: readonly { key: T; label: string }[]
  value: T
  onSelect: (key: T) => void
}) {
  return (
    <fieldset className="min-w-0 border-b border-border">
      <legend className="sr-only">{label}</legend>
      <div className="-mb-px flex gap-5 overflow-x-auto [scrollbar-width:none]">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={value === item.key}
            onClick={() => onSelect(item.key)}
            className={`min-h-11 shrink-0 cursor-pointer whitespace-nowrap border-b-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
              value === item.key
                ? 'border-foreground font-medium text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
