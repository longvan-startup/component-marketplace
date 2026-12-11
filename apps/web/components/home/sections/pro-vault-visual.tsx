/**
 * Layered refractive orb and orbital rings decorative visual for the Home VIP Pro banner.
 */
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'

export function ProVaultVisual() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto flex h-44 w-64 shrink-0 items-center justify-center sm:w-72 lg:mx-0"
    >
      {/* Outer clockwise prism orbital ring */}
      <div
        data-vip-orbit="cw"
        className="absolute size-44 rounded-full border border-dashed border-violet-300/35"
      >
        <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-violet-200 shadow-[0_0_10px_white]" />
      </div>

      {/* Inner counter-clockwise cyan-violet arc ring */}
      <div
        data-vip-orbit="ccw"
        className="absolute size-34 rounded-full border border-transparent border-r-violet-300/65 border-t-sky-300/60"
      />

      {/* Left fanned frosted UI card */}
      <div
        data-vip-float
        className="absolute left-3 top-8 flex h-24 w-20 -rotate-12 flex-col justify-between rounded-xl border border-white/20 bg-zinc-900/75 p-2.5 shadow-lg backdrop-blur-xs"
      >
        <div className="flex gap-1">
          <span className="h-1.5 w-3 rounded-full bg-violet-400/80" />
          <span className="h-1.5 w-2 rounded-full bg-white/30" />
        </div>
        <div className="flex items-end gap-1 pt-2">
          <span className="h-5 w-2.5 rounded-t-sm bg-violet-500/65" />
          <span className="h-8 w-2.5 rounded-t-sm bg-violet-300/80" />
          <span className="h-6 w-2.5 rounded-t-sm bg-sky-300/70" />
          <span className="h-4 w-2.5 rounded-t-sm bg-white/35" />
        </div>
      </div>

      {/* Right fanned frosted UI card */}
      <div
        data-vip-float
        className="absolute right-3 bottom-6 flex h-24 w-20 rotate-12 flex-col justify-between rounded-xl border border-violet-300/30 bg-zinc-900/75 p-2.5 shadow-lg backdrop-blur-xs"
      >
        <div className="h-8 rounded-lg border border-white/15 bg-gradient-to-br from-violet-500/40 via-transparent to-sky-400/25" />
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-white/35" />
          <div className="h-1.5 w-2/3 rounded-full bg-violet-300/60" />
        </div>
      </div>

      {/* Center refractive glass orb + PRO crest */}
      <div className="relative z-10 flex size-24 items-center justify-center rounded-full border border-white/55 bg-[radial-gradient(circle_at_30%_26%,rgba(255,255,255,0.78),rgba(167,139,250,0.42)_46%,rgba(56,189,248,0.28)_76%,rgba(12,10,24,0.85))] shadow-[0_0_48px_rgba(139,92,246,0.65),inset_0_-8px_18px_rgba(56,189,248,0.28)]">
        <div className="size-11 rounded-full border border-white/30 bg-white/10 blur-[1px]" />
        <span className="absolute -right-4 -top-2 rounded-badge border border-violet-200/50 bg-violet-600 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-[0_0_16px_rgba(139,92,246,0.9)]">
          {TIER_LABEL.pro}
        </span>
      </div>
    </div>
  )
}
