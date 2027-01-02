import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục mono-color-curtain (mono-color-curtain.tsx và mono-curtain-art.tsx).',
  usage: `import { MonoColorCurtain } from '@/components/luva/mono-color-curtain/mono-color-curtain'

export function PhotoGradeCompare() {
  return <MonoColorCurtain initialPos={50} contrast={116} />
}`,
  props: [
    {
      name: 'initialPos',
      type: 'number',
      defaultValue: '50',
      description: 'Vị trí màn kéo ban đầu tính theo phần trăm (10 đến 90).',
    },
    {
      name: 'contrast',
      type: 'number',
      defaultValue: '116',
      description: 'Độ tương phản phim đen trắng ở nửa trái (95 đến 145%).',
    },
  ],
  behavior: [
    'Kéo thanh chia quang học với độ mượt lò xo giữa lớp ảnh trắng đen tương phản cao và lớp màu thật.',
    'Hỗ trợ nút snap nhanh 15% / 50% / 85%, kéo cảm ứng mobile và phím mũi tên trái/phải.',
    'Tự ngủ vòng lặp sau khi thanh trượt dừng hẳn để giữ 0% CPU nhàn rỗi.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Copy the mono-color-curtain folder (mono-color-curtain.tsx and mono-curtain-art.tsx).',
  usage: `import { MonoColorCurtain } from '@/components/luva/mono-color-curtain/mono-color-curtain'

export function PhotoGradeCompare() {
  return <MonoColorCurtain initialPos={50} contrast={116} />
}`,
  props: [
    {
      name: 'initialPos',
      type: 'number',
      defaultValue: '50',
      description: 'Starting split percentage for the optical curtain (10 to 90).',
    },
    {
      name: 'contrast',
      type: 'number',
      defaultValue: '116',
      description: 'Monochrome silver-gelatin contrast percentage on the left side (95 to 145).',
    },
  ],
  behavior: [
    'Spring-damped optical divider gliding seamlessly between monochrome film grading and vibrant color.',
    'Supports pointer scrubbing, touch drag, 15/50/85% quick snaps, and Left/Right arrow keys.',
    'Sleeps its frame loop immediately at rest for zero idle CPU.',
  ],
  license: 'MIT',
}

export const monoColorCurtainGuide = { vi, en }
