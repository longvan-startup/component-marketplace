/** Bilingual usage guide for the Stone Skip demo popup. */
import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: [
    'React 19',
    'Không cần thư viện chuyển động ngoài',
    'Bảy tệp nguồn cùng một stylesheet, không có ảnh hay font ngoài',
  ],
  install:
    'Chép cả thư mục stone-skip (stone-skip.tsx, stone-skip-scene.tsx, stone-skip-backdrop.tsx, stone-skip-effects.tsx, stone-skip-hud.tsx, stone-skip-config.ts, stone-skip-physics.ts, stone-skip.css) vào dự án rồi import StoneSkip. Component tự import stylesheet.',
  usage: `import { StoneSkip } from '@/components/luva/stone-skip/stone-skip'

export function RiverDemo() {
  return (
    <StoneSkip
      power={100}
      skips={3}
      labels={{ prompt: 'Kéo viên đá lùi rồi thả.' }}
    />
  )
}`,
  props: [
    {
      name: 'power',
      type: 'number',
      defaultValue: '100',
      description: 'Lực phóng ban đầu, giới hạn từ 50 đến 160.',
    },
    {
      name: 'skips',
      type: 'number',
      defaultValue: '3',
      description: 'Số lần tối đa viên đá nảy trên mặt nước, từ 0 đến 4.',
    },
    {
      name: 'labels',
      type: 'Partial<StoneSkipLabels>',
      description: 'Ghi đè chữ hiển thị và nhãn đọc màn hình. Mặc định là tiếng Anh.',
    },
  ],
  behavior: [
    'Kéo viên đá lùi để lấy đà. Đường bay dự đoán và số lần nảy hiện ngay khi kéo.',
    'Lực ném quyết định quãng bay; mỗi lần nảy để lại gợn sóng và giọt nước.',
    'Bảng điểm giữ số lần nảy tốt nhất. Nút ném hỗ trợ Enter và Space.',
    'Khi thiết bị bật giảm chuyển động, viên đá đến thẳng điểm chìm, không có hiệu ứng bay.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: [
    'React 19',
    'No external motion library required',
    'Seven source files and one stylesheet, no external images or fonts',
  ],
  install:
    'Copy the whole stone-skip folder (stone-skip.tsx, stone-skip-scene.tsx, stone-skip-backdrop.tsx, stone-skip-effects.tsx, stone-skip-hud.tsx, stone-skip-config.ts, stone-skip-physics.ts, stone-skip.css) into your project, then import StoneSkip. The component imports its stylesheet.',
  usage: `import { StoneSkip } from '@/components/luva/stone-skip/stone-skip'

export function RiverDemo() {
  return (
    <StoneSkip
      power={100}
      skips={3}
      labels={{ prompt: 'Pull the stone back and let go.' }}
    />
  )
}`,
  props: [
    {
      name: 'power',
      type: 'number',
      defaultValue: '100',
      description: 'Initial throw power, clamped from 50 to 160.',
    },
    {
      name: 'skips',
      type: 'number',
      defaultValue: '3',
      description: 'Maximum number of bounces across the water, from 0 to 4.',
    },
    {
      name: 'labels',
      type: 'Partial<StoneSkipLabels>',
      description: 'Overrides the visible text and screen reader labels. English by default.',
    },
  ],
  behavior: [
    'Pull the stone back to aim. The predicted path and skip count show while you drag.',
    'Throw power sets the distance; every bounce leaves a ripple and a few droplets.',
    'The score keeps your best run. The throw button supports Enter and Space.',
    'With Reduce Motion on, the stone lands at its final point with no flight animation.',
  ],
  license: 'MIT',
}

export const stoneSkipGuide = { vi, en }
