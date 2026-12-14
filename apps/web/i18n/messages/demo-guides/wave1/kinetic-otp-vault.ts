import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Web Audio API (tùy chọn, tự fallback im lặng)'],
  install: 'Sao chép thư mục kinetic-otp-vault (kinetic-otp-vault.tsx và otp-vault-audio.ts).',
  usage: `import { KineticOtpVault } from './kinetic-otp-vault'

export function VerifyPasscode() {
  return <KineticOtpVault expectedCode="123456" vaultSpeed={100} />
}`,
  props: [
    {
      name: 'expectedCode',
      type: 'string',
      defaultValue: '"123456"',
      description: 'Mã 6 chữ số hợp lệ để kích hoạt chuỗi hiệu ứng mở chốt bảo mật.',
    },
    {
      name: 'vaultSpeed',
      type: 'number',
      defaultValue: '100',
      description: 'Tốc độ nhịp sóng mở khóa và quét laser báo lỗi (60 đến 150%).',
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
  usage: `import { KineticOtpVault } from './kinetic-otp-vault'

export function VerifyPasscode() {
  return <KineticOtpVault expectedCode="123456" vaultSpeed={100} />
}`,
  props: [
    {
      name: 'expectedCode',
      type: 'string',
      defaultValue: '"123456"',
      description: 'Expected 6-digit passcode triggering the full vault unlock choreography.',
    },
    {
      name: 'vaultSpeed',
      type: 'number',
      defaultValue: '100',
      description: 'Cadence multiplier for unlock cascade and error sweep animations (60 to 150%).',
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
