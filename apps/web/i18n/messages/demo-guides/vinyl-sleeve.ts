import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'GSAP ticker qua lib/gsap (createFrameLoop)'],
  install:
    'Sao chép vinyl-sleeve.tsx, vinyl-sleeve-art.tsx và vinyl-sleeve-data.ts vào thư mục dự án, sau đó import VinylSleevePlayer.',
  usage: `import { VinylSleevePlayer } from './vinyl-sleeve'

export function StudioListeningShelf() {
  return <VinylSleevePlayer rpm={33} lift={24} />
}`,
  props: [
    {
      name: 'rpm',
      type: 'number',
      defaultValue: '33',
      description: 'Tốc độ quay mâm đĩa than (từ 24 đến 78 RPM).',
    },
    {
      name: 'lift',
      type: 'number',
      defaultValue: '24',
      description: 'Khoảng trượt lên (px) của đĩa than khi rê hoặc chọn bìa.',
    },
  ],
  behavior: [
    'Rê chuột vào từng bìa đĩa để kéo đĩa than trượt lên khỏi vỏ giấy.',
    'Bấm chọn bìa hoặc đặt/nhấc cần kim để nghe tiếng kim chạm rãnh đĩa cùng 4 bản nhạc analog đổi tốc độ theo RPM.',
    'Tự dừng vòng quay và âm thanh khi tạm dừng, ẩn tab, cuộn khỏi khung nhìn hoặc bật giảm chuyển động.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'GSAP ticker via lib/gsap (createFrameLoop)'],
  install:
    'Copy vinyl-sleeve.tsx, vinyl-sleeve-art.tsx, and vinyl-sleeve-data.ts into your project folder, then import VinylSleevePlayer.',
  usage: `import { VinylSleevePlayer } from './vinyl-sleeve'

export function StudioListeningShelf() {
  return <VinylSleevePlayer rpm={33} lift={24} />
}`,
  props: [
    {
      name: 'rpm',
      type: 'number',
      defaultValue: '33',
      description: 'Platter rotation speed in revolutions per minute (24 to 78).',
    },
    {
      name: 'lift',
      type: 'number',
      defaultValue: '24',
      description: 'Vertical vinyl lift distance in pixels on sleeve hover or selection.',
    },
  ],
  behavior: [
    'Hover any Bauhaus sleeve to slide its grooved vinyl record upward out of the jacket.',
    'Click a sleeve or lift/drop the tonearm for synthesized stylus SFX plus four RPM-coupled vinyl tracks.',
    'Automatically sleeps both motion and audio when paused, off-screen, hidden, or under reduced motion.',
  ],
  license: 'MIT',
}

export const vinylSleeveGuide = { vi, en }
