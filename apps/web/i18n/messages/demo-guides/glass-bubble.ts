/** Bilingual usage guide for the Glass Bubble demo popup. */
import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Không cần thư viện ngoài React', 'Một URL ảnh do dự án cung cấp'],
  install:
    'Đặt glass-bubble.tsx, use-glass-bubble-position.ts và glass-bubble.css trong cùng thư mục.',
  usage: `'use client'

import { GlassBubble } from '@/components/luva/glass-bubble/glass-bubble'
import '@/components/luva/glass-bubble/glass-bubble.css'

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
}

const en: DemoGuide = {
  requirements: [
    'React 19',
    'No external dependencies beyond React',
    'An image URL provided by your project',
  ],
  install:
    'Place glass-bubble.tsx, use-glass-bubble-position.ts, and glass-bubble.css in the same folder.',
  usage: `'use client'

import { GlassBubble } from '@/components/luva/glass-bubble/glass-bubble'
import '@/components/luva/glass-bubble/glass-bubble.css'

export function ProjectPreview() {
  return (
    <GlassBubble
      image="/images/project.jpg"
      label="Project preview"
      instructions="Drag the sphere or use arrow keys."
      resetLabel="Reset position"
      formatPosition={(x, y) => \`Position \${x}%, \${y}%\`}
    />
  )
}`,
  props: [
    {
      name: 'image',
      type: 'string',
      defaultValue: 'Required',
      description: 'Background image URL supplied by your project.',
    },
    {
      name: 'size',
      type: 'number',
      defaultValue: '180',
      description: 'Sphere diameter in pixels, from 100 to 280.',
    },
    {
      name: 'bend',
      type: 'number',
      defaultValue: '60',
      description: 'Refraction intensity inside the glass sphere, from 0 to 100.',
    },
    {
      name: 'corner',
      type: 'number',
      defaultValue: '20',
      description: 'Corner radius of the scene container, from 0 to 60.',
    },
    {
      name: 'formatPosition',
      type: '(x: number, y: number) => string',
      defaultValue: 'Required',
      description: 'Formats the position announcement in your app language.',
    },
  ],
  behavior: [
    'Drag or touch-drag the sphere to inspect the refracted area underneath.',
    'Use arrow keys to move the sphere, and Home or the button below to reset.',
    'Adjust sphere size, refraction bend, and corner radius live in the popup.',
  ],
  license: 'MIT',
}

export const glassBubbleGuide = { vi, en }
