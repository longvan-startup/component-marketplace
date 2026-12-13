'use client'

import { useEffect, useRef, useState } from 'react'
import type { AdminStats } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { tweenTo } from '../../../lib/gsap'
import { SplitFlapCounter, StudioSurface } from '../studio-surface'

type DialMode = 'published' | 'drafts' | 'pro'

const CX = 130
const CY = 122
const START_DEG = -120
const SWEEP_DEG = 240
const TICKS = Array.from({ length: 49 }, (_, index) => {
  const ratio = index / 48
  const deg = START_DEG + ratio * SWEEP_DEG
  const rad = ((deg - 90) * Math.PI) / 180
  const major = index % 8 === 0
  const medium = index % 4 === 0 && !major
  const outer = 104
  const inner = major ? 86 : medium ? 92 : 96
  return {
    index,
    ratio,
    major,
    x1: CX + inner * Math.cos(rad),
    y1: CY + inner * Math.sin(rad),
    x2: CX + outer * Math.cos(rad),
    y2: CY + outer * Math.sin(rad),
  }
})

/* Precision 240-degree Vernier bezel dial inspired by Luva UI's Tactile
   Vernier Ruler. Switching between Live, Drafts and Pro glides the bezel
   vernier cursor smoothly around the scale and flips the center split-flap. */
export function VernierDial({ stats }: { stats: AdminStats }) {
  const t = useMessages().admin.overview
  const [mode, setMode] = useState<DialMode>('published')
  const cursorRef = useRef<SVGGElement>(null)

  const config: Record<
    DialMode,
    { label: string; count: number; ratio: number; stroke: string; dot: string }
  > = {
    published: {
      label: t.statPublished,
      count: stats.published,
      ratio: stats.total ? stats.published / stats.total : 0,
      stroke: 'var(--color-accent)',
      dot: 'bg-accent',
    },
    drafts: {
      label: t.statDrafts,
      count: stats.drafts,
      ratio: stats.total ? stats.drafts / stats.total : 0,
      stroke: 'var(--color-foreground)',
      dot: 'bg-foreground',
    },
    pro: {
      label: t.statPro,
      count: stats.pro,
      ratio: stats.total ? stats.pro / stats.total : 0,
      stroke: 'var(--color-primary)',
      dot: 'bg-primary',
    },
  }

  const active = config[mode]
  const percent = Math.round(active.ratio * 100)
  const targetDeg = START_DEG + active.ratio * SWEEP_DEG

  const placed = useRef(false)
  useEffect(() => {
    const cursor = cursorRef.current
    if (!cursor) return
    tweenTo(cursor, {
      rotation: targetDeg,
      svgOrigin: `${CX} ${CY}`,
      duration: placed.current ? 0.55 : 0.75,
      ease: 'power3.out',
    })
    placed.current = true
  }, [targetDeg])

  return (
    <StudioSurface className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/35 px-4 py-2.5 sm:px-5">
        <h2 className="whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {t.publishedShare}
        </h2>
        <div
          role="radiogroup"
          aria-label={t.dialModeLabel}
          className="inline-flex items-center gap-0.5 rounded-md border border-border bg-background p-0.5"
        >
          {(['published', 'drafts', 'pro'] as const).map((key) => {
            const selected = mode === key
            return (
              // biome-ignore lint/a11y/useSemanticElements: compact tactile mode switcher inside dial header
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setMode(key)}
                className={`rounded-[4px] px-2 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selected ? 'bg-card text-foreground shadow-2xs [[data-theme=dark]_&]:bg-muted-pressed' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {config[key].label}
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex flex-1 flex-col items-center justify-between gap-4 p-5">
        <div className="relative w-full max-w-[260px]">
          <svg viewBox="0 0 260 190" className="w-full overflow-visible" aria-hidden="true">
            <circle
              cx={CX}
              cy={CY}
              r="76"
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="1"
              strokeDasharray="2 4"
            />
            {TICKS.map((tick) => {
              const lit = tick.ratio <= active.ratio + 0.001 && active.count > 0
              return (
                <line
                  key={tick.index}
                  x1={tick.x1}
                  y1={tick.y1}
                  x2={tick.x2}
                  y2={tick.y2}
                  stroke={lit ? active.stroke : 'var(--color-border)'}
                  strokeWidth={tick.major ? 2.2 : 1.4}
                  strokeLinecap="round"
                  className="transition-[stroke] duration-300"
                />
              )
            })}
            <g ref={cursorRef}>
              <polygon points={`${CX},33 ${CX - 5},46 ${CX + 5},46`} fill={active.stroke} />
              <circle cx={CX} cy="43" r="1.6" fill="var(--color-card)" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-x-0 top-[46%] flex -translate-y-1/2 flex-col items-center gap-1.5">
            <SplitFlapCounter value={percent} minDigits={2} suffix="%" size="lg" />
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {active.count}/{stats.total} · {active.label}
            </p>
          </div>
        </div>
        <div className="grid w-full grid-cols-3 divide-x divide-border border-t border-border pt-3.5 text-center">
          {(['published', 'drafts', 'pro'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className="group flex flex-col items-center gap-0.5 px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] text-muted-foreground group-hover:text-foreground">
                <span aria-hidden="true" className={`size-1.5 rounded-[2px] ${config[key].dot}`} />
                {config[key].label}
              </span>
              <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                {config[key].count}
              </span>
            </button>
          ))}
        </div>
      </div>
    </StudioSurface>
  )
}
