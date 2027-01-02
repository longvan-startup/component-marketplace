import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Canvas 2D Retina'],
  install: 'Sao chép thư mục glyph-morph-cube (glyph-morph-cube.tsx và glyph-cube-geometry.ts).',
  usage: `import { GlyphMorphCube } from '@/components/luva/glyph-morph-cube/glyph-morph-cube'

export function MatrixShowcase() {
  return <GlyphMorphCube morphRadius={86} density={11} />
}`,
  props: [
    {
      name: 'morphRadius',
      type: 'number',
      defaultValue: '86',
      description: 'Bán kính vùng rê chuột biến đổi chấm thành ký tự/số (40 đến 140px).',
    },
    {
      name: 'density',
      type: 'number',
      defaultValue: '11',
      description: 'Số hàng dot trên mỗi cạnh khối lập phương isometric (7 đến 15).',
    },
  ],
  behavior: [
    'Khối lập phương 3D isometric đứng tĩnh sắc nét với 3 mặt sáng tối tạo từ hàng trăm chấm ma trận.',
    'Rê chuột biến các chấm lân cận thành ký tự đặc biệt (#@%*), chữ số (0-9) hoặc nhị phân (01).',
    'Hỗ trợ nút xung quét năng lượng qua khối và tự ngủ hoàn toàn khi chuột rời đi.',
  ],
  license: 'Luva Pro License',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Retina Canvas 2D'],
  install: 'Copy the glyph-morph-cube folder (glyph-morph-cube.tsx and glyph-cube-geometry.ts).',
  usage: `import { GlyphMorphCube } from '@/components/luva/glyph-morph-cube/glyph-morph-cube'

export function MatrixShowcase() {
  return <GlyphMorphCube morphRadius={86} density={11} />
}`,
  props: [
    {
      name: 'morphRadius',
      type: 'number',
      defaultValue: '86',
      description: 'Pointer proximity radius morphing dots into glyphs or digits (40 to 140px).',
    },
    {
      name: 'density',
      type: 'number',
      defaultValue: '11',
      description: 'Dot grid count per isometric cube edge (7 to 15).',
    },
  ],
  behavior: [
    'Stationary architectural isometric 3D cube shaded cleanly across top, left, and right dot planes.',
    'Hover anywhere on the cube to morph dots into symbols (#@%*), digits (0-9), or binary (01).',
    'Includes a radial sweep pulse trigger and sleeps to 0% CPU once settled.',
  ],
  license: 'Luva Pro License',
}

export const glyphMorphCubeGuide = { vi, en }
