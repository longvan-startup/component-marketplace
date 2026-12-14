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
      className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[20px] py-3 sm:py-5 ${
        hidden ? 'pointer-events-none' : ''
      }`}
      style={{
        background: `${BRUSH_GRAIN}, ${preset.backSurface}`,
        border: `1px solid ${preset.border}`,
        color: preset.ink,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 24px 48px rgba(0,0,0,0.42)',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        transform: 'rotateY(180deg) translateZ(1px)',
        opacity: hidden ? 0 : 1,
        visibility: hidden ? 'hidden' : 'visible',
        transition: 'opacity 1ms linear 155ms, visibility 0s linear 155ms',
      }}
    >
      <button
        type="button"
        tabIndex={hidden ? -1 : 0}
        aria-label={copy.flipFront}
        onClick={onFlip}
        className="absolute inset-0 z-0 cursor-pointer rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
      />
      <div className="pointer-events-none relative z-10 h-6 w-full shrink-0 bg-[#090a0d] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:h-10" />

      <div className="relative z-10 flex items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        <div className="pointer-events-none min-w-0 flex-1 rounded-md border border-black/15 bg-white/85 px-2.5 py-1.5 text-[#18181b] sm:px-3 sm:py-2">
          <p className="truncate font-mono text-[8px] tracking-[0.12em] text-[#6b7280] sm:text-[9px] sm:tracking-[0.14em]">
            {copy.authorized}
          </p>
          <p className="mt-0.5 truncate font-serif text-xs italic tracking-wide sm:text-sm">
            {preset.holder}
          </p>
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
          className="relative z-20 shrink-0 cursor-pointer rounded-md border border-black/20 bg-black/80 px-2.5 py-1.5 text-right font-mono text-[#f4f4f6] transition-transform active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:px-3 sm:py-2"
        >
          <span className="block whitespace-nowrap text-[8px] tracking-wider text-white/65 sm:text-[9px]">
            {copy.holdCvv}
          </span>
          <span className="mt-0.5 block text-xs font-semibold tabular-nums tracking-[0.18em] sm:text-sm sm:tracking-[0.2em]">
            {cvvVisible ? preset.cvv : '•••'}
          </span>
        </button>
      </div>

      <div className="pointer-events-none relative z-10 flex items-end justify-between gap-2 px-3 sm:px-6">
        <div className="flex h-4 shrink-0 items-end gap-[2px] opacity-70 sm:h-6" aria-hidden="true">
          {BARCODE_BARS.map((bar) => (
            <span
              key={bar.id}
              className="block h-full bg-current"
              style={{ width: `${bar.w}px` }}
            />
          ))}
        </div>
        <p
          className="truncate font-mono text-[9px] tracking-[0.12em] sm:text-[10px] sm:tracking-[0.14em]"
          style={{ color: preset.mutedInk }}
        >
          {isId ? copy.verified : preset.serial}
        </p>
      </div>
    </div>
  )
}
