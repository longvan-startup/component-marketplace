import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Web Audio API (tùy chọn, tự fallback im lặng)'],
  install: 'Sao chép thư mục kinetic-otp-vault (kinetic-otp-vault.tsx và otp-vault-audio.ts).',
  usage: `import { KineticOtpVault } from '@/components/luva/kinetic-otp-vault'

export function TwoFactorModal({ verifyCode, resend }: { verifyCode: (c: string) => Promise<boolean>; resend: () => void }) {
  return <KineticOtpVault onVerify={verifyCode} onResend={resend} />
}`,
  props: [
    {
      name: 'onVerify',
      type: '(code: string) => boolean | Promise<boolean>',
      description: 'Hàm xác thực phía server; tự động ẩn nút demo và hiện trạng thái verifying.',
    },
    {
      name: 'onResend',
      type: '() => void',
      description: 'Tùy chọn hiện nút gửi lại mã ở footer.',
    },
  ],
  behavior: [
    'Khung focus trượt từ tính giữa 6 ô số, hỗ trợ dán 6 chữ số 1 lần và Backspace lùi mượt.',
    'Nhập đúng: từng ô nảy theo sóng domino, luồng sáng quét qua hàng ô, khóa chốt mở kèm hợp âm xác nhận.',
    'Nhập sai: hàng ô bật lò xo giật ngang, tia laser đỏ quét qua xóa tung chữ số rồi tự đưa trỏ về ô đầu.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Optional Web Audio API (silent fallback)'],
  install: 'Copy the kinetic-otp-vault folder (kinetic-otp-vault.tsx and otp-vault-audio.ts).',
  usage: `import { KineticOtpVault } from '@/components/luva/kinetic-otp-vault'

export function TwoFactorModal({ verifyCode, resend }: { verifyCode: (c: string) => Promise<boolean>; resend: () => void }) {
  return <KineticOtpVault onVerify={verifyCode} onResend={resend} />
}`,
  props: [
    {
      name: 'onVerify',
      type: '(code: string) => boolean | Promise<boolean>',
      description:
        'Server verification callback; auto-hides demo buttons and shows verifying state.',
    },
    {
      name: 'onResend',
      type: '() => void',
      description: 'Optional callback rendering a subtle resend code action.',
    },
  ],
  behavior: [
    'Magnetic focus rail tracks the active digit slot with full 6-digit clipboard paste and arrow keys.',
    'Valid code: staggered domino tile lift, emerald light beam sweep, vault latch unlock, and harmonic chime.',
    'Invalid code: damped recoil shake, crimson laser scanner sweep, scatter-clear reset, and tactile thud.',
  ],
  license: 'MIT',
}

export const kineticOtpVaultGuide = { vi, en }
