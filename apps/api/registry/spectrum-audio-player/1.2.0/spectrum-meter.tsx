/** Recessed meter glass bay and machined transport SVG icons for AudioSpectrumPlayer. */

const BAR_SLOTS = Array.from({ length: 36 }, (_, n) => `eq-col-${n}`)
const DB_TICKS = ['0', '-12', '-24', '-36'] as const
const FREQ_TICKS = ['60', '250', '1k', '4k', '12k'] as const

export function SpectrumMeter({
  bars,
  peaks,
}: {
  bars: readonly number[]
  peaks: readonly number[]
}) {
  return (
    <div className="sap-glass" aria-hidden="true">
      <div className="sap-glass-sheen" />

      <div className="sap-db-axis">
        {DB_TICKS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="sap-stage" data-dense={bars.length > 26 ? 'true' : 'false'}>
        <div className="sap-gridlines">
          {DB_TICKS.map((label) => (
            <span key={label} className="sap-gridline" />
          ))}
        </div>

        {bars.map((height, idx) => {
          const peak = peaks[idx] ?? height
          return (
            <div key={BAR_SLOTS[idx]} className="sap-col">
              <span className="sap-col-bed" />
              <span className="sap-bar" style={{ height: `${Math.round(height * 94)}%` }} />
              <span className="sap-peak" style={{ bottom: `${Math.round(peak * 94)}%` }} />
            </div>
          )
        })}
      </div>

      <div className="sap-freq-axis">
        {FREQ_TICKS.map((hz) => (
          <span key={hz}>{hz}</span>
        ))}
      </div>
    </div>
  )
}

export function PrevIcon() {
  return (
    <svg viewBox="0 0 16 16" className="sap-icon" fill="currentColor" aria-hidden="true">
      <path d="M3 3.5h1.8v9H3v-9Zm3.2 4.5 6.8-4.3v8.6L6.2 8Z" />
    </svg>
  )
}

export function NextIcon() {
  return (
    <svg viewBox="0 0 16 16" className="sap-icon" fill="currentColor" aria-hidden="true">
      <path d="M11.2 3.5H13v9h-1.8v-9ZM3 3.7 9.8 8 3 12.3V3.7Z" />
    </svg>
  )
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" className="sap-icon-play" fill="currentColor" aria-hidden="true">
      <path d="M4 3.2 13 8l-9 4.8V3.2Z" />
    </svg>
  )
}

export function PauseIcon() {
  return (
    <svg viewBox="0 0 16 16" className="sap-icon-pause" fill="currentColor" aria-hidden="true">
      <rect x="3.5" y="3" width="3.2" height="10" rx="1" />
      <rect x="9.3" y="3" width="3.2" height="10" rx="1" />
    </svg>
  )
}
