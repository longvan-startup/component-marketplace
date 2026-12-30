import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Chạy `npx luva-ui add vietqr-transfer-pad` rồi import `<VietQrTransferPad />`.',
  usage: `import { VietQrTransferPad } from '@/components/luva/vietqr-transfer-pad'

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
      description: 'Callback trả về số tiền, người nhận và mã tham chiếu khi xác nhận.',
    },
  ],
  behavior: [
    'Bàn phím chuyển khoản số gồm phím 000, xóa, 4 mức tiền nhanh và ô nhập nội dung tùy chọn.',
    'Chuyển sang tab VietQR để tạo mã EMVCo / NAPAS 247 thật (CRC16-CCITT + ISO/IEC 18004 QR), có thể chép STK, chép chuỗi mã QR hoặc tải SVG.',
    'Bấm Chuyển để hiển thị biên lai xác nhận và gọi callback onTransfer ra ngoài.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Run `npx luva-ui add vietqr-transfer-pad` and import `<VietQrTransferPad />`.',
  usage: `import { VietQrTransferPad } from '@/components/luva/vietqr-transfer-pad'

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
      description: 'Callback receiving amount, recipient, and reference code on confirm.',
    },
  ],
  behavior: [
    'Numeric keypad with 000, backspace, quick presets, and optional transfer note.',
    'Switch to VietQR to generate a real scannable EMVCo / NAPAS 247 QR (CRC16-CCITT + ISO/IEC 18004) with copy account, copy payload, and SVG download.',
    'Confirm to show a receipt summary and emit the transfer details via onTransfer.',
  ],
  license: 'MIT',
}

export const vietqrTransferPadGuide = { vi, en }
