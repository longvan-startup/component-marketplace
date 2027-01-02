import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục vinyl-sleeve và import VinylSleevePlayer.',
  usage: `import { VinylSleevePlayer } from '@/components/luva/vinyl-sleeve/vinyl-sleeve'

export function ListeningShelf() {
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
    'Hiển thị thuần không khung hộp, tự hòa nền tối và nền sáng với viền phản quang rõ rãnh đĩa.',
    'Có sẵn 4 đĩa, mỗi đĩa một điệu nhạc riêng tạo bằng Web Audio, không cần file nhạc.',
    'Tự dừng vòng quay khi tạm dừng, ẩn tab, cuộn khỏi khung nhìn hoặc bật giảm chuyển động.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Copy the vinyl-sleeve folder and import VinylSleevePlayer.',
  usage: `import { VinylSleevePlayer } from '@/components/luva/vinyl-sleeve/vinyl-sleeve'

export function ListeningShelf() {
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
      description: 'Vertical vinyl lift distance in pixels on sleeve hover or active selection.',
    },
  ],
  behavior: [
    'Frameless deck blends cleanly into dark or light surfaces with high-contrast vinyl rim sheen.',
    'Comes with four records, each with its own music made by Web Audio, so no audio files are needed.',
    'Sleeps rotation when paused, off-screen, hidden, or under reduced motion.',
  ],
  license: 'MIT',
}

export const vinylSleeveGuide = { vi, en }
