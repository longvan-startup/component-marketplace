/** Interactive demo manifests for the seven Wave 1 craft components. */
import type { DemoManifest } from '../features/demo/demo-manifest'
import { fluidInkRibbonGuide } from '../i18n/messages/demo-guides/wave1/fluid-ink-ribbon'
import { glyphMorphCubeGuide } from '../i18n/messages/demo-guides/wave1/glyph-morph-cube'
import { kineticOtpVaultGuide } from '../i18n/messages/demo-guides/wave1/kinetic-otp-vault'
import { monoColorCurtainGuide } from '../i18n/messages/demo-guides/wave1/mono-color-curtain'
import { sandEarthGlobeGuide } from '../i18n/messages/demo-guides/wave1/sand-earth-globe'
import { sculptedButtonsGuide } from '../i18n/messages/demo-guides/wave1/sculpted-buttons'
import { stillPondRippleGuide } from '../i18n/messages/demo-guides/wave1/still-pond-ripple'
import { tactileControlsGuide } from '../i18n/messages/demo-guides/wave1/tactile-controls'

export const WAVE1_DEMOS: DemoManifest[] = [
  {
    slug: 'sand-earth-globe',
    src: '/runtime/sand-earth-globe',
    knobs: [
      {
        key: 'palette',
        label: 'Bảng màu hạt',
        type: 'enum',
        options: [
          { value: 'gold', label: 'Vàng hổ phách' },
          { value: 'earth', label: 'Lục địa xanh' },
          { value: 'violet', label: 'Tím hoàng hôn' },
        ],
        default: 'gold',
      },
      {
        key: 'spinSpeed',
        label: 'Tốc độ tự xoay',
        type: 'range',
        min: 0,
        max: 60,
        step: 2,
        default: 18,
      },
      {
        key: 'grainSize',
        label: 'Kích thước hạt cát',
        type: 'range',
        min: 10,
        max: 30,
        step: 1,
        default: 18,
      },
    ],
    guide: sandEarthGlobeGuide.vi,
  },
  {
    slug: 'glyph-morph-cube',
    src: '/runtime/glyph-morph-cube',
    knobs: [
      {
        key: 'morphRadius',
        label: 'Bán kính biến hình (px)',
        type: 'range',
        min: 40,
        max: 140,
        step: 4,
        default: 86,
      },
      {
        key: 'density',
        label: 'Mật độ chấm ma trận',
        type: 'range',
        min: 7,
        max: 15,
        step: 1,
        default: 11,
      },
    ],
    guide: glyphMorphCubeGuide.vi,
  },
  {
    slug: 'still-pond-ripple',
    src: '/runtime/still-pond-ripple',
    knobs: [
      {
        key: 'damping',
        label: 'Độ dịu sóng nước',
        type: 'range',
        min: 90,
        max: 99,
        step: 1,
        default: 97,
      },
      {
        key: 'refraction',
        label: 'Độ khúc xạ đáy hồ',
        type: 'range',
        min: 8,
        max: 32,
        step: 2,
        default: 18,
      },
    ],
    guide: stillPondRippleGuide.vi,
  },
  {
    slug: 'fluid-ink-ribbon',
    src: '/runtime/fluid-ink-ribbon',
    knobs: [
      {
        key: 'flowSpeed',
        label: 'Tốc độ dòng mực',
        type: 'range',
        min: 10,
        max: 100,
        step: 2,
        default: 42,
      },
      {
        key: 'swirl',
        label: 'Độ xoáy lụa mực',
        type: 'range',
        min: 20,
        max: 100,
        step: 2,
        default: 62,
      },
    ],
    guide: fluidInkRibbonGuide.vi,
  },
  {
    slug: 'mono-color-curtain',
    src: '/runtime/mono-color-curtain',
    knobs: [
      {
        key: 'curtainPos',
        label: 'Vị trí màn kéo (%)',
        type: 'range',
        min: 10,
        max: 90,
        step: 2,
        default: 50,
      },
      {
        key: 'contrast',
        label: 'Tương phản trắng đen',
        type: 'range',
        min: 95,
        max: 145,
        step: 5,
        default: 116,
      },
    ],
    guide: monoColorCurtainGuide.vi,
  },
  {
    slug: 'kinetic-otp-vault',
    src: '/runtime/kinetic-otp-vault',
    knobs: [
      {
        key: 'vaultSpeed',
        label: 'Nhịp hiệu ứng mở khóa',
        type: 'range',
        min: 60,
        max: 150,
        step: 10,
        default: 100,
      },
      {
        key: 'previewState',
        label: 'Trạng thái mô phỏng',
        type: 'enum',
        options: [
          { value: 'interactive', label: 'Nhập tự do' },
          { value: 'valid', label: 'Mã hợp lệ' },
          { value: 'mismatch', label: 'Mã sai' },
        ],
        default: 'interactive',
      },
    ],
    guide: kineticOtpVaultGuide.vi,
  },
  {
    slug: 'tactile-controls',
    src: '/runtime/tactile-controls',
    knobs: [
      {
        key: 'switchBounce',
        label: 'Độ nảy công tắc (%)',
        type: 'range',
        min: 0,
        max: 30,
        step: 2,
        default: 16,
      },
    ],
    guide: tactileControlsGuide.vi,
  },
  {
    slug: 'sculpted-buttons',
    src: '/runtime/sculpted-buttons',
    knobs: [
      {
        key: 'magnetic',
        label: 'Lực hút từ tính (px)',
        type: 'range',
        min: 4,
        max: 18,
        step: 1,
        default: 10,
      },
      {
        key: 'travel',
        label: 'Độ lún phím CNC (px)',
        type: 'range',
        min: 2,
        max: 6,
        step: 1,
        default: 4,
      },
    ],
    guide: sculptedButtonsGuide.vi,
  },
]
