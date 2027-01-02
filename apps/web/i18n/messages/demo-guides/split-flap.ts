import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Web Animations API tiêu chuẩn'],
  install:
    'Sao chép split-flap.tsx và split-flap-engine.ts vào cùng thư mục rồi import SplitFlapBoard.',
  usage: `import { SplitFlapBoard } from '@/components/luva/split-flap/split-flap'

export function ReleaseBoard() {
  return <SplitFlapBoard flipMs={75} cascade={32} />
}`,
  props: [
    {
      name: 'flipMs',
      type: 'number',
      defaultValue: '75',
      description: 'Thời lượng lật 3D cho mỗi lá thép (45 đến 140ms).',
    },
    {
      name: 'cascade',
      type: 'number',
      defaultValue: '32',
      description: 'Độ trễ dây chuyền giữa các cột ký tự liên tiếp (10 đến 70ms).',
    },
  ],
  behavior: [
    'Mỗi ô ký tự có bản lề ngang chính giữa và nửa lá trên gập xuống 3D theo từng nhịp bánh xe.',
    'Chọn các preset trạng thái hoặc nhập tối đa 11 ký tự bất kỳ rồi nhấn Enter để lật cả bảng.',
    'Tự động chuẩn hóa chữ có dấu tiếng Việt sang bảng ký tự cơ học và bỏ lật khi giảm chuyển động.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Standard Web Animations API'],
  install:
    'Copy split-flap.tsx and split-flap-engine.ts into one folder, then import SplitFlapBoard.',
  usage: `import { SplitFlapBoard } from '@/components/luva/split-flap/split-flap'

export function ReleaseBoard() {
  return <SplitFlapBoard flipMs={75} cascade={32} />
}`,
  props: [
    {
      name: 'flipMs',
      type: 'number',
      defaultValue: '75',
      description: '3D fold duration in milliseconds for each hinged steel tile (45 to 140).',
    },
    {
      name: 'cascade',
      type: 'number',
      defaultValue: '32',
      description: 'Column-to-column cascade delay in milliseconds across the board (10 to 70).',
    },
  ],
  behavior: [
    'Each character tile features a physical horizontal hinge with a folding 3D top leaf.',
    'Pick built-in status presets or type up to 11 custom characters and press Enter to flip.',
    'Normalizes diacritics onto the mechanical wheel and snaps directly under reduced motion.',
  ],
  license: 'MIT',
}

export const splitFlapGuide = { vi, en }
