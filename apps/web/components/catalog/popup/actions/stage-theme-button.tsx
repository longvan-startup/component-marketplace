'use client'

/** Compact Light / Dark stage preview toggle inside the DemoBench header. */
import type { DemoTheme } from '../../../../features/demo/demo-bridge'
import { useMessages } from '../../../../i18n/client'
import { BENCH_ACTION, BENCH_ACTION_IDLE } from './bench-action'

export function StageThemeButton({ theme, onToggle }: { theme: DemoTheme; onToggle: () => void }) {
  const m = useMessages().demo.popup
  const next: DemoTheme = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      data-stage-theme-toggle=""
      aria-pressed={theme === 'light'}
      aria-label={m.stageThemeToggle(next)}
      title={m.stageThemeToggle(next)}
      onClick={onToggle}
      className={`${BENCH_ACTION} ${BENCH_ACTION_IDLE}`}
    >
      <svg viewBox="0 0 20 20" className="size-4 shrink-0" aria-hidden="true">
        {theme === 'light' ? (
          <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none">
            <circle cx="10" cy="10" r="3.4" />
            <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
          </g>
        ) : (
          <path
            d="M13.8 12.6A5.6 5.6 0 0 1 7.4 6.2a5.6 5.6 0 1 0 6.4 6.4Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </button>
  )
}
