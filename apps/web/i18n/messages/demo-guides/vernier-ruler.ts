import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Web Audio API (tùy chọn, tự bỏ qua nếu bị chặn)'],
  install:
    'Sao chép vernier-ruler.tsx, vernier-physics.ts và vernier-draw.ts vào cùng thư mục rồi import TactileVernierRuler.',
  usage: `import { TactileVernierRuler } from '@/components/luva/vernier-ruler/vernier-ruler'

export function LensFocalControl() {
  return <TactileVernierRuler friction={90} magnify={14} />
}`,
  props: [
    {
      name: 'friction',
      type: 'number',
      defaultValue: '90',
      description: 'Hệ số trớn quán tính khi thả tay kéo (80 đến 96).',
    },
    {
      name: 'magnify',
      type: 'number',
      defaultValue: '14',
      description: 'Độ phóng cao (px) của vạch chia dưới kim đỏ theo đường cong Gaussian.',
    },
  ],
  behavior: [
    'Kéo ngang hoặc cuộn con lăn chuột trên thước; thả tay để trượt theo đà quán tính.',
    'Hỗ trợ phím mũi tên trái/phải và các nút mốc nhanh (24mm, 50mm, 85mm, 135mm).',
    'Chữ số lăn độc lập kiểu Odometer kèm tiếng click cơ học 2ms có thể bật/tắt.',
    'Tự động ngủ vòng lặp vẽ ngay khi thước đứng yên để mức CPU nhàn rỗi bằng 0%.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Web Audio API (optional, degrades silently)'],
  install:
    'Copy vernier-ruler.tsx, vernier-physics.ts, and vernier-draw.ts into one folder, then import TactileVernierRuler.',
  usage: `import { TactileVernierRuler } from '@/components/luva/vernier-ruler/vernier-ruler'

export function LensFocalControl() {
  return <TactileVernierRuler friction={90} magnify={14} />
}`,
  props: [
    {
      name: 'friction',
      type: 'number',
      defaultValue: '90',
      description: 'Inertial glide retention after releasing a drag gesture (80 to 96).',
    },
    {
      name: 'magnify',
      type: 'number',
      defaultValue: '14',
      description: 'Peak Gaussian tick magnification height in pixels under the vermilion needle.',
    },
  ],
  behavior: [
    'Drag horizontally or scroll across the brushed-aluminum scale and flick for inertial glide.',
    'Supports Left/Right arrow keys plus quick focal presets (24mm, 50mm, 85mm, 135mm).',
    'Digits roll independently in an odometer strip with an optional 2ms synthesized click.',
    'Sleeps its canvas frame loop immediately once settled for zero idle CPU usage.',
  ],
  license: 'MIT',
}

export const vernierRulerGuide = { vi, en }
