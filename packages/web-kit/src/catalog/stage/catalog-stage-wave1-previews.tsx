'use client'

import { Wave1HardwarePreview } from './wave1-hardware-previews'
import { Wave2StagePreview } from './wave2-previews'
import { Wave3AudioStagePreview } from './wave3-audio-previews'
import { Wave3StagePreview } from './wave3-previews'

/** Bespoke miniature card posters for Wave 1, Wave 2 & Wave 3 craft components. */
export const WAVE1_STAGE_SLUGS = [
  'sand-earth-globe',
  'glyph-morph-cube',
  'still-pond-ripple',
  'fluid-ink-ribbon',
  'mono-color-curtain',
  'kinetic-otp-vault',
  'tactile-controls',
  'sculpted-buttons',
  'rotary-knob',
  'hold-to-confirm',
  'live-order-book',
  'spring-file-stack',
  'vietqr-transfer-pad',
  'balance-vault-card',
  'manga-spread-reader',
  'manga-volume-shelf',
  'tactile-volume-slider',
  'studio-eq-mixer',
  'spectrum-audio-player',
] as const

export type Wave1StageSlug = (typeof WAVE1_STAGE_SLUGS)[number]

const EARTH_DOTS =
  '36,36 42,34 48,38 52,46 56,52 44,52 38,44 64,34 70,38 76,42 72,48 66,52 74,56 80,48 62,62 68,66 30,56 36,62 40,68 52,28 58,30 78,62 82,66'
    .split(' ')
    .map((pair) => pair.split(',').map(Number) as [number, number])

const CUBE_FACES = [
  ['70,12 116,38 70,64 24,38', 'rgba(235,236,244,0.08)', 'rgba(255,255,255,0.16)'],
  ['24,38 70,64 70,114 24,88', 'rgba(152,156,176,0.08)', 'rgba(255,255,255,0.12)'],
  ['116,38 70,64 70,114 116,88', 'rgba(95,99,120,0.1)', 'rgba(255,255,255,0.1)'],
] as const

const CUBE_GLYPHS = ['#', '@', '%', '*', '7', '1', '0', '+'] as const

