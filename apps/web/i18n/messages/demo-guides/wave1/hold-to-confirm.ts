import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục hold-to-confirm và import <HoldToConfirm /> vào luồng xác nhận.',
  usage: `import { HoldToConfirm } from './hold-to-confirm'

export function DangerAction() {
  return <HoldToConfirm holdDuration={1200} />
}`,
  props: [
    {
      name: 'holdDuration',
      type: 'number',
      defaultValue: '1200',
      description: 'Thời gian cần giữ liên tục (ms) để xác nhận thao tác an toàn.',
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
  usage: `import { HoldToConfirm } from './hold-to-confirm'

export function DangerAction() {
  return <HoldToConfirm holdDuration={1200} />
}`,
  props: [
    {
      name: 'holdDuration',
      type: 'number',
      defaultValue: '1200',
      description: 'Continuous press duration in milliseconds required to arm and latch.',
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
