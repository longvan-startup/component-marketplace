/** Bilingual usage guide for the Image Accordion demo popup. */
import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: [
    'React 19',
    'Build tool hỗ trợ import CSS từ file TSX',
    'Ảnh do dự án cung cấp, mỗi ảnh có URL và mô tả alt',
  ],
  install:
    'Đặt image-accordion.tsx và image-accordion.css trong cùng một thư mục, rồi import component và stylesheet vào dự án.',
  usage: `import { ImageAccordion } from '@/components/luva/image-accordion/image-accordion'
import '@/components/luva/image-accordion/image-accordion.css'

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
}

const en: DemoGuide = {
  requirements: [
    'React 19',
    'A bundler that supports CSS imports from TSX files',
    'Project-supplied images, each with a URL and alt description',
  ],
  install:
    'Place image-accordion.tsx and image-accordion.css in the same folder, then import the component and stylesheet into your project.',
  usage: `import { ImageAccordion } from '@/components/luva/image-accordion/image-accordion'
import '@/components/luva/image-accordion/image-accordion.css'

export function PhotoGallery() {
  return (
    <div style={{ height: 400 }}>
      <ImageAccordion
        items={[
          { name: 'First photo', src: '/images/first.jpg', alt: 'Description of the first photo' },
          { name: 'Second photo', src: '/images/second.jpg', alt: 'Description of the second photo' },
        ]}
      />
    </div>
  )
}`,
  props: [
    {
      name: 'items',
      type: 'readonly ImageAccordionItem[]',
      defaultValue: 'Required',
      description: 'Each item needs name, src, and alt; a stable id is optional.',
    },
    {
      name: 'open',
      type: 'number',
      defaultValue: '50',
      description: 'Expanded width of the active panel, clamped from 20 to 80.',
    },
    {
      name: 'reach',
      type: 'number',
      defaultValue: '35',
      description: 'Influence spread on neighboring panels, from 0 to 100.',
    },
    {
      name: 'bounce',
      type: 'number',
      defaultValue: '10',
      description: 'Spring overshoot for the expansion curve, from 0 to 20.',
    },
    {
      name: 'gap',
      type: 'number',
      defaultValue: '8',
      description: 'Spacing between panels in pixels, from 0 to 20.',
    },
    {
      name: 'prompt',
      type: 'string',
      defaultValue: 'Hover or select an image',
      description: 'Caption shown when no image is active.',
    },
    {
      name: 'countLabel',
      type: 'string',
      defaultValue: 'images',
      description: 'Unit label shown next to the item count when idle.',
    },
  ],
  behavior: [
    'Hover to preview a photo; click or tap to keep that panel expanded.',
    'Use arrow keys to switch panels, Home for the first item, and End for the last.',
    'Respects the device reduced-motion preference.',
    'Give the parent container an explicit height and supply your own image URLs and alt text.',
  ],
  license: 'MIT',
}

export const imageAccordionGuide = { vi, en }
