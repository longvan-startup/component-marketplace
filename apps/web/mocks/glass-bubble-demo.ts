import type { DemoManifest } from '../features/demo/demo-manifest'

export const GLASS_BUBBLE_DEMO: DemoManifest = {
  slug: 'glass-bubble',
  src: '/runtime/glass-bubble/index.html',
  knobs: [
    { key: 'size', label: 'Kích thước', type: 'range', min: 100, max: 280, step: 1, default: 180 },
    { key: 'bend', label: 'Độ khúc xạ', type: 'range', min: 0, max: 100, step: 1, default: 60 },
    {
      key: 'corner',
      label: 'Độ bo góc cảnh',
      type: 'range',
      min: 0,
      max: 60,
      step: 1,
      default: 20,
    },
  ],
  guide: {
    requirements: ['React 19', 'Không cần thư viện ngoài React', 'Một URL ảnh do dự án cung cấp'],
    install:
      'Đặt glass-bubble.tsx, use-glass-bubble-position.ts và glass-bubble.css trong cùng thư mục.',
    usage: `import { GlassBubble } from './glass-bubble'
import './glass-bubble.css'

export function ProjectPreview() {
  return (
    <GlassBubble
      image="/images/project.jpg"
      label="Ảnh dự án"
      instructions="Kéo quả cầu hoặc dùng phím mũi tên."
      resetLabel="Đặt lại vị trí"
      formatPosition={(x, y) => \`Vị trí \${x}%, \${y}%\`}
    />
  )
}`,
    props: [
      {
        name: 'image',
        type: 'string',
        defaultValue: 'Bắt buộc',
        description: 'URL ảnh nền do dự án cung cấp.',
      },
      {
        name: 'size',
        type: 'number',
        defaultValue: '180',
        description: 'Đường kính quả cầu, từ 100 đến 280.',
      },
      {
        name: 'bend',
        type: 'number',
        defaultValue: '60',
        description: 'Mức khúc xạ vùng ảnh trong quả cầu, từ 0 đến 100.',
      },
      {
        name: 'corner',
        type: 'number',
        defaultValue: '20',
        description: 'Độ bo góc vùng ảnh, từ 0 đến 60.',
      },
      {
        name: 'formatPosition',
        type: '(x: number, y: number) => string',
        defaultValue: 'Bắt buộc',
        description: 'Tạo thông báo vị trí bằng ngôn ngữ của ứng dụng.',
      },
    ],
    behavior: [
      'Kéo quả cầu hoặc chạm và kéo để xem vùng ảnh được khúc xạ.',
      'Dùng phím mũi tên để di chuyển, Home hoặc nút bên dưới để đặt lại.',
      'Điều chỉnh kích thước, độ khúc xạ và góc ảnh trong popup.',
    ],
    license: 'MIT',
  },
}
