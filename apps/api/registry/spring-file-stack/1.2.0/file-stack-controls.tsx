'use client'

import type { SpringFileStackLabels } from './spring-stack-labels'

export function FileStackControls({
  labels,
  pinnedFan,
  onStep,
  onToggleFan,
}: {
  labels: Pick<SpringFileStackLabels, 'prev' | 'next' | 'fanOut' | 'collapse'>
  pinnedFan: boolean
  onStep: (dir: 'next' | 'prev') => void
  onToggleFan: () => void
}) {
  return (
    <div className="sfs-controls">
      <button type="button" data-stack-prev="" onClick={() => onStep('prev')} className="sfs-btn">
        <svg viewBox="0 0 16 16" className="sfs-btn-icon" fill="none" aria-hidden="true">
          <path
            d="M10 3.5 5.5 8 10 12.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>{labels.prev}</span>
      </button>
      <button
        type="button"
        data-stack-fan=""
        data-active={pinnedFan}
        aria-pressed={pinnedFan}
        onClick={onToggleFan}
        className="sfs-btn"
      >
        {pinnedFan ? labels.collapse : labels.fanOut}
      </button>
      <button type="button" data-stack-next="" onClick={() => onStep('next')} className="sfs-btn">
        <span>{labels.next}</span>
        <svg viewBox="0 0 16 16" className="sfs-btn-icon" fill="none" aria-hidden="true">
          <path
            d="M6 3.5 10.5 8 6 12.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )
}
