import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục rotary-knob và import <RotaryDetentKnob />.',
  usage: `'use client'

import { useState } from 'react'
import { RotaryDetentKnob } from '@/components/luva/rotary-knob/rotary-knob'

export function ExposureDial() {
  const [exposure, setExposure] = useState(0.5)
  return (
    <RotaryDetentKnob
      label="Exposure"
      value={exposure}
      onChange={(next) => setExposure(next)}
      formatValue={(n) => \`\${(n * 6 - 3).toFixed(1)} EV\`}
      detents={24}
    />
  )
}`,
  props: [
    {
      name: 'value / defaultValue',
      type: 'number',
      defaultValue: '0.67',
      description: 'Giá trị chuẩn hóa từ 0 đến 1 (hỗ trợ controlled và uncontrolled).',
    },
    {
      name: 'onChange',
      type: '(value: number, channel: string) => void',
      description: 'Gọi mỗi khi xoay sang nấc dừng mới.',
    },
    {
      name: 'label / formatValue',
      type: 'string / (norm: number) => string',
      description: 'Tùy biến tên thông số và định dạng số đo hiển thị dưới vòng chia.',
    },
    {
      name: 'channel',
      type: "'gain' | 'filter' | 'tempo'",
      defaultValue: "'gain'",
      description: 'Chế độ định dạng sẵn khi không truyền formatValue.',
    },
    {
      name: 'detents',
      type: 'number',
      defaultValue: '24',
      description: 'Số nấc dừng cơ học dọc theo cung xoay 270 độ.',
    },
  ],
  behavior: [
    'Núm xoay trần không khung hộp để đặt trực tiếp lên nền tối hoặc sáng.',
    'Hỗ trợ kéo quanh tâm, cuộn chuột và phím mũi tên / PageUp / PageDown / Home / End.',
    'Tự phát âm click nhẹ theo từng nấc dừng (tắt bằng sound={false}).',
  ],
  license: 'Luva Pro License',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Copy the rotary-knob folder and import <RotaryDetentKnob />.',
  usage: `'use client'

import { useState } from 'react'
import { RotaryDetentKnob } from '@/components/luva/rotary-knob/rotary-knob'

export function ExposureDial() {
  const [exposure, setExposure] = useState(0.5)
  return (
    <RotaryDetentKnob
      label="Exposure"
      value={exposure}
      onChange={(next) => setExposure(next)}
      formatValue={(n) => \`\${(n * 6 - 3).toFixed(1)} EV\`}
      detents={24}
    />
  )
}`,
  props: [
    {
      name: 'value / defaultValue',
      type: 'number',
      defaultValue: '0.67',
      description: 'Normalized value from 0 to 1 (supports controlled and uncontrolled modes).',
    },
    {
      name: 'onChange',
      type: '(value: number, channel: string) => void',
      description: 'Fires whenever the dial snaps to a new detent step.',
    },
    {
      name: 'label / formatValue',
      type: 'string / (norm: number) => string',
      description: 'Customize parameter title and readout formatting below the radial halo.',
    },
    {
      name: 'channel',
      type: "'gain' | 'filter' | 'tempo'",
      defaultValue: "'gain'",
      description: 'Built-in readout preset used when formatValue is omitted.',
    },
    {
      name: 'detents',
      type: 'number',
      defaultValue: '24',
      description: 'Number of discrete mechanical detents across the 270-degree sweep.',
    },
  ],
  behavior: [
    'Naked floating dial with zero outer chassis box so it drops onto dark or light surfaces.',
    'Supports pointer drag, mouse wheel, arrows, PageUp/PageDown, Home, and End keys.',
    'Plays subtle acoustic detent ticks per step (disable with sound={false}).',
  ],
  license: 'Luva Pro License',
}

export const rotaryKnobGuide = { vi, en }
