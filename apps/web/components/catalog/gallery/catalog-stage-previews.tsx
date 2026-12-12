'use client'

/**
 * True-material miniature posters for the five tactile craft components.
 * Each piece carries its own physical palette (Braun ivory, Swiss aluminum,
 * folded paper, Linear graphite, Solari matte steel) with upper-weighted
 * framing that leaves clean breathing room for full-bleed card docks.
 */
const RULER_TICKS = [
  10, 12, 16, 12, 22, 14, 18, 28, 36, 44, 34, 24, 18, 14, 22, 12, 16, 12, 10,
].map((h, idx) => ({ id: `t${idx}`, h, center: idx === 9 }))
const FLAP_ROW_A = [
  { id: 'a0', ch: 'L' },
  { id: 'a1', ch: 'U' },
  { id: 'a2', ch: 'V' },
  { id: 'a3', ch: 'A' },
] as const
const FLAP_ROW_B = [
  { id: 'b0', ch: '6' },
  { id: 'b1', ch: '0' },
  { id: 'b2', ch: 'F' },
  { id: 'b3', ch: 'P' },
  { id: 'b4', ch: 'S' },
] as const

export function VinylSleevePreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#f3efe6] px-6 pb-20 pt-10">
      <div className="relative flex size-[132px] items-center justify-center rounded-[20px] border border-black/10 bg-linear-to-br from-[#e7e3da] to-[#d9d4c9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_12px_26px_rgba(28,27,25,0.18)]">
        <div className="relative flex size-[102px] items-center justify-center rounded-full bg-[#141414] shadow-md">
          <div
            data-gal-spin=""
            className="absolute inset-1 rounded-full"
            style={{
              background:
                'repeating-radial-gradient(circle at center, rgba(255,255,255,0.06) 0 1px, transparent 1px 4px), conic-gradient(from 25deg, rgba(255,255,255,0.16) 0deg, transparent 46deg, transparent 170deg, rgba(255,255,255,0.12) 205deg, transparent 250deg)',
            }}
          />
          <span className="relative z-10 grid size-9 place-items-center rounded-full bg-[#d94e28] shadow-inner">
            <span className="size-2 rounded-full bg-[#e7e3da]" />
          </span>
        </div>
        <span className="absolute right-2.5 top-2.5 size-4 rounded-full bg-linear-to-br from-[#c6c1b7] to-[#9c978d] shadow-xs">
          <span className="absolute left-[7px] top-2 block h-16 w-[2px] origin-top rotate-20 rounded-full bg-[#f4f2ec]">
            <span className="absolute -bottom-1 -left-[3px] block h-2.5 w-2 rotate-12 rounded-[1px] bg-[#1d1c1a]" />
          </span>
        </span>
      </div>
    </div>
  )
}

export function VernierRulerPreview() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#e9e8e3] px-6 pb-20 pt-10 text-[#181817]">
      <div className="flex items-baseline gap-1.5 font-mono">
        <span className="text-3xl font-bold tracking-tight text-[#141413]">085</span>
        <span className="text-[11px] font-semibold text-[#71706a]">mm</span>
      </div>
      <div className="relative flex h-14 w-full max-w-[236px] items-end justify-between overflow-hidden rounded-xl border border-black/14 bg-linear-to-b from-[#f7f6f2] to-[#dfddd6] px-3 pb-2 shadow-sm">
        {RULER_TICKS.map((tick) => (
          <span
            key={tick.id}
            className={`block w-[1.5px] rounded-full ${tick.center ? 'bg-[#d9381e]' : 'bg-[#181817]/55'}`}
            style={{ height: `${tick.h}px` }}
          />
        ))}
        <span className="pointer-events-none absolute inset-y-1.5 left-1/2 w-[2px] -translate-x-1/2 bg-[#d9381e]" />
      </div>
    </div>
  )
}

export function PaperFoldPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#e4e2dc] px-6 pb-20 pt-10 [perspective:680px]">
      <div className="w-full max-w-[206px] [transform-style:preserve-3d]">
        <div className="rounded-t-lg border border-b-0 border-black/10 bg-[#fcfbf8] px-3.5 py-2.5 shadow-sm">
          <span className="block font-mono text-[8px] tracking-widest text-[#827e75]">
            RECEIPT · #LV-4082
          </span>
          <span className="mt-0.5 block text-[11px] font-bold text-[#161513]">Luva Studio Pro</span>
        </div>
        <div className="relative origin-top border-x border-t border-dashed border-black/15 bg-[#f2f0ea] px-3.5 py-2.5 [transform:rotateX(-24deg)]">
          <div className="flex justify-between font-mono text-[9px] text-[#3f3d38]">
            <span>Tier</span>
            <span className="font-semibold text-[#161513]">Pro MIT</span>
          </div>
        </div>
        <div className="relative -mt-1 origin-top rounded-b-lg border border-t border-dashed border-black/15 bg-[#fcfbf8] px-3.5 py-2.5 shadow-[0_12px_20px_rgba(28,27,25,0.16)] [transform:rotateX(16deg)]">
          <div className="flex justify-between font-mono text-[9px] text-[#3f3d38]">
            <span>Registry</span>
            <span className="font-semibold text-[#161513]">@luva/*</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function CommandVaultPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#111113] px-5 pb-20 pt-10">
      <div className="w-full max-w-[242px] overflow-hidden rounded-xl border border-white/12 bg-[#17171a] shadow-lg">
        <div className="flex items-center gap-3 border-b border-white/8 px-3 py-1.5 font-mono text-[9.5px]">
          <span className="border-b border-white pb-0.5 font-semibold text-white">bun</span>
          <span className="text-[#7c7c86]">pnpm</span>
          <span className="text-[#7c7c86]">npm</span>
        </div>
        <div className="relative flex items-center justify-between gap-2 overflow-hidden px-3 py-3 font-mono text-[10.5px]">
          <span className="truncate text-[#f4f4f6]">
            <span className="text-[#8c8c98]">bunx</span> @luva/vernier
          </span>
          <span className="shrink-0 rounded-md border border-white/15 bg-[#242429] px-2 py-0.5 text-[9px] font-semibold text-white">
            Copy
          </span>
          <span
            data-gal-shimmer=""
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/14 to-transparent"
          />
        </div>
      </div>
    </div>
  )
}

export function SplitFlapPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#1a1918] px-5 pb-20 pt-10">
      <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-[#111110] p-3 shadow-inner">
        <div className="flex gap-1">
          {FLAP_ROW_A.map((tile) => (
            <span
              key={tile.id}
              data-gal-fade=""
              className="relative flex h-9 w-7 items-center justify-center rounded-[4px] bg-[#232220] font-mono text-base font-bold text-[#f4f1ea] shadow-sm"
            >
              {tile.ch}
              <span className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-black/85" />
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          {FLAP_ROW_B.map((tile) => (
            <span
              key={tile.id}
              data-gal-fade=""
              className="relative flex h-9 w-7 items-center justify-center rounded-[4px] bg-[#232220] font-mono text-base font-bold text-[#f4f1ea] shadow-sm"
            >
              {tile.ch}
              <span className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-black/85" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
