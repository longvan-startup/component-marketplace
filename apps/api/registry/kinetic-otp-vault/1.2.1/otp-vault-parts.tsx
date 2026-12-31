'use client'

/** Header and inline status message for frameless KineticOtpVault. */
export const OTP_SLOTS = [0, 1, 2, 3, 4, 5] as const
export const OTP_ERR_GLYPHS = ['#', '×', '!', '?', '*', '/'] as const

export type OtpPhase = 'idle' | 'verifying' | 'ok' | 'err'

export { type OtpVaultActionLabels, OtpVaultActions } from './otp-vault-actions'

export function otpShellClass(_light?: boolean): string {
  return 'kov-sheet'
}

export function otpStatusClass(phase: OtpPhase, _light?: boolean): string {
  if (phase === 'ok') return 'kov-status kov-status--ok'
  if (phase === 'err') return 'kov-status kov-status--err'
  if (phase === 'verifying') return 'kov-status kov-status--verifying'
  return 'kov-status'
}

export function otpSlotClass(phase: OtpPhase, isActive: boolean, _light = false): string {
  if (phase === 'ok') return 'kov-cell kov-cell--ok'
  if (phase === 'err') return 'kov-cell kov-cell--err'
  if (phase === 'verifying') return 'kov-cell kov-cell--verifying'
  if (isActive) return 'kov-cell kov-cell--active'
  return 'kov-cell'
}

export function OtpVaultHeader({
  kicker,
  title,
}: {
  phase: OtpPhase
  kicker: string
  title: string
}) {
  return (
    <div className="kov-header">
      <h2 className="kov-title">{title}</h2>
      <p className="kov-subtitle">{kicker}</p>
    </div>
  )
}

export function OtpVaultStatus({ phase, message }: { phase: OtpPhase; message: string }) {
  const iconClass = phase === 'verifying' ? 'kov-status-icon kov-spinner' : 'kov-status-icon'
  return (
    <p role="status" aria-live="polite" className={otpStatusClass(phase)}>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={iconClass}
        aria-hidden="true"
      >
        {phase === 'ok' ? (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="m8.5 12.2 2.4 2.4 4.6-4.8" />
          </>
        ) : phase === 'err' ? (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4.5" />
            <path d="M12 16h.01" />
          </>
        ) : (
          <>
            <circle cx="12" cy="12" r="9" opacity="0.25" />
            <path d="M21 12a9 9 0 0 0-9-9" />
          </>
        )}
      </svg>
      <span>{message}</span>
    </p>
  )
}
