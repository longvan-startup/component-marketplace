import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Chạy `npx luva-ui add studio-eq-mixer` rồi import `<StudioEqMixer />`.',
  usage: `'use client'

import { StudioEqMixer } from '@/components/luva/studio-eq-mixer/studio-eq-mixer'

export function EqualizerPanel() {
  return (
    <StudioEqMixer
      defaultPreset="bass"
      qFactor={1.1}
      onChangeBands={(gains) => console.log('EQ gains:', gains)}
    />
  )
}`,
  props: [
    {
      name: 'defaultPreset',
      type: "'flat' | 'bass' | 'vocal' | 'lofi' | 'club'",
      defaultValue: "'flat'",
      description: 'Preset dải tần khởi tạo cho 5 cần gạt EQ.',
    },
    {
      name: 'qFactor',
      type: 'number',
      defaultValue: '1.1',
      description: 'Độ sắc nét (Q) của 3 bộ lọc peaking ở dải trung.',
    },
    {
      name: 'onChangeBands',
      type: '(gains: readonly number[]) => void',
      description:
        'Callback trả mảng 5 giá trị gain dB (-12 đến +12) để nối vào Web Audio của app.',
    },
  ],
  behavior: [
    'Bấm Bật âm test EQ rồi kéo 5 cần gạt (60Hz, 250Hz, 1kHz, 4kHz, 16kHz) để nghe tiếng Bass/Mid/Treble đổi trực tiếp.',
    'Đường cong đáp ứng tần số SVG phía trên uốn mượt đồng bộ với vị trí 5 cần gạt.',
    'Chọn nhanh 5 preset chuẩn phòng thu (Flat, Bass Boost, Vocal, Lo-Fi, Club).',
  ],
  license: 'Luva Pro License',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Run `npx luva-ui add studio-eq-mixer` and import `<StudioEqMixer />`.',
  usage: `'use client'

import { StudioEqMixer } from '@/components/luva/studio-eq-mixer/studio-eq-mixer'

export function EqualizerPanel() {
  return (
    <StudioEqMixer
      defaultPreset="bass"
      qFactor={1.1}
      onChangeBands={(gains) => console.log('EQ gains:', gains)}
    />
  )
}`,
  props: [
    {
      name: 'defaultPreset',
      type: "'flat' | 'bass' | 'vocal' | 'lofi' | 'club'",
      defaultValue: "'flat'",
      description: 'Initial preset applied across the 5 equalizer bands.',
    },
    {
      name: 'qFactor',
      type: 'number',
      defaultValue: '1.1',
      description: 'Resonance Q factor applied to the mid-band peaking BiquadFilterNodes.',
    },
    {
      name: 'onChangeBands',
      type: '(gains: readonly number[]) => void',
      description:
        'Callback returning the 5 dB gain values (-12 to +12) for external audio graphs.',
    },
  ],
  behavior: [
    'Start the live EQ test groove and drag the 5 vertical hardware faders to hear real BiquadFilterNode shaping.',
    'The cubic SVG frequency curve updates in sync with every fader adjustment.',
    'Switch effortlessly across 5 studio presets (Flat, Bass Boost, Vocal, Lo-Fi, Club).',
  ],
  license: 'Luva Pro License',
}

export const studioEqMixerGuide = { vi, en }
