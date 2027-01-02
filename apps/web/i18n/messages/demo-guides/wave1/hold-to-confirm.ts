import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục hold-to-confirm và import <HoldToConfirm /> vào luồng xác nhận.',
  usage: `'use client'

import { HoldToConfirm, HoldConfirmButton } from '@/components/luva/hold-to-confirm/hold-to-confirm'

export function DangerZone({ onDeleteWorkspace }: { onDeleteWorkspace: () => Promise<void> }) {
  return (
    <HoldToConfirm
      title="Delete workspace"
      description="Permanently removes builds and API keys."
      label="Hold to delete"
      onConfirm={onDeleteWorkspace}
    />
  )
}`,
  props: [
    {
      name: 'onConfirm',
      type: '() => void | Promise<void>',
      description:
        'Callback thực thi khi giữ đủ thời gian; hỗ trợ Promise với trạng thái confirming.',
    },
  ],
  behavior: [
    'Giữ chuột, chạm tay hoặc phím Space: vòng SVG và lớp mực tương phản nạp song song kèm nhịp tick tăng dần.',
    'Nhả sớm trước 100% sẽ bật hồi lò xo về 0 cùng phản hồi cảnh báo ngắn.',
    'Đủ thời gian sẽ khóa chốt, phát hợp âm xác nhận và hiện nút Thử lại để test nhiều kịch bản.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Copy the hold-to-confirm folder and import <HoldToConfirm /> into confirmation flows.',
  usage: `'use client'

import { HoldToConfirm, HoldConfirmButton } from '@/components/luva/hold-to-confirm/hold-to-confirm'

export function DangerZone({ onDeleteWorkspace }: { onDeleteWorkspace: () => Promise<void> }) {
  return (
    <HoldToConfirm
      title="Delete workspace"
      description="Permanently removes builds and API keys."
      label="Hold to delete"
      onConfirm={onDeleteWorkspace}
    />
  )
}`,
  props: [
    {
      name: 'onConfirm',
      type: '() => void | Promise<void>',
      description: 'Async-safe handler run after hold completion with automatic confirming state.',
    },
  ],
  behavior: [
    'Hold pointer, touch, or Space: radial SVG ring and inverted clip-path ink advance with rising audio ticks.',
    'Releasing before 100% triggers a fast spring recoil back to zero with early-release feedback.',
    'Reaching 100% latches the button with a harmonic chime and displays a Reset action.',
  ],
  license: 'MIT',
}

export const holdToConfirmGuide = { vi, en }
