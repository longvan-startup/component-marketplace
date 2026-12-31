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
  kicker: 'Enter the 6-digit code from your authenticator app.',
  title: 'Two-factor verification',
  digitPrefix: 'Digit',
  statusIdle: 'Enter the 6-digit code from your authenticator app.',
  statusPrompt: 'Enter the 6-digit code from your authenticator app.',
  statusVerifying: 'Verifying code…',
  statusOk: 'Identity verified.',
  statusErr: "That code didn't match. Try again.",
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
  _demoActionsVisible: boolean,
  overrides?: Partial<KineticOtpVaultLabels>,
): string {
  if (phase === 'ok') return merged.statusOk
  if (phase === 'err') return merged.statusErr
  if (phase === 'verifying') return merged.statusVerifying ?? 'Verifying code…'
  return overrides?.statusIdle ?? overrides?.statusPrompt ?? DEFAULT_OTP_LABELS.statusPrompt ?? ''
}
