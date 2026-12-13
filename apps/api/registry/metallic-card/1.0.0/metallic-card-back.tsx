'use client'

/** Back physical surface for MetallicIdentityCard (magnetic stripe, barcode, hold CVV). */
import type { CardMaterialPreset } from './metallic-card-data'

export interface CardBackCopy {
  holdCvv: string
  verified: string
  authorized: string
  flipFront: string
}

const BRUSH_GRAIN =
  'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)'

const BARCODE_BARS = [
  { id: 'b0', w: 3 },
  { id: 'b1', w: 1 },
  { id: 'b2', w: 2 },
  { id: 'b3', w: 4 },
  { id: 'b4', w: 1 },
  { id: 'b5', w: 3 },
  { id: 'b6', w: 2 },
  { id: 'b7', w: 1 },
  { id: 'b8', w: 3 },
  { id: 'b9', w: 2 },
  { id: 'b10', w: 4 },
  { id: 'b11', w: 1 },
  { id: 'b12', w: 2 },
  { id: 'b13', w: 3 },
  { id: 'b14', w: 1 },
  { id: 'b15', w: 2 },
]

export function MetallicCardBack({
  preset,
  copy,
  cvvVisible,
  onHoldStart,
  onHoldEnd,
  onFlip,
  hidden,
}: {
  preset: CardMaterialPreset
  copy: CardBackCopy
  cvvVisible: boolean
  onHoldStart: () => void
  onHoldEnd: () => void
  onFlip: () => void
  hidden: boolean
}) {
  const isId = preset.id === 'id'
  return (
    <div
      aria-hidden={hidden}
      className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[20px] py-5 [backface-visibility:hidden] [transform:rotateY(180deg)] ${
        hidden ? 'pointer-events-none' : ''
      }`}
      style={{
        background: `${BRUSH_GRAIN}, ${preset.backSurface}`,
        border: `1px solid ${preset.border}`,
        color: preset.ink,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 24px 48px rgba(0,0,0,0.42)',
      }}
    >
      <button
        type="button"
        tabIndex={hidden ? -1 : 0}
        aria-label={copy.flipFront}
        onClick={onFlip}
        className="absolute inset-0 z-0 cursor-pointer rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
      />
      <div className="pointer-events-none relative z-10 h-10 w-full bg-[#090a0d] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]" />

      <div className="relative z-10 flex items-center justify-between gap-3 px-5 sm:px-6">
        <div className="pointer-events-none flex-1 rounded-md border border-black/15 bg-white/85 px-3 py-2 text-[#18181b]">
          <p className="font-mono text-[9px] tracking-[0.14em] text-[#6b7280]">{copy.authorized}</p>
          <p className="mt-0.5 font-serif text-sm italic tracking-wide">{preset.holder}</p>
        </div>
        <button
          type="button"
          data-card-cvv=""
          tabIndex={hidden ? -1 : 0}
          onPointerDown={onHoldStart}
          onPointerUp={onHoldEnd}
          onPointerLeave={onHoldEnd}
          onPointerCancel={onHoldEnd}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') onHoldStart()
          }}
          onKeyUp={onHoldEnd}
          className="relative z-20 cursor-pointer rounded-md border border-black/20 bg-black/80 px-3 py-2 text-right font-mono text-[#f4f4f6] transition-transform active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <span className="block text-[9px] tracking-wider text-white/65">{copy.holdCvv}</span>
          <span className="mt-0.5 block text-sm font-semibold tabular-nums tracking-[0.2em]">
            {cvvVisible ? preset.cvv : '•••'}
          </span>
        </button>
      </div>

      <div className="pointer-events-none relative z-10 flex items-end justify-between px-5 sm:px-6">
        <div className="flex h-6 items-end gap-[2px] opacity-70" aria-hidden="true">
          {BARCODE_BARS.map((bar) => (
            <span
              key={bar.id}
              className="block h-full bg-current"
              style={{ width: `${bar.w}px` }}
            />
          ))}
        </div>
        <p className="font-mono text-[10px] tracking-[0.14em]" style={{ color: preset.mutedInk }}>
          {isId ? copy.verified : preset.serial}
        </p>
      </div>
    </div>
  )
}
