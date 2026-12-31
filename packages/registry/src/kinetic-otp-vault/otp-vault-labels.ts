/** Default copy and label resolution helpers for KineticOtpVault. */
import type { OtpPhase } from './otp-vault-parts'

export interface KineticOtpVaultLabels {
  stageLabel: string
  kicker: string
  title: string
  digitPrefix: string
  statusIdle: string
  statusPrompt?: string
  statusVerifying?: string
  statusOk: string
  statusErr: string
  demoOk: string
  demoErr: string
  resendBtn?: string
  resetBtn: string
  soundOn: string
  soundOff: string
}

export const DEFAULT_OTP_LABELS: KineticOtpVaultLabels = {
  stageLabel: 'Six-digit two-factor verification code input',
  kicker: 'Two-factor verification',
  title: 'Enter your security code',
  digitPrefix: 'Digit',
  statusIdle: 'Enter 123456 to verify, or any other code to preview error feedback.',
  statusPrompt: 'Enter the 6-digit code to verify.',
  statusVerifying: 'Verifying code…',
  statusOk: 'Code verified. Identity confirmed.',
  statusErr: "Code didn't match. Digits cleared to try again.",
  demoOk: 'Use valid code',
  demoErr: 'Test mismatch',
  resendBtn: 'Resend code',
  resetBtn: 'Clear',
  soundOn: 'Mute key feedback',
  soundOff: 'Enable key feedback',
}

export function resolveOtpStatusText(
  phase: OtpPhase,
  merged: KineticOtpVaultLabels,
  demoActionsVisible: boolean,
  overrides?: Partial<KineticOtpVaultLabels>,
): string {
  if (phase === 'ok') return merged.statusOk
  if (phase === 'err') return merged.statusErr
  if (phase === 'verifying') return merged.statusVerifying ?? 'Verifying code…'
  if (demoActionsVisible) return overrides?.statusIdle ?? DEFAULT_OTP_LABELS.statusIdle
  return overrides?.statusIdle ?? overrides?.statusPrompt ?? DEFAULT_OTP_LABELS.statusPrompt ?? ''
}
