'use client'

/** Daylight two-factor verification input with 6 lining tabular digit cells and inline feedback. */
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
import { useOtpVault } from './use-otp-vault'

export type { KineticOtpVaultLabels }

export interface KineticOtpVaultProps {
  expectedCode?: string
  vaultSpeed?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  disabled?: boolean
  showDemoActions?: boolean
  labels?: Partial<KineticOtpVaultLabels>
  onComplete?: (code: string) => void
  onVerify?: (code: string) => boolean | Promise<boolean>
  onResend?: () => void
}

export function KineticOtpVault({
  expectedCode = '123456',
  vaultSpeed = 100,
  autoplayTick,
  theme = 'light',
  bare = false,
  disabled = false,
  showDemoActions,
  labels,
  onComplete,
  onVerify,
  onResend,
}: KineticOtpVaultProps) {
  const m: KineticOtpVaultLabels = { ...DEFAULT_OTP_LABELS, ...labels }
  const demoActionsVisible = showDemoActions ?? !onVerify
  const {
    digits,
    activeSlot,
    setActiveSlot,
    phase,
    isVerifying,
    soundOn,
    setSoundOn,
    inputRefs,
    railRef,
    beamRef,
    runPreset,
    setSlotDigit,
    onKeyDown,
    onPaste,
    reset,
  } = useOtpVault({ expectedCode, vaultSpeed, autoplayTick, disabled, onComplete, onVerify })

  const inputsDisabled = disabled || isVerifying
  const statusText = resolveOtpStatusText(phase, m, demoActionsVisible, labels)
  const railClass =
    phase === 'ok'
      ? 'kov-rail kov-rail--ok'
      : phase === 'err'
        ? 'kov-rail kov-rail--err'
        : 'kov-rail'
  const stripClass =
    phase === 'ok'
      ? 'kov-strip kov-strip--ok'
      : phase === 'err'
        ? 'kov-strip kov-strip--err'
        : phase === 'verifying'
          ? 'kov-strip kov-strip--verifying'
          : 'kov-strip'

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
    <div ref={railRef} className={railClass}>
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
      <div aria-hidden="true" className={stripClass} />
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
          <div className="kov-body">
            <OtpVaultHeader phase={phase} kicker={m.kicker} title={m.title} />
            {railNode}
            <OtpVaultStatus phase={phase} message={statusText} />
          </div>
          <OtpVaultActions
            soundOn={soundOn}
            labels={m}
            showDemoActions={demoActionsVisible}
            disabled={disabled}
            busy={isVerifying}
            onTryOk={() => runPreset(expectedCode, true)}
            onTryErr={() => runPreset('948201', true)}
            onResend={onResend}
            onReset={reset}
            onToggleSound={() => setSoundOn((s) => !s)}
          />
        </div>
      )}
    </section>
  )
}
