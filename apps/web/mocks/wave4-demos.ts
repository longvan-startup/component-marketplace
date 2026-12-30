/** Interactive demo manifests for Wave 4 Pixel Craft components. */
import type { DemoManifest } from '../features/demo/demo-manifest'
import {
  pixelDissolveGuide,
  pixelMatrixBoardGuide,
  pixelRetroControlsGuide,
  pixelRippleGridGuide,
  pixelSlideStreamGuide,
  pixelWeatherGuide,
} from '../i18n/messages/demo-guides/wave4/pixel-guides'

export const WAVE4_DEMOS: DemoManifest[] = [
  {
    slug: 'pixel-dissolve-reveal',
    src: '/runtime/pixel-dissolve-reveal',
    knobs: [
      {
        key: 'pixelSize',
        label: 'Cỡ ô pixel tối đa (px)',
        type: 'range',
        min: 8,
        max: 32,
        step: 2,
        default: 18,
      },
      {
        key: 'durationMs',
        label: 'Thời lượng tan rã (ms)',
        type: 'range',
        min: 320,
        max: 1200,
        step: 40,
        default: 680,
      },
    ],
    guide: pixelDissolveGuide.vi,
  },
  {
    slug: 'pixel-ripple-grid',
    src: '/runtime/pixel-ripple-grid',
    knobs: [
      {
        key: 'cellSize',
        label: 'Cỡ ô lưới pixel (px)',
        type: 'range',
        min: 14,
        max: 32,
        step: 2,
        default: 20,
      },
      {
        key: 'waveSpeed',
        label: 'Tốc độ sóng lan truyền',
        type: 'range',
        min: 8,
        max: 28,
        step: 2,
        default: 16,
      },
    ],
    guide: pixelRippleGridGuide.vi,
  },
  {
    slug: 'pixel-matrix-board',
    src: '/runtime/pixel-matrix-board',
    knobs: [
      {
        key: 'scrollSpeed',
        label: 'Tốc độ chạy chữ (cột/giây)',
        type: 'range',
        min: 4,
        max: 24,
        step: 2,
        default: 12,
      },
    ],
    guide: pixelMatrixBoardGuide.vi,
  },
  {
    slug: 'pixel-weather-diorama',
    src: '/runtime/pixel-weather-diorama',
    knobs: [],
    guide: pixelWeatherGuide.vi,
  },
  {
    slug: 'pixel-retro-controls',
    src: '/runtime/pixel-retro-controls',
    knobs: [
      {
        key: 'initialXp',
        label: 'Điểm XP khởi đầu',
        type: 'range',
        min: 0,
        max: 90,
        step: 10,
        default: 40,
      },
    ],
    guide: pixelRetroControlsGuide.vi,
  },
  {
    slug: 'pixel-slide-stream',
    src: '/runtime/pixel-slide-stream',
    knobs: [
      {
        key: 'pixelSize',
        label: 'Cỡ hạt pixel (px)',
        type: 'range',
        min: 5,
        max: 16,
        step: 1,
        default: 8,
      },
      {
        key: 'speed',
        label: 'Tốc độ trượt (px/giây)',
        type: 'range',
        min: 24,
        max: 140,
        step: 8,
        default: 66,
      },
    ],
    guide: pixelSlideStreamGuide.vi,
  },
]
