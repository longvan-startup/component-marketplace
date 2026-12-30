'use client'

import { type PointerEvent, useId, useMemo, useRef } from 'react'
import { clampGainDb, EQ_BANDS } from './eq-logic'
import {
  buildBiquadCurvePaths,
  dbToScopeY,
  EQ_DB_SPAN,
  EQ_DB_TICKS,
  EQ_FREQ_AXIS_TICKS,
  EQ_SCOPE_HEIGHT,
  EQ_SCOPE_MID_Y,
  EQ_SCOPE_WIDTH,
  freqToScopeX,
} from './eq-response'

interface EqScopeDisplayProps {
  gains: readonly number[]
  qFactor: number
  liveLevels: readonly number[]
  playing: boolean
  onChangeBand: (index: number, nextGain: number) => void
}

/** Calibrated parametric response bay with bi-color boost/cut fills and draggable nodes. */
export function EqScopeDisplay({
  gains,
  qFactor,
  liveLevels,
  playing,
  onChangeBand,
}: EqScopeDisplayProps) {
  const uid = useId().replace(/:/g, '')
  const canvasRef = useRef<HTMLDivElement>(null)
  const draggingIdxRef = useRef<number | null>(null)
  const curve = useMemo(() => buildBiquadCurvePaths(gains, qFactor), [gains, qFactor])

  const updateBandAtY = (index: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect || rect.height <= 0) return
    const ySvg = ((clientY - rect.top) / rect.height) * EQ_SCOPE_HEIGHT
    const norm = (EQ_SCOPE_MID_Y - ySvg) / (EQ_SCOPE_MID_Y - 6)
    onChangeBand(index, clampGainDb(norm * EQ_DB_SPAN))
  }

  const handleNodeDown = (index: number, e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation()
    draggingIdxRef.current = index
    e.currentTarget.setPointerCapture(e.pointerId)
    updateBandAtY(index, e.clientY)
  }

  const handleNodeMove = (e: PointerEvent<HTMLDivElement>) => {
    if (draggingIdxRef.current !== null) updateBandAtY(draggingIdxRef.current, e.clientY)
  }

  const stopDrag = () => {
    draggingIdxRef.current = null
  }

  const boostGradId = `${uid}-boost`
  const cutGradId = `${uid}-cut`
  const boostClipId = `${uid}-pos`
  const cutClipId = `${uid}-neg`

  return (
    <div className="eqm-scope">
      <div className="eqm-scope-axis" aria-hidden="true">
        {EQ_DB_TICKS.map((db) => (
          <span
            key={db}
            style={{ top: `${(dbToScopeY(db) / EQ_SCOPE_HEIGHT) * 100}%` }}
            className={db === 0 ? 'eqm-axis-tick eqm-axis-tick--zero' : 'eqm-axis-tick'}
          >
            {db > 0 ? `+${db}` : db}
          </span>
        ))}
      </div>

      <div ref={canvasRef} className="eqm-scope-canvas">
        <div className="eqm-spectrum" aria-hidden="true">
          {EQ_BANDS.map((band, idx) => {
            const raw = playing ? (liveLevels[idx] ?? 0) : 0
            const pct = playing ? Math.max(4, Math.min(100, Math.round(raw * 100))) : 0
            return (
              <div key={band.id} className="eqm-spectrum-col">
                <span
                  className={
                    raw > 0.72 ? 'eqm-spectrum-bar eqm-spectrum-bar--peak' : 'eqm-spectrum-bar'
                  }
                  style={{ height: `${pct}%`, opacity: playing ? 1 : 0 }}
                />
              </div>
            )
          })}
        </div>

        <svg
          viewBox={`0 0 ${EQ_SCOPE_WIDTH} ${EQ_SCOPE_HEIGHT}`}
          className="eqm-scope-svg"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={boostGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--eqm-emerald)" stopOpacity="0.34" />
              <stop offset="100%" stopColor="var(--eqm-emerald)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id={cutGradId} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="var(--eqm-amber)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--eqm-amber)" stopOpacity="0.03" />
            </linearGradient>
            <clipPath id={boostClipId}>
              <rect x="0" y="0" width={EQ_SCOPE_WIDTH} height={EQ_SCOPE_MID_Y} />
            </clipPath>
            <clipPath id={cutClipId}>
              <rect
                x="0"
                y={EQ_SCOPE_MID_Y}
                width={EQ_SCOPE_WIDTH}
                height={EQ_SCOPE_HEIGHT - EQ_SCOPE_MID_Y}
              />
            </clipPath>
          </defs>
          {EQ_DB_TICKS.map((db) => (
            <line
              key={db}
              x1="0"
              y1={dbToScopeY(db)}
              x2={EQ_SCOPE_WIDTH}
              y2={dbToScopeY(db)}
              className={db === 0 ? 'eqm-grid-zero' : 'eqm-grid-line'}
            />
          ))}
          {EQ_FREQ_AXIS_TICKS.map((tick) => {
            const x = freqToScopeX(tick.hz)
            return (
              <line
                key={tick.hz}
                x1={x}
                y1="0"
                x2={x}
                y2={EQ_SCOPE_HEIGHT}
                className="eqm-grid-line"
              />
            )
          })}
          <path
            d={curve.areaPath}
            fill={`url(#${boostGradId})`}
            clipPath={`url(#${boostClipId})`}
          />
          <path d={curve.areaPath} fill={`url(#${cutGradId})`} clipPath={`url(#${cutClipId})`} />
          <path d={curve.linePath} className="eqm-curve-glow" vectorEffect="non-scaling-stroke" />
          <path d={curve.linePath} className="eqm-curve-line" vectorEffect="non-scaling-stroke" />
        </svg>

        {curve.nodes.map((node, idx) => (
          <div
            key={node.id}
            aria-hidden="true"
            style={{
              left: `${(node.x / EQ_SCOPE_WIDTH) * 100}%`,
              top: `${(node.y / EQ_SCOPE_HEIGHT) * 100}%`,
            }}
            className="eqm-node-hit"
            onPointerDown={(e) => handleNodeDown(idx, e)}
            onPointerMove={handleNodeMove}
            onPointerUp={stopDrag}
            onPointerCancel={stopDrag}
            onDoubleClick={() => onChangeBand(idx, 0)}
          >
            <span
              className={
                node.gain > 0
                  ? 'eqm-node-dot eqm-node-dot--boost'
                  : node.gain < 0
                    ? 'eqm-node-dot eqm-node-dot--cut'
                    : 'eqm-node-dot'
              }
            />
          </div>
        ))}

        <div className="eqm-scope-freq-bar" aria-hidden="true">
          {EQ_FREQ_AXIS_TICKS.map((tick) => (
            <span
              key={tick.hz}
              style={{ left: `${(freqToScopeX(tick.hz) / EQ_SCOPE_WIDTH) * 100}%` }}
              className="eqm-freq-tick"
            >
              {tick.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
