import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Chạy `npx luva-ui add vietqr-transfer-pad` rồi import `<VietQrTransferPad />`.',
  usage: `'use client'

import { VietQrTransferPad } from '@/components/luva/vietqr-transfer-pad/vietqr-transfer-pad'

export function BankTransfer() {
  return (
    <VietQrTransferPad
      initialAmount={500000}
      recipient={{ name: 'NGUYEN MINH LONG', bankName: 'MB Bank', accountNumber: '0988 123 456' }}
      onTransfer={(res) => console.log('Transferred:', res)}
    />
  )
}`,
  props: [
    {
      name: 'recipient',
      type: 'TransferRecipient',
      defaultValue: 'MB Bank mẫu',
      description: 'Thông tin người nhận (tên, ngân hàng, số tài khoản).',
    },
    {
      name: 'initialAmount',
      type: 'number',
      defaultValue: '500000',
      description: 'Số tiền khởi tạo mặc định hiển thị trên màn hình.',
    },
    {
      name: 'onTransfer',
      type: '(result: TransferResult) => void',
      description: 'Gọi khi người dùng bấm Chuyển, kèm số tiền, người nhận và nội dung.',
    },
    {
      name: 'confirmTransfer',
      type: '(result: TransferResult) => Promise<{ referenceCode?: string }>',
      description:
        'Trả về khi app của bạn biết chắc tiền đã chuyển. Biên lai chỉ báo thành công và hiện mã giao dịch từ kết quả này.',
    },
  ],
  behavior: [
    'Bàn phím chuyển khoản số gồm phím 000, xóa, 4 mức tiền nhanh và ô nhập nội dung tùy chọn.',
    'Chuyển sang tab VietQR để tạo mã EMVCo / NAPAS 247 thật (CRC16-CCITT + ISO/IEC 18004 QR), có thể chép STK, chép chuỗi mã QR hoặc tải SVG.',
    'Bấm Chuyển thì hiện "Chờ xác nhận" và gọi onTransfer. Chỉ khi confirmTransfer trả về kết quả mới báo thành công.',
    'Không nhận ra ngân hàng hoặc số tài khoản sai thì không tạo mã QR mà báo lỗi. Nên truyền bankBin để chắc chắn đúng ngân hàng.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Run `npx luva-ui add vietqr-transfer-pad` and import `<VietQrTransferPad />`.',
  usage: `'use client'

import { VietQrTransferPad } from '@/components/luva/vietqr-transfer-pad/vietqr-transfer-pad'

export function BankTransfer() {
  return (
    <VietQrTransferPad
      initialAmount={500000}
      recipient={{ name: 'NGUYEN MINH LONG', bankName: 'MB Bank', accountNumber: '0988 123 456' }}
      onTransfer={(res) => console.log('Transferred:', res)}
    />
  )
}`,
  props: [
    {
      name: 'recipient',
      type: 'TransferRecipient',
      defaultValue: 'Sample MB Bank',
      description: 'Recipient account details (name, bankName, accountNumber).',
    },
    {
      name: 'initialAmount',
      type: 'number',
      defaultValue: '500000',
      description: 'Initial transfer amount shown on the keypad readout.',
    },
    {
      name: 'onTransfer',
      type: '(result: TransferResult) => void',
      description: 'Called when the user presses Send, with the amount, recipient and note.',
    },
    {
      name: 'confirmTransfer',
      type: '(result: TransferResult) => Promise<{ referenceCode?: string }>',
      description:
        'Resolve once your app knows the money has moved. The receipt shows success and a reference code only from this result.',
    },
  ],
  behavior: [
    'Numeric keypad with 000, backspace, quick presets, and optional transfer note.',
    'Switch to VietQR to generate a real scannable EMVCo / NAPAS 247 QR (CRC16-CCITT + ISO/IEC 18004) with copy account, copy payload, and SVG download.',
    'Send shows "Waiting for confirmation" and calls onTransfer. Success appears only after confirmTransfer resolves.',
    'An unknown bank or an invalid account number shows an error instead of a QR code. Pass bankBin to be certain of the bank.',
  ],
  license: 'MIT',
}

export const vietqrTransferPadGuide = { vi, en }
