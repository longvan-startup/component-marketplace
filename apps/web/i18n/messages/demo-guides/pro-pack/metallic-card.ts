import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Hỗ trợ CSS 3D preserve-3d (không cần WebGL)'],
  install:
    'Sao chép thư mục metallic-card gồm metallic-card.tsx, metallic-card-front.tsx, metallic-card-back.tsx và metallic-card-data.ts.',
  usage: `import { MetallicIdentityCard } from '@/components/luva/metallic-card/metallic-card'

export function MemberPassCard() {
  return <MetallicIdentityCard tilt={15} sheen={78} />
}`,
  props: [
    {
      name: 'tilt',
      type: 'number',
      defaultValue: '15',
      description: 'Góc nghiêng 3D tối đa tính theo độ khi rê chuột tới cạnh thẻ (6 đến 26).',
    },
    {
      name: 'sheen',
      type: 'number',
      defaultValue: '78',
      description: 'Cường độ ánh phản chiếu kim loại chạy theo góc nghiêng của thẻ (20 đến 100).',
    },
  ],
  behavior: [
    'Rê chuột để nghiêng thẻ 3D bằng lò xo có quán tính vật lý và ánh phản chiếu kim loại theo góc nhìn.',
    'Bấm trực tiếp lên thẻ hoặc nút lật để xoay 180 độ sang mặt sau có dải từ, chữ ký và nút giữ soi CVV.',
    'Đổi nhanh giữa 3 vật liệu thật: Thẻ ngân hàng Titanium đen nhám, Thẻ ID Studio và Thẻ Private Gold.',
    'Vòng lặp nghiêng tự ngủ ngay khi thẻ đứng yên và tôn trọng prefers-reduced-motion.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'Standard CSS 3D preserve-3d (no WebGL required)'],
  install:
    'Copy the metallic-card folder (metallic-card.tsx, metallic-card-front.tsx, metallic-card-back.tsx, and metallic-card-data.ts).',
  usage: `import { MetallicIdentityCard } from '@/components/luva/metallic-card/metallic-card'

export function MemberPassCard() {
  return <MetallicIdentityCard tilt={15} sheen={78} />
}`,
  props: [
    {
      name: 'tilt',
      type: 'number',
      defaultValue: '15',
      description: 'Maximum 3D tilt angle in degrees when pointer reaches card edges (6 to 26).',
    },
    {
      name: 'sheen',
      type: 'number',
      defaultValue: '78',
      description:
        'Intensity of the directional metallic specular sheen tracking tilt (20 to 100).',
    },
  ],
  behavior: [
    'Move your pointer across the card for damped spring 3D tilt and live specular metallic reflection.',
    'Click the card or flip button to rotate 180 degrees to the magnetic stripe, barcode, and hold-to-reveal CVV.',
    'Switch instantly across three authentic finishes: Matte Titanium Bank, Studio ID Badge, and Private Gold.',
    'Sleeps its spring frame loop immediately at rest and honors prefers-reduced-motion.',
  ],
  license: 'MIT',
}

export const metallicCardGuide = { vi, en }
