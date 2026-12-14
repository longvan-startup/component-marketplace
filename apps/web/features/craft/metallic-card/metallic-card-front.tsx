'use client'

/** Front physical surface for MetallicIdentityCard (Titanium, Studio ID, Private Gold). */
import type { CardMaterialPreset } from './metallic-card-data'

export interface CardFrontCopy {
  verified: string
  memberId: string
  department: string
  validThru: string
  flipBack: string
}

const BRUSH_GRAIN =
  'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)'

function EmvChip({ bg }: { bg: string }) {
  return (
    <div
      className="relative h-7 w-10 overflow-hidden rounded-[6px] border border-black/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55)] sm:h-9 sm:w-12 sm:rounded-[7px]"
      style={{ background: bg }}
    >
      <span className="absolute inset-y-0 left-1/3 w-px bg-black/25" />
      <span className="absolute inset-y-0 right-1/3 w-px bg-black/25" />
      <span className="absolute inset-x-0 top-1/3 h-px bg-black/25" />
      <span className="absolute inset-x-0 bottom-1/3 h-px bg-black/25" />
    </div>
  )
}

export function MetallicCardFront({
  preset,
  copy,
  sheenStrength,
  onFlip,
  hidden,
}: {
  preset: CardMaterialPreset
  copy: CardFrontCopy
  sheenStrength: number
  onFlip: () => void
  hidden: boolean
}) {
  const isId = preset.id === 'id'
  return (
    <div
      aria-hidden={hidden}
      className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[20px] p-3.5 sm:p-6 ${
        hidden ? 'pointer-events-none' : ''
      }`}
      style={{
        background: `${BRUSH_GRAIN}, ${preset.surface}`,
        border: `1px solid ${preset.border}`,
        color: preset.ink,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 24px 48px rgba(0,0,0,0.42)',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        transform: 'rotateY(0deg) translateZ(1px)',
        opacity: hidden ? 0 : 1,
        visibility: hidden ? 'hidden' : 'visible',
        transition: 'opacity 1ms linear 155ms, visibility 0s linear 155ms',
      }}
    >
      <button
        type="button"
        tabIndex={hidden ? -1 : 0}
        aria-label={copy.flipBack}
        onClick={onFlip}
        className="absolute inset-0 z-0 cursor-pointer rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: `calc(var(--sheen-op, 0.35) * ${(sheenStrength / 100).toFixed(2)})`,
          background: isId
            ? 'radial-gradient(240px circle at var(--sx, 50%) var(--sy, 35%), rgba(255,255,255,0.72), transparent 65%)'
            : 'radial-gradient(260px circle at var(--sx, 50%) var(--sy, 35%), rgba(255,255,255,0.34), transparent 62%)',
        }}
      />

      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span className="h-3 w-3 shrink-0 rounded-[3px] border border-current opacity-80 sm:h-3.5 sm:w-3.5" />
          <span className="truncate font-mono text-[10px] font-semibold tracking-[0.18em] sm:text-[11px] sm:tracking-[0.2em]">
            {preset.issuer}
          </span>
        </div>
        {isId ? (
          <span className="h-2.5 w-11 rounded-full border border-black/15 bg-black/10 shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)]" />
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5 opacity-70"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M8.5 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
            <path d="M12 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
            <path d="M15.5 3.5a12 12 0 0 1 0 17" strokeLinecap="round" />
          </svg>
        )}
      </div>

      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2.5 sm:gap-4">
        {isId ? (
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-black/15 bg-black/[0.06] font-mono text-xs font-semibold tracking-wider sm:h-12 sm:w-12 sm:rounded-xl sm:text-sm">
              ML
            </div>
            <div className="min-w-0">
              <p
                className="truncate font-mono text-[9px] tracking-[0.14em] sm:text-[10px] sm:tracking-[0.16em]"
                style={{ color: preset.mutedInk }}
              >
                {copy.department}
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold tracking-tight sm:text-sm">
                {preset.holder}
              </p>
            </div>
          </div>
        ) : (
          <EmvChip bg={preset.chipBg} />
        )}
        {isId ? (
          <span
            className="h-8 w-5 shrink-0 rounded-md border border-black/12 sm:h-10 sm:w-6"
            style={{
              background:
                'linear-gradient(160deg, rgba(255,255,255,0.85) 0%, rgba(196,210,224,0.7) 45%, rgba(229,214,185,0.75) 100%)',
            }}
          />
        ) : (
          <span
            className="truncate font-mono text-[9px] tracking-[0.16em] sm:text-[10px] sm:tracking-[0.18em]"
            style={{ color: preset.mutedInk }}
          >
            {preset.serial}
          </span>
        )}
      </div>

      <div className="pointer-events-none relative z-10 flex flex-col gap-1.5 sm:gap-2.5">
        <p className="truncate font-mono text-[13px] font-medium tracking-[0.11em] tabular-nums sm:text-[17px] sm:tracking-[0.14em]">
          {preset.number}
        </p>
        <div className="flex items-end justify-between gap-2 font-mono text-[9px] sm:text-[10px]">
          <div className="min-w-0">
            <p
              className="truncate tracking-[0.12em] sm:tracking-[0.14em]"
              style={{ color: preset.mutedInk }}
            >
              {isId ? copy.memberId : copy.verified}
            </p>
            <p className="mt-0.5 truncate text-[11px] font-semibold tracking-wider sm:text-xs">
              {isId ? preset.serial : preset.holder}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p
              className="tracking-[0.12em] sm:tracking-[0.14em]"
              style={{ color: preset.mutedInk }}
            >
              {copy.validThru}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold tabular-nums sm:text-xs">
              {preset.expiry}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
