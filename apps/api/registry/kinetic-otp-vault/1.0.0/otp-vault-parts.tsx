'use client'

/** Padlock header badge and interactive demo actions for KineticOtpVault. */
export const OTP_SLOTS = [0, 1, 2, 3, 4, 5] as const
export const OTP_ERR_GLYPHS = ['#', '×', '!', '?', '*', '/'] as const

export function otpShellClass(light: boolean): string {
  return light
    ? 'border-zinc-300/90 bg-white text-zinc-900 shadow-[0_18px_42px_rgba(15,23,42,0.08)]'
    : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
}

export function otpStatusClass(phase: 'idle' | 'ok' | 'err', light: boolean): string {
  if (phase === 'ok') return light ? 'text-emerald-700' : 'text-emerald-300'
  if (phase === 'err') return light ? 'text-rose-700' : 'text-rose-300'
  return light ? 'text-zinc-500' : 'text-[#848a9c]'
}

export function otpSlotClass(
  phase: 'idle' | 'ok' | 'err',
  isActive: boolean,
  light = false,
): string {
  const surface = light ? 'bg-white' : 'bg-[#0f1017]'
  const base = `h-12 w-full min-w-0 rounded-xl border ${surface} text-center font-mono text-lg font-bold tabular-nums outline-none transition-[border-color,box-shadow,color] duration-150 sm:h-13 sm:text-xl`
  if (phase === 'ok') {
    return `${base} ${
      light
        ? 'border-emerald-500 text-emerald-700 shadow-[0_0_0_1px_rgba(16,185,129,0.25)]'
        : 'border-emerald-400/70 text-emerald-300 shadow-[0_0_0_1px_rgba(52,211,153,0.25)]'
    }`
  }
  if (phase === 'err') {
    return `${base} ${light ? 'border-rose-500 text-rose-700' : 'border-rose-500/75 text-rose-300'}`
  }
  if (isActive) {
    return `${base} ${
      light
        ? 'border-violet-600 text-zinc-900 shadow-[0_0_0_2px_rgba(124,58,237,0.2)]'
        : 'border-violet-400 text-white shadow-[0_0_0_2px_rgba(167,139,250,0.24)]'
    }`
  }
  return `${base} ${light ? 'border-zinc-300 text-zinc-900' : 'border-white/12 text-[#f4f4f6]'}`
}

export function OtpVaultHeader({
  phase,
  kicker,
  title,
  light = false,
}: {
  phase: 'idle' | 'ok' | 'err'
  kicker: string
  title: string
  light?: boolean
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <div
        className={`grid size-10 place-items-center rounded-xl border transition-colors duration-300 ${
          phase === 'ok'
            ? light
              ? 'border-emerald-500/50 bg-emerald-50 text-emerald-700'
              : 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
            : phase === 'err'
              ? light
                ? 'border-rose-500/50 bg-rose-50 text-rose-700'
                : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
              : light
                ? 'border-zinc-200 bg-zinc-100 text-zinc-700'
                : 'border-white/12 bg-white/[0.04] text-[#c7cbd8]'
        }`}
      >
        <svg
          width="19"
          height="19"
          viewBox="0 -2 24 26"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="overflow-visible"
          aria-hidden="true"
        >
          <rect x="5" y="11" width="14" height="10" rx="2.5" />
          <path
            d="M8 11V7a4 4 0 0 1 8 0v4"
            style={{
              transformOrigin: '16px 11px',
              transform: phase === 'ok' ? 'translateY(-2px) rotate(22deg)' : 'none',
              transition: 'transform 340ms cubic-bezier(0.22,1,0.36,1)',
            }}
          />
        </svg>
      </div>
      <p
        className={`font-mono text-[10px] tracking-[0.16em] ${light ? 'text-zinc-500' : 'text-[#848a9c]'}`}
      >
        {kicker}
      </p>
      <h2
        className={`text-base font-semibold tracking-tight sm:text-lg ${light ? 'text-zinc-900' : 'text-white'}`}
      >
        {title}
      </h2>
    </div>
  )
}

export function OtpVaultActions({
  soundOn,
  light = false,
  labels,
  onTryOk,
  onTryErr,
  onReset,
  onToggleSound,
}: {
  soundOn: boolean
  light?: boolean
  labels: { demoOk: string; demoErr: string; resetBtn: string; soundOn: string; soundOff: string }
  onTryOk: () => void
  onTryErr: () => void
  onReset: () => void
  onToggleSound: () => void
}) {
  const neutral = light
    ? 'border-zinc-300 bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
    : 'border-white/14 bg-white/[0.04] text-[#c4c8d4] hover:bg-white/[0.1]'
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
      <button
        type="button"
        data-otp-ok=""
        onClick={onTryOk}
        className={`cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
          light
            ? 'border-emerald-600/35 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            : 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/20'
        }`}
      >
        {labels.demoOk}
      </button>
      <button
        type="button"
        data-otp-err=""
        onClick={onTryErr}
        className={`cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
          light
            ? 'border-rose-600/35 bg-rose-50 text-rose-800 hover:bg-rose-100'
            : 'border-rose-400/35 bg-rose-500/12 text-rose-200 hover:bg-rose-500/20'
        }`}
      >
        {labels.demoErr}
      </button>
      <button
        type="button"
        onClick={onReset}
        className={`cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${neutral}`}
      >
        {labels.resetBtn}
      </button>
      <button
        type="button"
        aria-pressed={soundOn}
        onClick={onToggleSound}
        className={`cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${neutral}`}
      >
        {soundOn ? labels.soundOn : labels.soundOff}
      </button>
    </div>
  )
}
