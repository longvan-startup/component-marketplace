/** Bilingual label defaults and shared types for VietQrTransferPad. */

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
  memoPlaceholder?: string
  memoLabel?: string
  demoNotice?: string
  copyPayload?: string
  copiedPayload?: string
  downloadQr?: string
  pendingTitle?: string
  failedTitle?: string
  retryTransfer?: string
  referenceLabel?: string
  bankLabel?: string
  qrUnavailable?: string
  bankUnknown?: string
  accountInvalid?: string
}

export const DEFAULT_VIETQR_LABELS: VietQrTransferLabels = {
  stageLabel: 'VietQR transfer keypad and QR code generator',
  heading: 'Bank transfer',
  modeTransfer: 'Transfer',
  modeQr: 'VietQR',
  recipientPrefix: 'To',
  zeroFee: 'Free',
  soundOn: 'Sound: On',
  soundOff: 'Sound: Off',
  zeroAmount: 'Enter amount',
  thousandUnit: 'thousand VND',
  millionUnit: 'million VND',
  billionUnit: 'billion VND',
  baseUnit: 'VND',
  confirmPrefix: 'Send',
  enterAmountCta: 'Enter an amount',
  successTitle: 'Transfer recorded',
  newTransfer: 'New transfer',
  qrBadge: 'VietQR / NAPAS 247',
  qrCaption: 'Updates live with amount and note',
  copyAccount: 'Copy acct',
  copiedAccount: 'Copied',
  clearKey: 'Clear',
  backspaceLabel: 'Delete last digit',
  memoPlaceholder: 'Add a note (optional)',
  memoLabel: 'Note',
  demoNotice: 'Sample account for preview',
  copyPayload: 'Copy QR',
  copiedPayload: 'QR copied',
  downloadQr: 'Save SVG',
  pendingTitle: 'Waiting for confirmation',
  failedTitle: 'Transfer not completed',
  retryTransfer: 'Try again',
  referenceLabel: 'Reference',
  bankLabel: 'Bank',
  qrUnavailable: 'QR code not available',
  bankUnknown: 'This bank was not recognized. Check the bank name or its BIN.',
  accountInvalid: 'The account number is not valid. Use 6 to 19 digits.',
}

export interface TransferRecipient {
  name: string
  bankName: string
  accountNumber: string
  bankBin?: string
}

export interface TransferResult {
  recipient: TransferRecipient
  amount: number
  currency: string
  memo?: string
}

/** The app's answer once it knows the money has moved. */
export interface TransferConfirmation {
  /** The code from your bank or payment provider. */
  referenceCode?: string
}

export const DEFAULT_RECIPIENT: TransferRecipient = {
  name: 'TRAN MINH QUAN',
  bankName: 'MB Bank',
  accountNumber: '0988 123 456',
  bankBin: '970422',
}

export type NormalizedAccent = 'emerald' | 'cobalt' | 'vermilion'

export const ACCENT_TONE_MAP: Record<string, NormalizedAccent> = {
  emerald: 'emerald',
  cobalt: 'cobalt',
  violet: 'cobalt',
  vermilion: 'vermilion',
}
