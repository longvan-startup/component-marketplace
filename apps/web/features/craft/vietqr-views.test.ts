import { describe, expect, test } from 'bun:test'
import { VietQrPanel } from '@marketplace/registry/components/vietqr-transfer-pad/vietqr-qr-panel'
import { VietQrReceiptView } from '@marketplace/registry/components/vietqr-transfer-pad/vietqr-receipt'
import { GENERATED_CRAFT_LABELS } from '../../i18n/messages/craft/generated-labels'

type ReceiptProps = Parameters<typeof VietQrReceiptView>[0]
type State = Pick<ReceiptProps['receipt'], 'status' | 'referenceCode'>

const labels = GENERATED_CRAFT_LABELS['vietqr-transfer-pad']
  ?.vi as unknown as ReceiptProps['labels']
const recipient = { name: 'AN', bankName: 'MB Bank', accountNumber: '0988123456' }

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const noop = () => {}

function panel(payload: string | null): string {
  return renderToStaticMarkup(
    createElement(VietQrPanel, {
      bankName: 'Ngân hàng lạ',
      accountName: 'AN',
      accountNumber: '0988123456',
      amount: 500_000,
      currency: 'VND',
      payload,
      problem: labels.bankUnknown,
      isSampleRecipient: false,
      copied: false,
      labels,
      onCopyAccount: noop,
      onCopyPayload: noop,
    }),
  )
}

function receipt(state: State): string {
  const value = { recipient, amount: 500_000, currency: 'VND', ...state }
  return renderToStaticMarkup(
    createElement(VietQrReceiptView, { labels, receipt: value, onReset: noop }),
  )
}

describe('vietqr-transfer-pad views (#569)', () => {
  test('without a payload the panel shows the reason and nothing to scan or save', () => {
    const html = panel(null)
    expect(html).toContain('role="alert"')
    expect(html).toContain(String(labels.bankUnknown))
    expect(html).not.toContain('<svg')
    expect(html).not.toContain(String(labels.downloadQr))
  })

  test('with a payload the panel draws the code', () => {
    expect(panel('00020101021138')).toContain('<svg')
  })

  test('success and a reference appear only once the app has confirmed', () => {
    for (const status of ['pending', 'failed'] as const) {
      expect(receipt({ status })).not.toContain(labels.successTitle)
      expect(receipt({ status })).not.toContain(String(labels.referenceLabel))
    }
    const confirmed = receipt({ status: 'confirmed', referenceCode: 'FT26365001' })
    expect(confirmed).toContain(labels.successTitle)
    expect(confirmed).toContain('FT26365001')
    expect(receipt({ status: 'confirmed' })).not.toContain(String(labels.referenceLabel))
  })
})
