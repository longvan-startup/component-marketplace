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
  stageLabel: 'VietQR transfer keypad and QR generator',
  heading: 'INSTANT BANK TRANSFER',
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
  confirmPrefix: 'Confirm transfer',
  enterAmountCta: 'Enter an amount',
  successTitle: 'Transfer completed',
  newTransfer: 'New transfer',
  qrBadge: 'VIETQR · NAPAS 247',
  qrCaption: 'Amount is embedded automatically inside this QR code',
  copyAccount: 'Copy account',
  copiedAccount: 'Copied',
  clearKey: 'Clear',
  backspaceLabel: 'Delete last digit',
}
