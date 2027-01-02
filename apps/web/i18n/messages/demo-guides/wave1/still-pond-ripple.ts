import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Canvas 2D ImageData'],
  install: 'Sao chép thư mục still-pond-ripple (still-pond-ripple.tsx và pond-wave-engine.ts).',
  usage: `import { StillPondRipple } from '@/components/luva/still-pond-ripple/still-pond-ripple'

export function ZenBackdrop() {
  return <StillPondRipple damping={97} refraction={18} />
}`,
  props: [
    {
      name: 'damping',
      type: 'number',
      defaultValue: '97',
      description: 'Hệ số giảm chấn độ lan của sóng nước (90 đến 99).',
    },
    {
      name: 'refraction',
      type: 'number',
      defaultValue: '18',
      description: 'Độ lệch khúc xạ ánh sáng trên nền đáy sỏi (8 đến 32).',
    },
  ],
  behavior: [
    'Chạy phương trình sóng 2D thực tế trên lưới chiều cao nổi, khúc xạ trực tiếp nền đá cuội và ánh trời.',
    'Chạm để nhỏ giọt nước, vuốt để tạo vệt sóng kéo dài, hoặc bật chế độ mưa phùn nhẹ nhàng.',
    'Tự động ngủ về 0% CPU ngay khi toàn bộ gợn sóng lắng phẳng.',
  ],
  license: 'Luva Pro License',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Canvas 2D ImageData'],
  install: 'Copy the still-pond-ripple folder (still-pond-ripple.tsx and pond-wave-engine.ts).',
  usage: `import { StillPondRipple } from '@/components/luva/still-pond-ripple/still-pond-ripple'

export function ZenBackdrop() {
  return <StillPondRipple damping={97} refraction={18} />
}`,
  props: [
    {
      name: 'damping',
      type: 'number',
      defaultValue: '97',
      description: 'Wave propagation damping factor controlling ripple lifespan (90 to 99).',
    },
    {
      name: 'refraction',
      type: 'number',
      defaultValue: '18',
      description: 'Snell optical refraction displacement over the dark pebble bed (8 to 32).',
    },
  ],
  behavior: [
    'Simulates a live 2D wave-equation heightfield refracting submerged dark pebbles and sky highlights.',
    'Tap to drop droplets, drag for wake trails, or toggle gentle intermittent rain.',
    'Sleeps to 0% CPU automatically once wave energy dissipates.',
  ],
  license: 'Luva Pro License',
}

export const stillPondRippleGuide = { vi, en }
