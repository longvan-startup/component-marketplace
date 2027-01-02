import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Web Audio API (tùy chọn, tự fallback im lặng)'],
  install:
    'Sao chép thư mục sculpted-buttons (sculpted-buttons.tsx và sculpted-button-items.tsx) vào dự án.',
  usage: `import {
  AsyncStatusButton,
  CncPressButton,
  InkRippleButton,
  MagneticButton,
  RollLabelButton,
  SpotlightButton,
} from '@/components/luva/sculpted-buttons/sculpted-buttons'

export function ButtonShowcase() {
  return (
    <div className="flex flex-wrap gap-3">
      <CncPressButton variant="cobalt">Confirm</CncPressButton>
      <MagneticButton>Explore</MagneticButton>
      <SpotlightButton>Launch</SpotlightButton>
      <InkRippleButton>Save</InkRippleButton>
      <AsyncStatusButton busyLabel="Saving..." doneLabel="Saved">Submit</AsyncStatusButton>
      <RollLabelButton hoverLabel="Go now">Open</RollLabelButton>
    </div>
  )
}`,
  props: [
    {
      name: 'magnetic',
      type: 'number',
      defaultValue: '10',
      description: 'Biên độ hút từ tính tối đa theo trỏ chuột tính bằng pixel (4 đến 18).',
    },
    {
      name: 'travel',
      type: 'number',
      defaultValue: '4',
      description: 'Độ lún vật lý 3D của phím bấm CNC khi nhấn xuống (2 đến 6px).',
    },
  ],
  behavior: [
    'Gồm 6 kiểu button thực chiến: Phím CNC lún 3D, Nút hút từ tính, Viền bắt sáng theo trỏ chuột, Mực loang từ điểm chạm, Nút Async Morph (Tải → Thành công) và Cuộn chữ 2 tầng.',
    'Hỗ trợ đổi nhanh giao diện mẫu giữa nền tối Obsidian và nền giấy sáng để kiểm tra tương phản trực tiếp.',
    'Tối ưu thao tác bàn phím (Tab, Enter, Space), tôn trọng prefers-reduced-motion và không tiêu tốn CPU khi đứng yên.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Optional Web Audio API (silent fallback)'],
  install:
    'Copy the sculpted-buttons folder (sculpted-buttons.tsx and sculpted-button-items.tsx) into your app.',
  usage: `import {
  AsyncStatusButton,
  CncPressButton,
  InkRippleButton,
  MagneticButton,
  RollLabelButton,
  SpotlightButton,
} from '@/components/luva/sculpted-buttons/sculpted-buttons'

export function ButtonShowcase() {
  return (
    <div className="flex flex-wrap gap-3">
      <CncPressButton variant="cobalt">Confirm</CncPressButton>
      <MagneticButton>Explore</MagneticButton>
      <SpotlightButton>Launch</SpotlightButton>
      <InkRippleButton>Save</InkRippleButton>
      <AsyncStatusButton busyLabel="Saving..." doneLabel="Saved">Submit</AsyncStatusButton>
      <RollLabelButton hoverLabel="Go now">Open</RollLabelButton>
    </div>
  )
}`,
  props: [
    {
      name: 'magnetic',
      type: 'number',
      defaultValue: '10',
      description: 'Maximum magnetic pull displacement following the pointer in pixels (4 to 18).',
    },
    {
      name: 'travel',
      type: 'number',
      defaultValue: '4',
      description: 'Physical 3D depression travel depth for the CNC push keycap (2 to 6px).',
    },
  ],
  behavior: [
    'Packs six practical crafted buttons: CNC 3D Keycap, Magnetic Pull, Specular Border, Origin Ink Fill, Async Morph (Loading to Success), and Dual-Layer Shutter Roll.',
    'Switches live between Obsidian dark and Paper light trays to inspect contrast in both themes.',
    'Full keyboard accessibility (Tab, Enter, Space), honors prefers-reduced-motion, and uses 0% idle CPU.',
  ],
  license: 'MIT',
}

export const sculptedButtonsGuide = { vi, en }
