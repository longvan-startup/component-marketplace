/** Interactive demo manifests for the five tactile craft components. */
import type { DemoManifest } from '../features/demo/demo-manifest'
import { commandVaultGuide } from '../i18n/messages/demo-guides/command-vault'
import { paperFoldGuide } from '../i18n/messages/demo-guides/paper-fold'
import { marketCandleGuide } from '../i18n/messages/demo-guides/pro-pack/market-candle-chart'
import { metallicCardGuide } from '../i18n/messages/demo-guides/pro-pack/metallic-card'
import { splitFlapGuide } from '../i18n/messages/demo-guides/split-flap'
import { vernierRulerGuide } from '../i18n/messages/demo-guides/vernier-ruler'
import { vinylSleeveGuide } from '../i18n/messages/demo-guides/vinyl-sleeve'

export const CRAFT_DEMOS: DemoManifest[] = [
  {
    slug: 'vinyl-sleeve',
    src: '/runtime/vinyl-sleeve',
    knobs: [
      {
        key: 'rpm',
        label: 'Tốc độ đĩa (RPM)',
        type: 'range',
        min: 24,
        max: 78,
        step: 1,
        default: 33,
      },
      {
        key: 'lift',
        label: 'Độ nhô đĩa (px)',
        type: 'range',
        min: 12,
        max: 38,
        step: 1,
        default: 24,
      },
    ],
    guide: vinylSleeveGuide.vi,
  },
  {
    slug: 'vernier-ruler',
    src: '/runtime/vernier-ruler',
    knobs: [
      {
        key: 'friction',
        label: 'Độ trớn quán tính',
        type: 'range',
        min: 80,
        max: 96,
        step: 1,
        default: 90,
      },
      {
        key: 'magnify',
        label: 'Độ phóng kim đo',
        type: 'range',
        min: 6,
        max: 24,
        step: 1,
        default: 14,
      },
    ],
    guide: vernierRulerGuide.vi,
  },
  {
    slug: 'paper-fold',
    src: '/runtime/paper-fold',
    knobs: [
      {
        key: 'shade',
        label: 'Độ sâu bóng gập',
        type: 'range',
        min: 10,
        max: 60,
        step: 2,
        default: 34,
      },
      {
        key: 'stiffness',
        label: 'Độ đàn hồi giấy',
        type: 'range',
        min: 8,
        max: 30,
        step: 1,
        default: 16,
      },
    ],
    guide: paperFoldGuide.vi,
  },
  {
    slug: 'command-vault',
    src: '/runtime/command-vault',
    knobs: [
      {
        key: 'scramble',
        label: 'Nhịp giải mã ký tự',
        type: 'range',
        min: 4,
        max: 18,
        step: 1,
        default: 9,
      },
      {
        key: 'holdMs',
        label: 'Thời gian giữ soi (ms)',
        type: 'range',
        min: 200,
        max: 800,
        step: 50,
        default: 360,
      },
    ],
    guide: commandVaultGuide.vi,
  },
  {
    slug: 'split-flap',
    src: '/runtime/split-flap',
    knobs: [
      {
        key: 'flipMs',
        label: 'Tốc độ lật lá (ms)',
        type: 'range',
        min: 45,
        max: 140,
        step: 5,
        default: 75,
      },
      {
        key: 'cascade',
        label: 'Độ trễ dây chuyền (ms)',
        type: 'range',
        min: 10,
        max: 70,
        step: 5,
        default: 32,
      },
    ],
    guide: splitFlapGuide.vi,
  },
  {
    slug: 'market-candle-chart',
    src: '/runtime/market-candle-chart',
    knobs: [
      {
        key: 'volatility',
        label: 'Biên độ dao động',
        type: 'range',
        min: 15,
        max: 90,
        step: 5,
        default: 50,
      },
      {
        key: 'candles',
        label: 'Số lượng nến',
        type: 'range',
        min: 24,
        max: 64,
        step: 2,
        default: 42,
      },
    ],
    guide: marketCandleGuide.vi,
  },
  {
    slug: 'metallic-card',
    src: '/runtime/metallic-card',
    knobs: [
      {
        key: 'tilt',
        label: 'Góc nghiêng 3D (°)',
        type: 'range',
        min: 6,
        max: 26,
        step: 1,
        default: 15,
      },
      {
        key: 'sheen',
        label: 'Độ bắt sáng kim loại',
        type: 'range',
        min: 20,
        max: 100,
        step: 5,
        default: 78,
      },
    ],
    guide: metallicCardGuide.vi,
  },
]
