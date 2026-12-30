'use client'

/** Footer action bar for KineticOtpVault supporting optional resend and demo actions. */
export interface OtpVaultActionLabels {
  demoOk: string
  demoErr: string
  resendBtn?: string
  resetBtn: string
  soundOn: string
  soundOff: string
}

export function OtpVaultActions({
  soundOn,
  labels,
  showDemoActions = true,
  disabled = false,
  busy = false,
  onTryOk,
  onTryErr,
  onResend,
  onReset,
  onToggleSound,
}: {
  soundOn: boolean
  light?: boolean
  labels: OtpVaultActionLabels
  showDemoActions?: boolean
  disabled?: boolean
  busy?: boolean
  onTryOk: () => void
  onTryErr: () => void
  onResend?: () => void
  onReset: () => void
  onToggleSound: () => void
}) {
  const locked = disabled || busy
  const hasLeading = showDemoActions || Boolean(onResend)

  return (
    <div className="kov-footer">
      {hasLeading ? (
        <div className="kov-footer-group">
          {showDemoActions ? (
            <>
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
            </>
          ) : null}
          {onResend ? (
            <button
              type="button"
              data-otp-resend=""
              disabled={locked}
              onClick={onResend}
              className="kov-btn kov-btn--ghost"
            >
              {labels.resendBtn ?? 'Resend code'}
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="kov-footer-group kov-footer-group--end">
        <button
          type="button"
          disabled={locked}
          onClick={onReset}
          className="kov-btn kov-btn--ghost"
        >
          {labels.resetBtn}
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-pressed={soundOn}
          aria-label={soundOn ? labels.soundOn : labels.soundOff}
          title={soundOn ? labels.soundOn : labels.soundOff}
          onClick={onToggleSound}
          className={soundOn ? 'kov-icon-btn kov-icon-btn--active' : 'kov-icon-btn'}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5 6 9H3v6h3l5 4z" />
            {soundOn ? (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.5 5.5a9 9 0 0 1 0 13" />
              </>
            ) : (
              <>
                <path d="m22 9-6 6" />
                <path d="m16 9 6 6" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  )
}
