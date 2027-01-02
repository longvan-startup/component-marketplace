import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Canvas 2D (không cần three.js)'],
  install:
    'Sao chép thư mục sand-earth-globe (sand-earth-globe.tsx, earth-landmass.ts, sand-earth-draw.ts).',
  usage: `import { SandEarthGlobe } from '@/components/luva/sand-earth-globe/sand-earth-globe'

const edgeNodes = [
  { lat: 10.8, lon: 106.7, label: 'Saigon · 4ms' },
  { lat: 1.35, lon: 103.82, label: 'Singapore · 8ms' },
  { lat: 35.68, lon: 139.69, label: 'Tokyo · 11ms' },
]

export function GlobalHero() {
  return (
    <div className="h-[440px]">
      <SandEarthGlobe bare palette="gold" markers={edgeNodes} />
    </div>
  )
}`,
  props: [
    {
      name: 'bare',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Bật nền trong suốt và ẩn chấm sao nền chữ nhật để hòa liền hero sản phẩm.',
    },
    {
      name: 'hideControls',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Mặc định ẩn toàn bộ nút demo; truyền false nếu cần hiện thanh điều khiển mẫu.',
    },
    {
      name: 'markers',
      type: 'readonly GlobeMarker[]',
      description: 'Danh sách điểm nút { lat, lon, label? } hiển thị trực tiếp trên mặt cầu 3D.',
    },
    {
      name: 'palette',
      type: "'gold' | 'earth' | 'violet'",
      description: 'Điều khiển bảng màu hạt cát từ bên ngoài.',
    },
    {
      name: 'spinSpeed / grainSize',
      type: 'number',
      defaultValue: '18 / 18',
      description: 'Tốc độ tự xoay trục (0–60) và kích thước hạt (10–30).',
    },
  ],
  behavior: [
    'Nền trong suốt khi dùng bare={true}, không lộ viền hộp chữ nhật trên trang đích.',
    'Kéo chuột xoay 360° theo quán tính; nhấp đúp lên quả cầu để bung hạt cát rồi tụ lại.',
    'Tự dừng vòng lặp khi cuộn khuất màn hình hoặc ẩn tab và tôn trọng prefers-reduced-motion.',
  ],
  license: 'Luva Pro License',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Canvas 2D (zero three.js overhead)'],
  install:
    'Copy the sand-earth-globe folder (sand-earth-globe.tsx, earth-landmass.ts, sand-earth-draw.ts).',
  usage: `import { SandEarthGlobe } from '@/components/luva/sand-earth-globe/sand-earth-globe'

const edgeNodes = [
  { lat: 10.8, lon: 106.7, label: 'Saigon · 4ms' },
  { lat: 1.35, lon: 103.82, label: 'Singapore · 8ms' },
  { lat: 35.68, lon: 139.69, label: 'Tokyo · 11ms' },
]

export function GlobalHero() {
  return (
    <div className="h-[440px]">
      <SandEarthGlobe bare palette="gold" markers={edgeNodes} />
    </div>
  )
}`,
  props: [
    {
      name: 'bare',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Uses a transparent canvas and skips rectangular star scatter for seamless hero embeds.',
    },
    {
      name: 'hideControls',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Defaults to hiding demo corner chrome; pass false only when corner controls are desired.',
    },
    {
      name: 'markers',
      type: 'readonly GlobeMarker[]',
      description:
        'Custom { lat, lon, label? } points plotted directly onto the rotating 3D sphere.',
    },
    {
      name: 'palette',
      type: "'gold' | 'earth' | 'violet'",
      description: 'Controlled particle palette prop.',
    },
    {
      name: 'spinSpeed / grainSize',
      type: 'number',
      defaultValue: '18 / 18',
      description: 'Auto-orbit angular speed (0–60) and projected grain scale (10–30).',
    },
  ],
  behavior: [
    'Blends straight onto dark or light product heroes with zero rectangular cutout edges.',
    'Drag to orbit 360° with inertia; double-click the globe to scatter and reform coastlines.',
    'Pauses automatically when off-screen or hidden and respects prefers-reduced-motion.',
  ],
  license: 'Luva Pro License',
}

export const sandEarthGlobeGuide = { vi, en }
