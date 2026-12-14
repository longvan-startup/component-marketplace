'use client'

/** Padlock header badge and interactive demo actions for KineticOtpVault. */
export function otpSlotClass(phase: 'idle' | 'ok' | 'err', isActive: boolean): string {
  const base =
    'h-12 w-full min-w-0 rounded-xl border bg-[#0f1017] text-center font-mono text-lg font-bold tabular-nums outline-none transition-[border-color,box-shadow,color] duration-150 sm:h-13 sm:text-xl'
  if (phase === 'ok') {
    return `${base} border-emerald-400/70 text-emerald-300 shadow-[0_0_0_1px_rgba(52,211,153,0.25)]`
  }
  if (phase === 'err') return `${base} border-rose-500/75 text-rose-300`
  if (isActive) {
    return `${base} border-violet-400 text-white shadow-[0_0_0_2px_rgba(167,139,250,0.24)]`
  }
  return `${base} border-white/12 text-[#f4f4f6]`
}

export function OtpVaultHeader({
  phase,
  kicker,
  title,
}: {
  phase: 'idle' | 'ok' | 'err'
  kicker: string
  title: string
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <div
        className={`grid size-10 place-items-center rounded-xl border transition-colors duration-300 ${
          phase === 'ok'
            ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
            : phase === 'err'
              ? 'border-rose-400/50 bg-rose-500/15 text-rose-300'
              : 'border-white/12 bg-white/[0.04] text-[#c7cbd8]'
        }`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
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
      <p className="font-mono text-[10px] tracking-[0.16em] text-[#848a9c]">{kicker}</p>
      <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">{title}</h2>
    </div>
  )
}

export function OtpVaultActions({
  soundOn,
  labels,
  onTryOk,
  onTryErr,
  onReset,
  onToggleSound,
}: {
  soundOn: boolean
  labels: { demoOk: string; demoErr: string; resetBtn: string; soundOn: string; soundOff: string }
  onTryOk: () => void
  onTryErr: () => void
  onReset: () => void
  onToggleSound: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
      <button
        type="button"
        data-otp-ok=""
        onClick={onTryOk}
        className="cursor-pointer whitespace-nowrap rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/20"
      >
        {labels.demoOk}
      </button>
      <button
        type="button"
        data-otp-err=""
        onClick={onTryErr}
        className="cursor-pointer whitespace-nowrap rounded-full border border-rose-400/35 bg-rose-500/12 px-3 py-1.5 font-mono text-[11px] font-semibold text-rose-200 transition-colors hover:bg-rose-500/20"
      >
        {labels.demoErr}
      </button>
      <button
        type="button"
        onClick={onReset}
        className="cursor-pointer whitespace-nowrap rounded-full border border-white/14 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-[#c4c8d4] hover:bg-white/[0.1]"
      >
        {labels.resetBtn}
      </button>
      <button
        type="button"
        aria-pressed={soundOn}
        onClick={onToggleSound}
        className="cursor-pointer whitespace-nowrap rounded-full border border-white/14 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-[#c4c8d4] hover:bg-white/[0.1]"
      >
        {soundOn ? labels.soundOn : labels.soundOff}
      </button>
    </div>
  )
}
