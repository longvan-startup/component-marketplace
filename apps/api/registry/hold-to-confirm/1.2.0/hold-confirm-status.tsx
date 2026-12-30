'use client'

/** Inline status indicator and reset trigger for HoldToConfirm. */

export type HoldStatusState = 'ready' | 'early' | 'confirming' | 'confirmed' | 'error'

export function HoldStatusRow({
  state,
  text,
  showReset,
  resetLabel,
  onReset,
}: {
  state: HoldStatusState
  text: string
  showReset: boolean
  resetLabel: string
  onReset: () => void
}) {
  return (
    <>
      <p className="htc-status" data-state={state} aria-live="polite">
        {state === 'confirmed' ? (
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            aria-hidden="true"
            className="htc-status-icon"
          >
            <circle cx="8" cy="8" r="7" fill="currentColor" fillOpacity="0.14" />
            <path
              d="M5.2 8.2l1.8 1.8 3.8-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : state === 'early' || state === 'error' ? (
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            aria-hidden="true"
            className="htc-status-icon"
          >
            <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M8 4.8v3.6M8 10.9v.3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        ) : null}
        <span>{text}</span>
      </p>
      {showReset ? (
        <button type="button" data-hold-reset="" onClick={onReset} className="htc-reset">
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
            <path
              d="M3.2 8a4.8 4.8 0 1 1 1.4 3.4M3.2 11.4V8h3.4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{resetLabel}</span>
        </button>
      ) : null}
    </>
  )
}
