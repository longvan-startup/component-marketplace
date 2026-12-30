/** Bilingual label defaults for VietQrTransferPad. */

export interface VietQrTransferLabels {
  stageLabel: string
  heading: string
  modeTransfer: string
  modeQr: string
  recipientPrefix: string
  zeroFee: string
  soundOn: string
  soundOff: string
  zeroAmount: string
  thousandUnit: string
  millionUnit: string
  billionUnit: string
  baseUnit: string
  confirmPrefix: string
  enterAmountCta: string
  successTitle: string
  newTransfer: string
  qrBadge: string
  qrCaption: string
  copyAccount: string
  copiedAccount: string
  clearKey: string
  backspaceLabel: string
}

export const DEFAULT_VIETQR_LABELS: VietQrTransferLabels = {
  stageLabel: 'VietQR transfer slip and keypad',
  heading: 'Bank transfer slip',
  modeTransfer: 'Transfer',
  modeQr: 'VietQR Code',
  recipientPrefix: 'To',
  zeroFee: 'Zero fee',
  soundOn: 'Sound: On',
  soundOff: 'Sound: Off',
  zeroAmount: 'Enter transfer amount',
  thousandUnit: 'thousand VND',
  millionUnit: 'million VND',
  billionUnit: 'billion VND',
  baseUnit: 'VND',
  confirmPrefix: 'Send',
  enterAmountCta: 'Enter an amount',
  successTitle: 'Transfer recorded',
  newTransfer: 'New slip',
  qrBadge: 'VietQR / Napas 247',
  qrCaption: 'Amount updates inside this code as you type',
  copyAccount: 'Copy account',
  copiedAccount: 'Copied',
  clearKey: 'Clear',
  backspaceLabel: 'Delete last digit',
}

export interface TransferRecipient {
  name: string
  bankName: string
  accountNumber: string
}

export interface TransferResult {
  recipient: TransferRecipient
  amount: number
  currency: string
  referenceCode: string
}

export const DEFAULT_RECIPIENT: TransferRecipient = {
  name: 'TRAN MINH QUAN',
  bankName: 'MB Bank',
  accountNumber: '0988 123 456',
}

export type NormalizedAccent = 'emerald' | 'cobalt' | 'vermilion'

export const ACCENT_HEX: Record<NormalizedAccent, { light: string; dark: string }> = {
  emerald: { light: '#113c2f', dark: '#2e8f6d' },
  cobalt: { light: '#1e3a5f', dark: '#4c7eb8' },
  vermilion: { light: '#a83226', dark: '#c84b3c' },
}
