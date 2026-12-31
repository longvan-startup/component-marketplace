import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Canvas 2D (không cần three.js)'],
  install:
    'Sao chép thư mục sand-earth-globe (sand-earth-globe.tsx, earth-landmass.ts, sand-earth-draw.ts).',
  usage: `import { SandEarthGlobe } from './sand-earth-globe'

export function GlobalHero() {
  return <SandEarthGlobe spinSpeed={18} grainSize={18} />
}`,
  props: [
    {
      name: 'spinSpeed',
      type: 'number',
      defaultValue: '18',
      description: 'Tốc độ tự xoay trục Trái Đất (0 đến 60).',
    },
    {
      name: 'grainSize',
      type: 'number',
      defaultValue: '18',
      description: 'Độ lớn hạt cát khi chiếu lên không gian 3D (10 đến 30).',
    },
  ],
  behavior: [
    'Dựng bản đồ các châu lục thực (Châu Á, Việt Nam, Châu Âu, Châu Phi, Châu Mỹ, Úc) bằng hơn 1.800 hạt cát 3D.',
    'Kéo chuột xoay 360° theo quán tính, bấm tâm Đông Nam Á hoặc thổi tan hạt cát trong không gian 3D rồi gom lại.',
    'Tự dừng vòng lặp khi cuộn khuất màn hình hoặc ẩn tab và tôn trọng prefers-reduced-motion.',
  ],
  license: 'Luva Pro License',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Canvas 2D (zero three.js overhead)'],
  install:
    'Copy the sand-earth-globe folder (sand-earth-globe.tsx, earth-landmass.ts, sand-earth-draw.ts).',
  usage: `import { SandEarthGlobe } from './sand-earth-globe'

export function GlobalHero() {
  return <SandEarthGlobe spinSpeed={18} grainSize={18} />
}`,
  props: [
    {
      name: 'spinSpeed',
      type: 'number',
      defaultValue: '18',
      description: 'Auto-orbit angular speed around Earth axis (0 to 60).',
    },
    {
      name: 'grainSize',
      type: 'number',
      defaultValue: '18',
      description: 'Projected 3D sand grain scale (10 to 30).',
    },
  ],
  behavior: [
    'Samples real continental silhouettes (Asia, Europe, Africa, Americas, Australia) into 1,800+ 3D sand grains.',
    'Drag to orbit 360° with inertia, snap to SE Asia, or disperse particles in 3D and watch Earth reform.',
    'Pauses automatically when off-screen or hidden and respects prefers-reduced-motion.',
  ],
  license: 'Luva Pro License',
}

export const sandEarthGlobeGuide = { vi, en }
