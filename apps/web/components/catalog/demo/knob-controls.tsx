'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { Chip } from '@marketplace/web-kit/ui/chip'
/**
 * Studio-grade tuning controls for a demo's knobs. Range knobs use a Luva UI
 * rounded-square block thumb with directional tilt physics and a live GSAP
 * flowing-light violet bar; native range inputs stay on top for full keyboard,
 * touch, and screen-reader accessibility.
 */
import { useRef } from 'react'
import type { DemoKnob, DemoValues } from '../../../features/demo/demo-manifest'
import { playKnobTracks, useKnobScrub } from '../popup/knob-motion'

const TICKS = [0, 25, 50, 75, 100]

function RangeKnobRow({
  knob,
  value,
  onChange,
}: {
  knob: Extract<DemoKnob, { type: 'range' }>
  value: number
  onChange: (value: number) => void
}) {
  const { dragging, badgeRef, thumbRef, pulseRef, handleInput, startDrag, endDrag } = useKnobScrub(
    value,
    onChange,
  )
  const span = Math.max(knob.max - knob.min, 1)
  const pct = Math.max(0, Math.min(100, ((value - knob.min) / span) * 100))

  return (
    <label
      data-knob-row=""
      className={`group relative flex cursor-pointer flex-col gap-2.5 rounded-2xl border px-3.5 py-3 transition-all duration-200 ${
        dragging
          ? 'border-primary/60 bg-background shadow-[0_0_24px_color-mix(in_srgb,var(--color-violet-500)_24%,transparent)]'
          : 'border-border/65 bg-background/60 hover:border-primary/35 hover:bg-background/95'
      }`}
    >
      <span className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium text-foreground">{knob.label}</span>
        <span
          ref={badgeRef}
          className={`inline-flex min-w-10 items-center justify-center rounded-lg border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
            dragging
              ? 'border-primary/60 bg-primary text-primary-foreground shadow-sm'
              : 'border-border bg-card text-foreground group-hover:border-primary/40 group-hover:text-primary'
          }`}
        >
          {value}
        </span>
      </span>

      <span className="relative flex h-8 items-center">
        <input
          type="range"
          min={knob.min}
          max={knob.max}
          step={knob.step}
          value={value}
          onPointerDown={startDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onBlur={endDrag}
          onChange={(event) => handleInput(Number(event.target.value))}
          className="peer absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0 focus-visible:outline-none"
        />

        {/* Recessed squircle track with GSAP flowing-energy violet bar */}
        <span
          aria-hidden="true"
          className="relative h-2.5 w-full overflow-hidden rounded-[5px] border border-border/55 bg-muted shadow-inner"
        >
          <span
            style={{ width: `${pct}%` }}
            className="absolute inset-y-0 left-0 overflow-hidden rounded-[4px] bg-linear-to-r from-violet-800 via-violet-500 to-violet-300 shadow-[0_0_16px_color-mix(in_srgb,var(--color-violet-500)_65%,transparent)]"
          >
            <span
              data-track-shimmer=""
              className="pointer-events-none absolute inset-y-0 left-0 w-3/5 -skew-x-20 bg-linear-to-r from-transparent via-white/80 to-transparent opacity-85"
            />
            <span
              ref={pulseRef}
              className="pointer-events-none absolute inset-0 bg-linear-to-r from-violet-400/20 via-white/35 to-white/60 opacity-0"
            />
            <span
              data-track-glow=""
              className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-linear-to-l from-white/95 via-violet-200/75 to-transparent opacity-60"
            />
          </span>

          {TICKS.map((tick) => (
            <span
              key={tick}
              style={{ left: `${tick}%` }}
              className={`pointer-events-none absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-[1.5px] transition-colors ${
                tick <= pct ? 'bg-white/55' : 'bg-foreground/15'
              }`}
            />
          ))}
        </span>

        {/* Outer anchor isolates positioning from GSAP rotation on the inner Luva block */}
        <span
          aria-hidden="true"
          style={{ left: `${pct}%` }}
          className="pointer-events-none absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 peer-focus-visible:[&>[data-luva-thumb]]:ring-4 peer-focus-visible:[&>[data-luva-thumb]]:ring-ring"
        >
          <span
            ref={thumbRef}
            data-luva-thumb=""
            className={`flex size-[22px] items-center justify-center rounded-[6px] border border-white/45 bg-linear-to-br from-primary-light via-primary to-primary-dark shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_14px_color-mix(in_srgb,var(--color-violet-600)_55%,transparent)] transition-transform duration-150 ${
              dragging
                ? 'scale-115 ring-4 ring-primary/35'
                : 'group-hover:scale-110 group-hover:ring-4 group-hover:ring-primary/20'
            }`}
          >
            <span className="size-2 rounded-[2.5px] bg-white/95 shadow-[0_0_6px_rgba(255,255,255,0.85)]" />
          </span>
        </span>
      </span>
    </label>
  )
}

export function KnobControls({
  knobs,
  values,
  onChange,
}: {
  knobs: readonly DemoKnob[]
  values: DemoValues
  onChange: (key: string, value: number | string) => void
}) {
  const scopeRef = useRef<HTMLDivElement>(null)

  useGsapScope(scopeRef, ({ gsap, qa }) => {
    playKnobTracks(gsap, qa('[data-knob-row]'), qa('[data-track-shimmer]'), qa('[data-track-glow]'))
  })

  return (
    <div ref={scopeRef} className="flex flex-col gap-3">
      {knobs.map((knob) => {
        if (knob.type === 'range') {
          const value = Number(values[knob.key] ?? knob.default)
          return (
            <RangeKnobRow
              key={knob.key}
              knob={knob}
              value={value}
              onChange={(next) => onChange(knob.key, next)}
            />
          )
        }
        const current = String(values[knob.key] ?? knob.default)
        return (
          <div
            key={knob.key}
            data-knob-row=""
            className="flex flex-col gap-2.5 rounded-2xl border border-border/65 bg-background/60 px-3.5 py-3"
          >
            <span className="text-sm font-medium text-foreground">{knob.label}</span>
            <div className="flex flex-wrap gap-2">
              {knob.options.map((option) => (
                <Chip
                  key={option.value}
                  selected={current === option.value}
                  onClick={() => onChange(knob.key, option.value)}
                >
                  {option.label}
                </Chip>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
