import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'GSAP ticker qua lib/gsap (createFrameLoop)'],
  install: 'Sao chép thư mục vinyl-sleeve và import VinylSleevePlayer.',
  usage: `import { VinylSleevePlayer, type VinylAlbum } from './vinyl-sleeve'

const albums: VinylAlbum[] = [
  {
    id: 'side-a',
    name: 'After Rain',
    artist: 'Studio Quartet',
    year: '1979',
    rpmLabel: '33⅓ RPM',
    coverUrl: '/covers/after-rain.webp',
    coreColor: '#c4512d',
    audioUrl: '/audio/after-rain.mp3',
  },
]

export function ListeningShelf() {
  return (
    <VinylSleevePlayer
      albums={albums}
      onSelectAlbum={(album) => console.log('Selected:', album.id)}
      onPlayingChange={(playing) => console.log('Playing:', playing)}
    />
  )
}`,
  props: [
    {
      name: 'albums',
      type: 'readonly VinylAlbum[]',
      description: 'Danh sách đĩa tùy chỉnh gồm ảnh bìa coverUrl, coreColor và audioUrl thật.',
    },
    {
      name: 'activeId / defaultActiveId',
      type: 'string',
      description: 'Điều khiển đĩa đang chọn theo chế độ controlled hoặc uncontrolled.',
    },
    {
      name: 'onSelectAlbum / onPlayingChange',
      type: '(album) => void / (playing) => void',
      description: 'Callback khi người dùng chọn bìa khác hoặc phát/tạm dừng mâm quay.',
    },
    {
      name: 'rpm',
      type: 'number',
      defaultValue: '33',
      description: 'Tốc độ quay mâm đĩa than (từ 24 đến 78 RPM).',
    },
    {
      name: 'lift',
      type: 'number',
      defaultValue: '32',
      description: 'Khoảng trượt lên (px) của đĩa than khi rê hoặc chọn bìa.',
    },
  ],
  behavior: [
    'Hiển thị thuần không khung hộp, tự hòa nền tối và nền sáng với viền phản quang rõ rãnh đĩa.',
    'Hỗ trợ phát trực tiếp file audioUrl bằng thẻ audio chuẩn khi được truyền vào.',
    'Tự dừng vòng quay khi tạm dừng, ẩn tab, cuộn khỏi khung nhìn hoặc bật giảm chuyển động.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'GSAP ticker via lib/gsap (createFrameLoop)'],
  install: 'Copy the vinyl-sleeve folder and import VinylSleevePlayer.',
  usage: `import { VinylSleevePlayer, type VinylAlbum } from './vinyl-sleeve'

const albums: VinylAlbum[] = [
  {
    id: 'side-a',
    name: 'After Rain',
    artist: 'Studio Quartet',
    year: '1979',
    rpmLabel: '33⅓ RPM',
    coverUrl: '/covers/after-rain.webp',
    coreColor: '#c4512d',
    audioUrl: '/audio/after-rain.mp3',
  },
]

export function ListeningShelf() {
  return (
    <VinylSleevePlayer
      albums={albums}
      onSelectAlbum={(album) => console.log('Selected:', album.id)}
      onPlayingChange={(playing) => console.log('Playing:', playing)}
    />
  )
}`,
  props: [
    {
      name: 'albums',
      type: 'readonly VinylAlbum[]',
      description:
        'Custom album list supporting real coverUrl art, coreColor, and audioUrl streams.',
    },
    {
      name: 'activeId / defaultActiveId',
      type: 'string',
      description: 'Controlled or uncontrolled active record selection by album id.',
    },
    {
      name: 'onSelectAlbum / onPlayingChange',
      type: '(album) => void / (playing) => void',
      description: 'Callbacks fired when selecting a sleeve or toggling platter playback.',
    },
    {
      name: 'rpm',
      type: 'number',
      defaultValue: '33',
      description: 'Platter rotation speed in revolutions per minute (24 to 78).',
    },
    {
      name: 'lift',
      type: 'number',
      defaultValue: '32',
      description: 'Vertical vinyl lift distance in pixels on sleeve hover or active selection.',
    },
  ],
  behavior: [
    'Frameless deck blends cleanly into dark or light surfaces with high-contrast vinyl rim sheen.',
    'Plays real audioUrl tracks natively when provided, with built-in turntable fallback audio.',
    'Sleeps rotation when paused, off-screen, hidden, or under reduced motion.',
  ],
  license: 'MIT',
}

export const vinylSleeveGuide = { vi, en }
