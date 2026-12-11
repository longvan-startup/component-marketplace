/** Bilingual usage guide for the Stone Skip demo popup. */
import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: [
    'React 19',
    'Không cần thư viện chuyển động ngoài',
    'Bản phát hành gồm hai tệp TSX, stylesheet và hàm tính quỹ đạo',
  ],
  install:
    'Đặt stone-skip.tsx, stone-skip-scene.tsx, stone-skip.css và stone-skip-physics.ts trong cùng thư mục, sau đó import component và stylesheet.',
  usage: `import { StoneSkip } from './stone-skip'
import './stone-skip.css'

export function RiverDemo() {
  return <StoneSkip power={100} skips={2} />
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
      defaultValue: '2',
      description: 'Số lần tối đa viên đá nảy trên mặt nước, từ 0 đến 4.',
    },
  ],
  behavior: [
    'Kéo viên đá lùi để lấy đà rồi thả để ném về phía dòng nước.',
    'Lực ném ảnh hưởng đến quãng bay; mỗi lần nảy làm giảm vận tốc.',
    'Gợn sóng chỉ xuất hiện tại điểm viên đá chạm mặt nước.',
    'Có thể ném lại bằng nút bên dưới cảnh. Nút hỗ trợ Enter và Space.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: [
    'React 19',
    'No external motion library required',
    'Release includes two TSX files, a stylesheet, and the trajectory physics module',
  ],
  install:
    'Place stone-skip.tsx, stone-skip-scene.tsx, stone-skip.css, and stone-skip-physics.ts in the same folder, then import the component and stylesheet.',
  usage: `import { StoneSkip } from './stone-skip'
import './stone-skip.css'

export function RiverDemo() {
  return <StoneSkip power={100} skips={2} />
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
      defaultValue: '2',
      description: 'Maximum number of bounces across the water, from 0 to 4.',
    },
  ],
  behavior: [
    'Pull the stone back to build momentum, then release to launch it across the water.',
    'Throw power controls flight distance; each bounce dampens velocity.',
    'Water ripples appear only where the stone touches the surface.',
    'Throw again using the button below the scene. The button supports Enter and Space.',
  ],
  license: 'MIT',
}

export const stoneSkipGuide = { vi, en }
