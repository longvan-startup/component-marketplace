'use client'

/**
 * Header controls (palette switcher + wind scatter button) and maker captions
 * for the interactive SandPortraits stage.
 */
import { useMessages } from '../../../i18n/client'
import type { SandPalette } from './sand-colors'

const PALETTES: readonly SandPalette[] = ['photo', 'violet', 'gold']

export function SandControls({
  palette,
  ready,
  onSelectPalette,
  onDisperse,
}: {
  palette: SandPalette
  ready: boolean
  onSelectPalette: (palette: SandPalette) => void
  onDisperse: () => void
}) {
  const h = useMessages().home
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h2 id="home-sand-title" className="text-2xl font-semibold tracking-tight">
        {h.sandTitle}
      </h2>

      <div className="flex flex-wrap items-center gap-2">
        {PALETTES.map((mode) => {
          const active = palette === mode
          return (
            <button
              key={mode}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectPalette(mode)}
              className={`inline-flex min-h-11 items-center rounded-badge border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-muted'
              }`}
            >
              {h.sandModes[mode]}
            </button>
          )
        })}
        <button
          type="button"
          onClick={onDisperse}
          disabled={!ready}
          className="inline-flex min-h-11 items-center rounded-badge border border-border bg-muted px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
        >
          {h.sandDisperse}
        </button>
      </div>
    </div>
  )
}

export function SandMakerCaptions() {
  const h = useMessages().home
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-border bg-card px-5 py-4 sm:grid-cols-2 sm:px-6">
      {h.makers.map((maker) => (
        <div key={maker.handle} className="flex flex-col gap-0.5 sm:items-center sm:text-center">
          <div className="flex flex-wrap items-center gap-2 sm:justify-center">
            <span className="text-sm font-semibold text-foreground">{maker.name}</span>
            <a
              href={maker.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center font-mono text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {maker.handle}
            </a>
          </div>
          <p className="font-mono text-xs text-primary">{maker.role}</p>
        </div>
      ))}
    </div>
  )
}
