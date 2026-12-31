import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục rotary-knob và import <RotaryDetentKnob /> vào bảng điều khiển.',
  usage: `import { RotaryDetentKnob } from './rotary-knob'

export function StudioMixer() {
  return <RotaryDetentKnob detents={24} stiffness={16} />
}`,
  props: [
    {
      name: 'detents',
      type: 'number',
      defaultValue: '24',
      description: 'Số nấc chia dọc theo cung xoay 270 độ.',
    },
    {
      name: 'stiffness',
      type: 'number',
      defaultValue: '16',
      description: 'Độ nảy lò xo khi kim chỉ nhảy giữa các kênh hoặc mốc nhanh.',
    },
  ],
  behavior: [
    'Xoay trực tiếp quanh núm nhôm phay, cuộn bánh xe chuột hoặc dùng phím mũi tên.',
    'Tự phát âm click nhẹ theo từng nấc xoay và âm dừng êm ở 2 đầu 0% / 100%.',
    'Chuyển giữa 3 kênh Gain, Filter, Tempo để lưu riêng góc xoay từng thông số.',
  ],
  license: 'Luva Pro License',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Copy the rotary-knob folder and import <RotaryDetentKnob /> into your panel.',
  usage: `import { RotaryDetentKnob } from './rotary-knob'

export function StudioMixer() {
  return <RotaryDetentKnob detents={24} stiffness={16} />
}`,
  props: [
    {
      name: 'detents',
      type: 'number',
      defaultValue: '24',
      description: 'Number of discrete mechanical detents across the 270-degree sweep.',
    },
    {
      name: 'stiffness',
      type: 'number',
      defaultValue: '16',
      description: 'Spring tension when the index cap settles between channels or snaps.',
    },
  ],
  behavior: [
    'Twist around the machined dial, scroll wheel, or adjust via keyboard arrows.',
    'Synthesizes crisp mechanical detent ticks per step plus heavy end-stop clunks.',
    'Switches between Gain, Filter, and Tempo channels while preserving each dial position.',
  ],
  license: 'Luva Pro License',
}

export const rotaryKnobGuide = { vi, en }
