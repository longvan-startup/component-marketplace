/** Mock demo manifests. Only components listed here get a live demo. */

import type { DemoManifest } from '../features/demo/demo-manifest'
import { stackedBarsGuide } from '../i18n/messages/demo-guides/stacked-bars'
import { stoneSkipGuide } from '../i18n/messages/demo-guides/stone-skip'
import { CRAFT_DEMOS } from './craft-demos'
import { GLASS_BUBBLE_DEMO } from './glass-bubble-demo'
import { WAVE1_DEMOS } from './wave1-demos'
import { WAVE2_DEMOS } from './wave2-demos'
import { WAVE3_DEMOS } from './wave3-demos'
import { WAVE4_DEMOS } from './wave4-demos'

export const MOCK_DEMOS: DemoManifest[] = [
  GLASS_BUBBLE_DEMO,
  ...CRAFT_DEMOS,
  ...WAVE1_DEMOS,
  ...WAVE2_DEMOS,
  ...WAVE3_DEMOS,
  ...WAVE4_DEMOS,
  {
    slug: 'image-accordion',
    src: '/runtime/image-accordion',
    knobs: [
      { key: 'open', label: 'Độ mở', type: 'range', min: 20, max: 80, step: 1, default: 50 },
      {
        key: 'reach',
        label: 'Độ ảnh hưởng',
        type: 'range',
        min: 0,
        max: 100,
        step: 1,
        default: 35,
      },
      { key: 'bounce', label: 'Độ nảy', type: 'range', min: 0, max: 20, step: 1, default: 10 },
      {
        key: 'gap',
        label: 'Khoảng cách (px)',
        type: 'range',
        min: 0,
        max: 20,
        step: 1,
        default: 8,
      },
    ],
    guide: {
      requirements: [
        'React 19',
        'Build tool hỗ trợ import CSS từ file TSX',
        'Ảnh do dự án cung cấp, mỗi ảnh có URL và mô tả alt',
      ],
      install:
        'Đặt image-accordion.tsx và image-accordion.css trong cùng một thư mục, rồi import component và stylesheet vào dự án.',
      usage: `import { ImageAccordion } from './image-accordion'
import './image-accordion.css'

export function PhotoGallery() {
  return (
    <div style={{ height: 400 }}>
      <ImageAccordion
        items={[
          { name: 'Ảnh thứ nhất', src: '/images/first.jpg', alt: 'Mô tả ảnh thứ nhất' },
          { name: 'Ảnh thứ hai', src: '/images/second.jpg', alt: 'Mô tả ảnh thứ hai' },
        ]}
      />
    </div>
  )
}`,
      props: [
        {
          name: 'items',
          type: 'readonly ImageAccordionItem[]',
          defaultValue: 'Bắt buộc',
          description: 'Mỗi ảnh cần name, src, alt; id ổn định là tùy chọn.',
        },
        {
          name: 'open',
          type: 'number',
          defaultValue: '50',
          description: 'Độ rộng mục đang mở, giới hạn từ 20 đến 80.',
        },
        {
          name: 'reach',
          type: 'number',
          defaultValue: '35',
          description: 'Mức ảnh hưởng đến các mục bên cạnh, từ 0 đến 100.',
        },
        {
          name: 'bounce',
          type: 'number',
          defaultValue: '10',
          description: 'Độ nảy của chuyển động, từ 0 đến 20.',
        },
        {
          name: 'gap',
          type: 'number',
          defaultValue: '8',
          description: 'Khoảng cách giữa các ảnh, tính bằng pixel từ 0 đến 20.',
        },
        {
          name: 'prompt',
          type: 'string',
          defaultValue: 'Hover or select an image',
          description: 'Nhãn khi chưa có ảnh nào được chọn.',
        },
        {
          name: 'countLabel',
          type: 'string',
          defaultValue: 'images',
          description: 'Nhãn số lượng ảnh khi chưa có mục nào được chọn.',
        },
      ],
      behavior: [
        'Di chuột để xem trước một ảnh; click hoặc chạm để giữ lựa chọn.',
        'Dùng phím mũi tên để chuyển ảnh, Home để về ảnh đầu, End để đến ảnh cuối.',
        'Tôn trọng cài đặt giảm chuyển động của thiết bị.',
        'Đặt chiều cao cho vùng chứa và truyền ảnh cùng văn bản alt của dự án.',
      ],
      license: 'MIT',
    },
  },
  {
    slug: 'stone-skip',
    src: '/runtime/stone-skip',
    knobs: [
      { key: 'power', label: 'Lực ném', type: 'range', min: 50, max: 160, step: 1, default: 100 },
      { key: 'skips', label: 'Số lần nảy', type: 'range', min: 0, max: 4, step: 1, default: 3 },
    ],
    guide: stoneSkipGuide.vi,
  },
  {
    slug: 'stacked-bars',
    src: '/runtime/stacked-bars',
    knobs: [
      { key: 'bars', label: 'Số cột', type: 'range', min: 4, max: 12, step: 1, default: 12 },
      {
        key: 'gap',
        label: 'Khoảng cách (px)',
        type: 'range',
        min: 0,
        max: 16,
        step: 1,
        default: 6,
      },
    ],
    guide: stackedBarsGuide.vi,
  },
]
