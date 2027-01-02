import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Chạy `npx luva-ui add manga-volume-shelf` rồi import `<MangaVolumeShelf />`.',
  usage: `'use client'

import { MangaVolumeShelf, ShelfVolumeCard } from '@/components/luva/manga-volume-shelf/manga-volume-shelf'

export function LibraryShelf() {
  return (
    <MangaVolumeShelf
      theme="light"
      tiltStrength={12}
      onOpenVolume={(vol) => console.log('Open:', vol.id)}
      onToggleBookmark={(id, saved) => console.log(id, saved)}
    />
  )
}`,
  props: [
    {
      name: 'volumes',
      type: 'readonly MangaVolume[]',
      defaultValue: '4 tập mẫu',
      description:
        'Danh sách đầu truyện gồm coverImageUrl, chương mới, phần trăm đã đọc và bookmark.',
    },
    {
      name: 'tiltStrength',
      type: 'number',
      defaultValue: '12',
      description: 'Góc nghiêng 3D tối đa (độ) khi rê chuột trên bìa truyện.',
    },
    {
      name: 'onOpenVolume',
      type: '(volume: MangaVolume) => void',
      description: 'Callback khi người dùng bấm nút Đọc tiếp cho tập truyện đang chọn.',
    },
  ],
  behavior: [
    'Rê chuột trên từng bìa truyện để nghiêng 3D kèm vệt sáng lướt chéo và nếp gáy sách.',
    'Bấm biểu tượng dấu trang góc trên phải để lưu hoặc bỏ lưu khỏi tủ truyện cá nhân.',
    'Bấm chọn bìa để xem tiến độ trang đang đọc dở và mở nhanh chương hiện tại.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Run `npx luva-ui add manga-volume-shelf` and import `<MangaVolumeShelf />`.',
  usage: `'use client'

import { MangaVolumeShelf, ShelfVolumeCard } from '@/components/luva/manga-volume-shelf/manga-volume-shelf'

export function LibraryShelf() {
  return (
    <MangaVolumeShelf
      theme="light"
      tiltStrength={12}
      onOpenVolume={(vol) => console.log('Open:', vol.id)}
      onToggleBookmark={(id, saved) => console.log(id, saved)}
    />
  )
}`,
  props: [
    {
      name: 'volumes',
      type: 'readonly MangaVolume[]',
      defaultValue: '4 sample volumes',
      description: 'Array of manga volumes with optional coverImageUrl, chapter tag, and progress.',
    },
    {
      name: 'tiltStrength',
      type: 'number',
      defaultValue: '12',
      description: 'Maximum 3D hover tilt angle in degrees on desktop pointers.',
    },
    {
      name: 'onOpenVolume',
      type: '(volume: MangaVolume) => void',
      description: 'Callback fired when clicking Continue reading for the active volume.',
    },
  ],
  behavior: [
    'Hover any cover for smooth 3D perspective tilt, specular glare, and physical spine shading.',
    'Click the corner bookmark icon to save or remove titles from the user shelf.',
    'Select a volume to inspect reading progress and jump straight back into its latest chapter.',
  ],
  license: 'MIT',
}

export const mangaVolumeShelfGuide = { vi, en }
