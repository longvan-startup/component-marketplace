import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Chạy `npx luva-ui add tactile-volume-slider` rồi import `<TactileVolumeSlider />`.',
  usage: `'use client'

import { TactileVolumeSlider } from '@/components/luva/tactile-volume-slider/tactile-volume-slider'

export function VolumeBar() {
  return (
    <TactileVolumeSlider
      defaultValue={64}
      onChange={(vol) => console.log('Volume:', vol)}
      onMuteChange={(muted) => console.log('Muted:', muted)}
    />
  )
}`,
  props: [
    {
      name: 'defaultValue',
      type: 'number',
      defaultValue: '64',
      description: 'Mức âm lượng khởi tạo trong khoảng 0 đến 100.',
    },
    {
      name: 'barCount',
      type: 'number',
      defaultValue: '24',
      description: 'Số cột LED đo cường độ âm lượng trên thanh kéo.',
    },
    {
      name: 'onChange',
      type: '(volume: number) => void',
      description: 'Callback trả mức âm lượng 0 đến 100 khi kéo hoặc cuộn.',
    },
  ],
  behavior: [
    'Kéo ngang trên 24 cột đo hoặc lăn chuột để tăng giảm âm lượng kèm âm nấc nhẹ mỗi 10%.',
    'Biểu tượng loa bên trái tự chuyển đổi số vòng sóng âm và hỗ trợ tắt/bật tiếng nhanh.',
    'Bật nút Âm thử để nghe trực tiếp sự thay đổi cường độ Web Audio theo thanh kéo.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Run `npx luva-ui add tactile-volume-slider` and import `<TactileVolumeSlider />`.',
  usage: `'use client'

import { TactileVolumeSlider } from '@/components/luva/tactile-volume-slider/tactile-volume-slider'

export function VolumeBar() {
  return (
    <TactileVolumeSlider
      defaultValue={64}
      onChange={(vol) => console.log('Volume:', vol)}
      onMuteChange={(muted) => console.log('Muted:', muted)}
    />
  )
}`,
  props: [
    {
      name: 'defaultValue',
      type: 'number',
      defaultValue: '64',
      description: 'Initial output volume between 0 and 100.',
    },
    {
      name: 'barCount',
      type: 'number',
      defaultValue: '24',
      description: 'Number of graduated LED meter bars across the slider.',
    },
    {
      name: 'onChange',
      type: '(volume: number) => void',
      description: 'Callback invoked with the updated volume percentage.',
    },
  ],
  behavior: [
    'Scrub across the 24 graduated bars, scroll wheel, or press arrow keys with subtle 10% step clicks.',
    'Dynamic speaker icon adapts wave arcs to the level and toggles mute while remembering volume.',
    'Enable Test tone to audition live Web Audio gain scaling in real time.',
  ],
  license: 'MIT',
}

export const tactileVolumeSliderGuide = { vi, en }
