import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Trình duyệt hỗ trợ CSS 3D preserve-3d'],
  install: 'Sao chép paper-fold.tsx vào thư mục component của dự án rồi import PaperFoldSheet.',
  usage: `import { PaperFoldSheet } from '@/components/luva/paper-fold/paper-fold'

export function OrderFoldReceipt() {
  return <PaperFoldSheet shade={34} stiffness={16} />
}`,
  props: [
    {
      name: 'shade',
      type: 'number',
      defaultValue: '34',
      description: 'Cường độ đổ bóng tối mặt giấy khi gập sâu (10 đến 60).',
    },
    {
      name: 'stiffness',
      type: 'number',
      defaultValue: '16',
      description: 'Độ đàn hồi khi tờ giấy tự bung hoặc khép lại (8 đến 30).',
    },
  ],
  behavior: [
    'Kéo trực tiếp mép dưới tờ giấy lên hoặc xuống để điều khiển góc gập 3D thời gian thực.',
    'Mặt giấy giữa và dưới tự tối dần theo góc nghiêng (Lambertian shading) khi gập vào khe.',
    'Bấm tiêu đề hoặc các nút Gập gọn / Gập nửa 55% / Mở phẳng; tự bỏ qua nội suy dưới giảm chuyển động.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'CSS 3D preserve-3d support'],
  install: 'Copy paper-fold.tsx into your components folder and import PaperFoldSheet.',
  usage: `import { PaperFoldSheet } from '@/components/luva/paper-fold/paper-fold'

export function OrderFoldReceipt() {
  return <PaperFoldSheet shade={34} stiffness={16} />
}`,
  props: [
    {
      name: 'shade',
      type: 'number',
      defaultValue: '34',
      description: 'Crease shadow intensity applied to folded panels (10 to 60).',
    },
    {
      name: 'stiffness',
      type: 'number',
      defaultValue: '16',
      description: 'Spring responsiveness when snapping open or shut (8 to 30).',
    },
  ],
  behavior: [
    'Drag the bottom edge directly up or down to scrub the three-panel 3D paper fold live.',
    'Middle and bottom paper segments darken proportionally to their fold angle for real depth.',
    'Click the header or preset pills (Fold shut / Half fold 55% / Unfold flat); snaps under reduced motion.',
  ],
  license: 'MIT',
}

export const paperFoldGuide = { vi, en }
