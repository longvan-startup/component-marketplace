import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Chạy `npx luva-ui add manga-spread-reader` rồi import `<MangaSpreadReader />`.',
  usage: `'use client'

import { MangaSpreadReader } from '@/components/luva/manga-spread-reader/manga-spread-reader'

const pages = [
  { id: 'p1', pageNumber: 1, imageUrl: '/chapters/ch42/01.webp', alt: 'Page 1' },
  { id: 'p2', pageNumber: 2, imageUrl: '/chapters/ch42/02.webp', alt: 'Page 2' },
]

export function ChapterViewer() {
  return (
    <MangaSpreadReader
      pages={pages}
      chapterTitle="Star Hunter — Chapter 42"
      paperTone="sepia"
      onSpreadChange={(idx) => console.log('Spread:', idx)}
    />
  )
}`,
  props: [
    {
      name: 'pages',
      type: 'readonly MangaPage[]',
      defaultValue: '6 trang mẫu',
      description: 'Danh sách trang truyện; truyền imageUrl để hiển thị ảnh chương truyện thật.',
    },
    {
      name: 'turnDurationMs',
      type: 'number',
      defaultValue: '420',
      description: 'Thời gian hiệu ứng lật tờ giấy 3D qua gáy sách (ms).',
    },
    {
      name: 'onSpreadChange',
      type: '(spreadIndex: number) => void',
      description: 'Callback báo chỉ số đôi trang hiện tại khi người dùng lật trang.',
    },
  ],
  behavior: [
    'Hiển thị 2 trang đôi có bóng gáy sách ở giữa và hiệu ứng lật tờ giấy 3D khi sang trang.',
    'Hỗ trợ nút Trang trước / Trang sau, phím mũi tên trái/phải và âm lật giấy nhẹ.',
    'Đổi nhanh ánh sáng đọc ban đêm (Tối, Giấy ngà Sepia, Trắng sáng).',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Run `npx luva-ui add manga-spread-reader` and import `<MangaSpreadReader />`.',
  usage: `'use client'

import { MangaSpreadReader } from '@/components/luva/manga-spread-reader/manga-spread-reader'

const pages = [
  { id: 'p1', pageNumber: 1, imageUrl: '/chapters/ch42/01.webp', alt: 'Page 1' },
  { id: 'p2', pageNumber: 2, imageUrl: '/chapters/ch42/02.webp', alt: 'Page 2' },
]

export function ChapterViewer() {
  return (
    <MangaSpreadReader
      pages={pages}
      chapterTitle="Star Hunter — Chapter 42"
      paperTone="sepia"
      onSpreadChange={(idx) => console.log('Spread:', idx)}
    />
  )
}`,
  props: [
    {
      name: 'pages',
      type: 'readonly MangaPage[]',
      defaultValue: '6 sample pages',
      description: 'Ordered page list; supply imageUrl per page to render real manga artwork.',
    },
    {
      name: 'turnDurationMs',
      type: 'number',
      defaultValue: '420',
      description: 'Duration in milliseconds for the 3D spine leaf fold transition.',
    },
    {
      name: 'onSpreadChange',
      type: '(spreadIndex: number) => void',
      description: 'Callback invoked with the active two-page spread index after turning.',
    },
  ],
  behavior: [
    'Pairs pages into a two-page book spread with spine shading and a 3D leaf fold transition.',
    'Supports Prev/Next controls, Left/Right keyboard arrows, and optional tactile page audio.',
    'Switch reading paper lighting between Night Dark, Warm Sepia, and Crisp Light.',
  ],
  license: 'MIT',
}

export const mangaSpreadReaderGuide = { vi, en }
