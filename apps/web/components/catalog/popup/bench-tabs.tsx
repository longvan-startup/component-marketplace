'use client'

/* The switch above the demo: play by itself, try it by hand, or read the code. */
import { useMessages } from '../../../i18n/client'

export type BenchView = 'animate' | 'preview' | 'code'

export function BenchTabs({
  view,
  hasCode,
  onChange,
}: {
  view: BenchView
  hasCode: boolean
  onChange: (view: BenchView) => void
}) {
  const m = useMessages().demo.popup
  const tabs: { id: BenchView; text: string; label?: string }[] = [
    { id: 'animate', text: m.animate },
    { id: 'preview', text: m.preview },
    ...(hasCode ? [{ id: 'code' as const, text: '</>', label: m.code }] : []),
  ]
  return (
    <fieldset className="flex gap-1 rounded-badge bg-muted p-1">
      <legend className="sr-only">{m.chooseView}</legend>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={view === tab.id}
          aria-label={tab.label}
          title={tab.label}
          onClick={() => onChange(tab.id)}
          className={`min-h-9 whitespace-nowrap rounded-badge px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 ${
            tab.label ? 'font-mono' : ''
          } ${view === tab.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
        >
          {tab.text}
        </button>
      ))}
    </fieldset>
  )
}