export function Wave1StagePreview({ slug }: { slug: Wave1StageSlug }) {
  if (
    slug === 'tactile-volume-slider' ||
    slug === 'studio-eq-mixer' ||
    slug === 'spectrum-audio-player'
  ) {
    return <Wave3AudioStagePreview slug={slug} />
  }
  if (
    slug === 'vietqr-transfer-pad' ||
    slug === 'balance-vault-card' ||
    slug === 'manga-spread-reader' ||
    slug === 'manga-volume-shelf'
  ) {
    return <Wave3StagePreview slug={slug} />
  }
  if (slug === 'live-order-book' || slug === 'spring-file-stack') {
    return <Wave2StagePreview slug={slug} />
  }
  if (slug === 'rotary-knob' || slug === 'hold-to-confirm' || slug === 'sculpted-buttons') {
    return <Wave1HardwarePreview slug={slug} />
  }

  if (slug === 'sand-earth-globe') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#080a12]">
        <div
          data-gal-spin=""
          className="relative size-28 rounded-full border border-amber-300/25 bg-radial from-[#171d2c] via-[#0c0f18] to-[#06070d] shadow-[inset_-8px_-8px_20px_rgba(0,0,0,0.75)]"
        >
          <svg viewBox="0 0 112 112" className="h-full w-full" aria-hidden="true">
            <ellipse
              cx="56"
              cy="56"
              rx="52"
              ry="18"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            {EARTH_DOTS.map(([x, y], i) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={i % 4 === 0 ? 2.1 : 1.5}
                fill={i % 5 === 0 ? '#fef08a' : '#eab354'}
                opacity={0.78}
              />
            ))}
          </svg>
        </div>
      </div>
    )
  }

  if (slug === 'glyph-morph-cube') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0f1016]">
        <svg viewBox="0 0 140 124" className="h-28 w-32" aria-hidden="true">
          {CUBE_FACES.map(([points, fill, stroke]) => (
            <polygon key={points} points={points} fill={fill} stroke={stroke} />
          ))}
          {CUBE_GLYPHS.map((ch, idx) => (
            <text
              key={ch}
              data-gal-fade=""
              x={44 + (idx % 4) * 18}
              y={42 + Math.floor(idx / 4) * 26}
              fill={idx % 2 === 0 ? '#c4b5fd' : '#f4f4f8'}
              fontSize="12"
              fontFamily="monospace"
              fontWeight="700"
              textAnchor="middle"
            >
              {ch}
            </text>
          ))}
        </svg>
      </div>
    )
  }

  if (slug === 'still-pond-ripple') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-linear-to-b from-[#08151f] to-[#0e222e]">
        <span className="size-10 rounded-full border border-sky-200/45" data-gal-fade="" />
        <span className="absolute size-20 rounded-full border border-sky-200/25" data-gal-fade="" />
        <span className="absolute size-32 rounded-full border border-sky-200/14" data-gal-fade="" />
        <span className="absolute left-[34%] top-[62%] h-3 w-5 rounded-full bg-[#1a2b34] opacity-80" />
        <span className="absolute right-[28%] top-[56%] h-4 w-6 rounded-full bg-[#24343c] opacity-75" />
      </div>
    )
  }

  if (slug === 'fluid-ink-ribbon') {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#04050d]">
        <div
          className="absolute -inset-6 opacity-90"
          style={{
            background:
              'radial-gradient(62% 48% at 32% 44%, #2440e8 0%, #101e78 46%, transparent 74%), radial-gradient(58% 42% at 72% 58%, #4d64ff 0%, #16268c 42%, transparent 72%)',
          }}
        />
        <span
          data-gal-shimmer=""
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-indigo-300/30 to-transparent"
        />
      </div>
    )
  }

  if (slug === 'mono-color-curtain') {
    return (
      <div className="relative flex h-full w-full overflow-hidden bg-[#0f1117]">
        <div className="h-full w-1/2 bg-linear-to-br from-[#3b3d44] via-[#71747c] to-[#1e2026]" />
        <div className="h-full w-1/2 bg-linear-to-br from-[#1f568e] via-[#e28755] to-[#143757]" />
        <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white shadow-md">
          <span className="absolute left-1/2 top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-zinc-950 font-mono text-[9px] text-white">
            ‹›
          </span>
        </div>
      </div>
    )
  }

  if (slug === 'kinetic-otp-vault') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0f1016] px-6">
        <div className="relative flex gap-1.5 overflow-hidden rounded-xl border border-white/10 bg-[#171923] p-2">
          <span
            data-gal-shimmer=""
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-emerald-400/35 to-transparent"
          />
          {['1', '2', '3', '4', '5', '6'].map((d) => (
            <span
              key={d}
              className="grid h-8 w-6 place-items-center rounded-md border border-emerald-400/45 bg-[#0e1017] font-mono text-xs font-bold text-emerald-300"
            >
              {d}
            </span>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#121319] px-5">
      <div className="grid w-full max-w-[168px] grid-cols-2 gap-2">
        <div className="flex h-9 items-center justify-end rounded-full border border-emerald-400/45 bg-[#122620] p-1">
          <span className="size-6 rounded-full bg-linear-to-b from-[#f5f5f7] to-[#c7cad4] shadow" />
        </div>
        <div className="grid h-9 grid-cols-2 place-items-center rounded-lg border border-white/15 bg-[#1b1d26] font-mono text-[9px] font-bold">
          <span className="text-zinc-500">O</span>
          <span className="text-amber-400">I</span>
        </div>
        <div className="flex h-9 items-center justify-end rounded-full border border-indigo-400/40 bg-[#121629] p-1">
          <span className="size-6 rounded-full bg-indigo-200 shadow" />
        </div>
        <div className="flex h-9 items-center justify-end rounded-lg border border-rose-400/50 bg-[#2a1218] p-1">
          <span className="h-6 w-7 rounded bg-rose-500 shadow" />
        </div>
      </div>
    </div>
  )
}
