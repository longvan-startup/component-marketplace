'use client'

/** Four distinct physical ON/OFF mechanical switch specimens for TactileSwitchStudio. */
interface SwitchProps {
  checked: boolean
  label: string
  bounce: number
  onToggle: () => void
}

const easingFor = (bounce: number) =>
  `cubic-bezier(0.22, ${(1 + Math.max(0, Math.min(30, bounce)) * 0.014).toFixed(2)}, 0.36, 1)`

/** 01 — Machined Braun aluminum slide switch with recessed channel and LED jewel. */
export function BraunSlideSwitch({ checked, label, bounce, onToggle }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      data-tactile-switch="braun"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-11 w-[84px] cursor-pointer rounded-full border p-1 transition-[background-color,border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
        checked
          ? 'border-emerald-400/45 bg-[#122620] shadow-[inset_0_2px_7px_rgba(0,0,0,0.65)]'
          : 'border-white/14 bg-[#0d0e13] shadow-[inset_0_2px_7px_rgba(0,0,0,0.75)]'
      }`}
    >
      <span
        className="flex size-[34px] items-center justify-center gap-0.5 rounded-full bg-linear-to-b from-[#f6f6f8] to-[#c4c8d4] shadow-[0_3px_8px_rgba(0,0,0,0.55),inset_0_1px_0_#ffffff] transition-transform duration-300"
        style={{
          transform: checked ? 'translateX(40px)' : 'translateX(0px)',
          transitionTimingFunction: easingFor(bounce),
        }}
      >
        <span className="h-3.5 w-[1.5px] rounded-full bg-black/25" />
        <span className="h-3.5 w-[1.5px] rounded-full bg-black/25" />
      </span>
    </button>
  )
}

/** 02 — Studio 3D I / O see-saw rocker switch with physical tilt and amber edge bar. */
export function StudioRockerSwitch({ checked, label, bounce, onToggle }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      data-tactile-switch="rocker"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      style={{ perspective: '320px' }}
      className="relative h-11 w-[92px] cursor-pointer rounded-xl border border-white/12 bg-[#0b0c10] p-1 shadow-[inset_0_3px_8px_rgba(0,0,0,0.8)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70"
    >
      <span
        style={{
          transform: checked ? 'rotateY(13deg)' : 'rotateY(-13deg)',
          transitionTimingFunction: easingFor(bounce),
        }}
        className="grid h-full w-full grid-cols-2 items-center rounded-lg border border-white/16 bg-linear-to-r from-[#232632] via-[#1c1e28] to-[#272a36] font-mono text-xs font-bold shadow-[0_4px_10px_rgba(0,0,0,0.55)] transition-transform duration-250"
      >
        <span className={checked ? 'text-[#5b6070]' : 'text-zinc-200'}>O</span>
        <span className={checked ? 'text-amber-400' : 'text-[#5b6070]'}>I</span>
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-2 top-1/2 h-4 w-1 -translate-y-1/2 rounded-full transition-colors duration-200 ${
          checked ? 'bg-amber-400' : 'bg-white/10'
        }`}
      />
    </button>
  )
}

/** 03 — Tactile Day / Night sky switch sliding cleanly between sun and crescent moon. */
export function DayNightSwitch({ checked, label, bounce, onToggle }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      data-tactile-switch="theme"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-11 w-[86px] cursor-pointer overflow-hidden rounded-full border p-1 transition-[background-color,border-color] duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
        checked ? 'border-indigo-400/35 bg-[#121629]' : 'border-amber-300/45 bg-[#e8dfc8]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-3 top-2.5 size-1 rounded-full bg-indigo-200 transition-opacity duration-200 ${
          checked ? 'opacity-90' : 'opacity-0'
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-6 bottom-2.5 size-1 rounded-full bg-indigo-200/70 transition-opacity duration-200 ${
          checked ? 'opacity-80' : 'opacity-0'
        }`}
      />
      <span
        style={{
          transform: checked ? 'translateX(42px)' : 'translateX(0px)',
          transitionTimingFunction: easingFor(bounce),
        }}
        className={`grid size-[34px] place-items-center rounded-full shadow-[0_3px_8px_rgba(0,0,0,0.35)] transition-[transform,background-color] duration-300 ${
          checked ? 'bg-[#d9e0ff] text-[#151a30]' : 'bg-[#f59e0b] text-[#fffbeb]'
        }`}
      >
        <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
          {checked ? (
            <path d="M13.5 12.8A5.5 5.5 0 0 1 7.2 6.5a5.5 5.5 0 1 0 6.3 6.3Z" fill="currentColor" />
          ) : (
            <circle cx="10" cy="10" r="4.2" fill="currentColor" />
          )}
        </svg>
      </span>
    </button>
  )
}

/** 04 — Lateral mechanical safety breaker switching cleanly between SAFE and ARMED. */
export function SafetyBreakerSwitch({ checked, label, bounce, onToggle }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      data-tactile-switch="breaker"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative flex h-11 w-[104px] cursor-pointer items-center rounded-xl border p-1 transition-[background-color,border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/70 ${
        checked
          ? 'border-rose-400/55 bg-[#2a1218] shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]'
          : 'border-white/14 bg-[#101218] shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-2.5 font-mono text-[9px] font-bold tracking-[0.08em] transition-opacity ${
          checked ? 'text-rose-300 opacity-100' : 'opacity-0'
        }`}
      >
        ON
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-2.5 font-mono text-[9px] font-bold tracking-[0.08em] transition-opacity ${
          checked ? 'opacity-0' : 'text-[#6c7184] opacity-100'
        }`}
      >
        OFF
      </span>
      <span
        style={{
          transform: checked ? 'translateX(54px)' : 'translateX(0px)',
          transitionTimingFunction: easingFor(bounce),
        }}
        className={`flex h-8 w-10 items-center justify-center gap-1 rounded-lg border transition-[transform,background-color,border-color] duration-250 ${
          checked
            ? 'border-rose-300/60 bg-linear-to-b from-rose-500 to-rose-700 shadow-[0_3px_8px_rgba(0,0,0,0.5)]'
            : 'border-white/20 bg-linear-to-b from-[#343846] to-[#222530] shadow-[0_3px_8px_rgba(0,0,0,0.55)]'
        }`}
      >
        <span className="h-3.5 w-[1.5px] rounded-full bg-white/45" />
        <span className="h-3.5 w-[1.5px] rounded-full bg-white/45" />
        <span className="h-3.5 w-[1.5px] rounded-full bg-white/45" />
      </span>
    </button>
  )
}
