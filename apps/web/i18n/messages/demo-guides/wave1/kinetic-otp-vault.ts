import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'GSAP tùy chọn (hiệu ứng rung/mở khóa)'],
  install: 'Sao chép thư mục kinetic-otp-vault và import <KineticOtpVault />.',
  usage: `'use client'

import { KineticOtpVault } from '@/components/luva/kinetic-otp-vault/kinetic-otp-vault'

export function TwoFactorStep({
  verifyCode,
  resend,
}: {
  verifyCode: (code: string) => Promise<boolean>
  resend: () => void
}) {
  return <KineticOtpVault onVerify={verifyCode} onResend={resend} />
}`,
  props: [
    {
      name: 'onVerify',
      type: '(code: string) => boolean | Promise<boolean>',
      description: 'Hàm xác thực phía server; tự hiển thị trạng thái đang kiểm tra khi async.',
    },
    {
      name: 'onResend',
      type: '() => void',
      description: 'Tùy chọn hiện liên kết gửi lại mã gọn bên dưới hàng ô số.',
    },
    {
      name: 'sound',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Bật hoặc tắt âm chạm nhẹ khi nhập và xác thực mã.',
    },
    {
      name: 'previewState',
      type: "'interactive' | 'valid' | 'mismatch'",
      defaultValue: "'interactive'",
      description: 'Điều khiển trạng thái mẫu từ bảng chỉnh ngoài DemoBench.',
    },
  ],
  behavior: [
    'Hiển thị thuần không khung hộp card để nhúng trực tiếp vào trang đăng nhập hoặc modal.',
    'Hỗ trợ dán 6 chữ số một lần, phím mũi tên, Home/End và Backspace lùi mượt.',
    'Đúng mã: sóng nảy màu xanh lục. Sai mã: rung ngang màu đỏ rồi tự xóa và đưa trỏ về ô đầu.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Optional GSAP (spring/error motion)'],
  install: 'Copy the kinetic-otp-vault folder and import <KineticOtpVault />.',
  usage: `'use client'

import { KineticOtpVault } from '@/components/luva/kinetic-otp-vault/kinetic-otp-vault'

export function TwoFactorStep({
  verifyCode,
  resend,
}: {
  verifyCode: (code: string) => Promise<boolean>
  resend: () => void
}) {
  return <KineticOtpVault onVerify={verifyCode} onResend={resend} />
}`,
  props: [
    {
      name: 'onVerify',
      type: '(code: string) => boolean | Promise<boolean>',
      description:
        'Server verification callback; displays inline verifying state for async checks.',
    },
    {
      name: 'onResend',
      type: '() => void',
      description: 'Optional callback rendering a quiet inline resend link below the digit cells.',
    },
    {
      name: 'sound',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Toggle subtle acoustic ticks and unlock/reject feedback.',
    },
    {
      name: 'previewState',
      type: "'interactive' | 'valid' | 'mismatch'",
      defaultValue: "'interactive'",
      description: 'External preview-state toggle controlled by DemoBench knobs.',
    },
  ],
  behavior: [
    'Frameless layout drops straight into sign-in flows or dialogs with zero nested box chrome.',
    'Supports full 6-digit clipboard paste, arrow navigation, Home/End, and Backspace rewind.',
    'Valid code triggers a green domino lift; mismatch triggers a red shake, clear, and focus reset.',
  ],
  license: 'MIT',
}

export const kineticOtpVaultGuide = { vi, en }
