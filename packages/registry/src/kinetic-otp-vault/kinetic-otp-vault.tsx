'use client'

/** Frameless 6-digit verification input with crisp monochrome ink focus and spring wave feedback. */
import './kinetic-otp-vault.css'
import './kinetic-otp-vault-states.css'
import './kinetic-otp-vault-motion.css'
import './kinetic-otp-vault-dx.css'
import {
  DEFAULT_OTP_LABELS,
  type KineticOtpVaultLabels,
  resolveOtpStatusText,
} from './otp-vault-labels'
import {
  OTP_SLOTS,
  OtpVaultActions,
  OtpVaultHeader,
  OtpVaultStatus,
  otpSlotClass,
} from './otp-vault-parts'
import { type OtpPreviewState, useOtpVault } from './use-otp-vault'

export type { KineticOtpVaultLabels, OtpPreviewState }

export interface KineticOtpVaultProps {
  expectedCode?: string
  vaultSpeed?: number
  previewState?: OtpPreviewState
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  disabled?: boolean
  sound?: boolean
  showDemoActions?: boolean
  labels?: Partial<KineticOtpVaultLabels>
  onComplete?: (code: string) => void
  onVerify?: (code: string) => boolean | Promise<boolean>
  onResend?: () => void
}

export function KineticOtpVault({
  expectedCode = '123456',
  vaultSpeed = 100,
  previewState = 'interactive',
  autoplayTick,
  theme = 'light',
  bare = false,
  disabled = false,
  sound = true,
  showDemoActions = false,
  labels,
  onComplete,
  onVerify,
  onResend,
}: KineticOtpVaultProps) {
  const m: KineticOtpVaultLabels = { ...DEFAULT_OTP_LABELS, ...labels }
  const {
    digits,
    hasInput,
    activeSlot,
    setActiveSlot,
    phase,
    isVerifying,
    inputRefs,
    railRef,
    beamRef,
    runPreset,
    setSlotDigit,
    onKeyDown,
    onPaste,
    reset,
  } = useOtpVault({
    expectedCode,
    vaultSpeed,
    previewState,
    autoplayTick,
    disabled,
    sound,
    onComplete,
    onVerify,
  })

  const inputsDisabled = disabled || isVerifying
  const statusText = resolveOtpStatusText(phase, m, showDemoActions, labels)
  const showReset = hasInput || phase !== 'idle'
  const showMeta = phase !== 'idle' || showDemoActions || Boolean(onResend) || showReset

  const renderCell = (slot: number) => (
    <input
      key={`digit-${slot}`}
      ref={(el) => {
        inputRefs.current[slot] = el
      }}
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={1}
      disabled={inputsDisabled}
      value={digits[slot] ?? ''}
      aria-label={`${m.digitPrefix} ${slot + 1}`}
      onFocus={() => setActiveSlot(slot)}
      onChange={(e) => setSlotDigit(slot, e.target.value)}
      onKeyDown={(e) => onKeyDown(slot, e)}
      onPaste={onPaste}
      className={otpSlotClass(phase, activeSlot === slot)}
    />
  )

  const railNode = (
    <div ref={railRef} className="kov-rail">
      <div
        ref={beamRef}
        aria-hidden="true"
        className={phase === 'err' ? 'kov-beam kov-beam--err' : 'kov-beam'}
      />
      <div className="kov-grid">
        {OTP_SLOTS.slice(0, 3).map(renderCell)}
        <span aria-hidden="true" className="kov-sep">
          –
        </span>
        {OTP_SLOTS.slice(3, 6).map(renderCell)}
      </div>
    </div>
  )

  return (
    <section
      aria-label={m.stageLabel}
      aria-busy={isVerifying || undefined}
      data-theme={theme}
      className="kov-root"
    >
      {bare ? (
        <div className="kov-bare">
          {railNode}
          {phase !== 'idle' ? <OtpVaultStatus phase={phase} message={statusText} /> : null}
        </div>
      ) : (
        <div className="kov-sheet">
          <OtpVaultHeader phase={phase} kicker={m.kicker} title={m.title} />
          {railNode}
          {showMeta ? (
            <div className="kov-meta">
              {phase !== 'idle' ? <OtpVaultStatus phase={phase} message={statusText} /> : null}
              <OtpVaultActions
                labels={m}
                showDemoActions={showDemoActions}
                showReset={showReset}
                disabled={disabled}
                busy={isVerifying}
                onTryOk={() => runPreset(expectedCode, true)}
                onTryErr={() => runPreset('948201', true)}
                onResend={onResend}
                onReset={reset}
              />
            </div>
          ) : null}
        </div>
      )}
    </section>
  )
}
