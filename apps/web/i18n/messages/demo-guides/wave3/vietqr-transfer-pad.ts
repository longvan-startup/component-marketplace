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
    'Bấm bàn phím số (gồm phím 000, Xóa và 4 chip mệnh giá nhanh) với âm click nhẹ.',
    'Chuyển sang tab Tạo mã VietQR để sinh mã QR đồng bộ trực tiếp với số tiền vừa nhập.',
    'Bấm Xác nhận chuyển để hiển thị biên lai và gọi callback onTransfer ra ngoài.',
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
    'Tap numeric keys (with 000, backspace, and quick presets) accompanied by tactile click audio.',
    'Switch to VietQR Code tab to generate an amount-bound QR matrix and copy the account number.',
    'Confirm transfer to display a verified receipt state and emit the result via onTransfer.',
  ],
  license: 'MIT',
}

export const vietqrTransferPadGuide = { vi, en }
