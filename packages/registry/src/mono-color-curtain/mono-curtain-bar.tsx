'use client'

import type { RefObject } from 'react'

const SNAP_STOPS = [15, 50, 85] as const

interface MonoCurtainBarProps {
  needleRef: RefObject<HTMLSpanElement | null>
  initialPos: number
  readout: number
  snapBw: string
  snapMid: string
  snapColor: string
  onJump: (pct: number) => void
}

export function MonoCurtainBar({
  needleRef,
  initialPos,
  readout,
  snapBw,
  snapMid,
  snapColor,
  onJump,
}: MonoCurtainBarProps) {
  const buttons = [
    { value: 15, label: snapBw, active: readout <= 22 },
    { value: 50, label: snapMid, active: readout > 38 && readout < 62 },
    { value: 85, label: snapColor, active: readout >= 78 },
  ] as const

  return (
    <>
      <div className="mcc-ruler" aria-hidden="true">
        <span className="mcc-ruler-line" />
        {SNAP_STOPS.map((stop) => (
          <span key={stop} className="mcc-ruler-tick" style={{ left: `${stop}%` }} />
        ))}
        <span ref={needleRef} className="mcc-ruler-needle" style={{ left: `${initialPos}%` }} />
      </div>
      <div className="mcc-footer">
        <div className="mcc-snaps">
          {buttons.map((item) => (
            <button
              key={item.value}
              type="button"
              data-curtain-snap={item.value}
              aria-pressed={item.active}
              onClick={() => onJump(item.value)}
              className="mcc-snap"
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="mcc-readout">{readout}%</span>
      </div>
    </>
  )
}
