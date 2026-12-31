'use client'

/** Quiet inline action row for KineticOtpVault (opt-in demo actions, resend, clear). */
export interface OtpVaultActionLabels {
  demoOk: string
  demoErr: string
  resendBtn?: string
  resetBtn: string
  soundOn: string
  soundOff: string
}

export function OtpVaultActions({
  labels,
  showDemoActions = false,
  showReset = false,
  disabled = false,
  busy = false,
  onTryOk,
  onTryErr,
  onResend,
  onReset,
}: {
  labels: OtpVaultActionLabels
  showDemoActions?: boolean
  showReset?: boolean
  disabled?: boolean
  busy?: boolean
  onTryOk: () => void
  onTryErr: () => void
  onResend?: () => void
  onReset: () => void
}) {
  const locked = disabled || busy
  if (!showDemoActions && !onResend && !showReset) return null

  return (
    <div className="kov-footer">
      {showDemoActions ? (
        <div className="kov-demo-row">
          <button
            type="button"
            data-otp-ok=""
            disabled={locked}
            onClick={onTryOk}
            className="kov-btn kov-btn--ok"
          >
            {labels.demoOk}
          </button>
          <button
            type="button"
            data-otp-err=""
            disabled={locked}
            onClick={onTryErr}
            className="kov-btn"
          >
            {labels.demoErr}
          </button>
        </div>
      ) : null}
      {onResend ? (
        <button
          type="button"
          data-otp-resend=""
          disabled={locked}
          onClick={onResend}
          className="kov-link"
        >
          {labels.resendBtn ?? 'Resend code'}
        </button>
      ) : null}
      {showReset ? (
        <button
          type="button"
          data-otp-reset=""
          disabled={locked}
          onClick={onReset}
          className="kov-link"
        >
          {labels.resetBtn}
        </button>
      ) : null}
    </div>
  )
}
