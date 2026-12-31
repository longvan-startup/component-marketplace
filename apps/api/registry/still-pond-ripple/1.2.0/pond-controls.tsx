import type { ReactElement } from 'react'
import type { PondRippleLabels } from './pond-ripple-labels'
import './pond-controls.css'

interface PondControlsProps {
  labels: PondRippleLabels
  rainOn: boolean
  onDrop: () => void
  onToggleRain: () => void
  onCalm: () => void
}

export function PondControls({
  labels,
  rainOn,
  onDrop,
  onToggleRain,
  onCalm,
}: PondControlsProps): ReactElement {
  return (
    <div className="spr-pill">
      <button type="button" data-pond-drop="" onClick={onDrop} className="spr-btn">
        <svg
          aria-hidden="true"
          width="13"
          height="13"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="8" cy="8" r="2.2" />
          <circle cx="8" cy="8" r="5.8" opacity="0.6" />
        </svg>
        <span>{labels.dropBtn}</span>
      </button>
      <span aria-hidden="true" className="spr-divider" />
      <button
        type="button"
        data-pond-rain=""
        aria-pressed={rainOn}
        onClick={onToggleRain}
        className="spr-btn"
      >
        {rainOn ? (
          <span aria-hidden="true" className="spr-dot" />
        ) : (
          <svg
            aria-hidden="true"
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M4.5 3.5 3.5 7M8.5 2.5 7 7.5M12.5 4.5 11 8.5M6 10.5l-1 3M10.5 10.5l-1 3" />
          </svg>
        )}
        <span>{rainOn ? labels.rainOn : labels.rainOff}</span>
      </button>
      <button
        type="button"
        aria-label={labels.clearBtn}
        title={labels.clearBtn}
        onClick={onCalm}
        className="spr-btn spr-btn-icon"
      >
        <svg
          aria-hidden="true"
          width="13"
          height="13"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M2.5 8h11" />
        </svg>
      </button>
    </div>
  )
}
