/** Interactive demo manifests for Wave 3 Digital Banking and Manga Reader components. */
import type { DemoManifest } from '../features/demo/demo-manifest'
import { balanceVaultCardGuide } from '../i18n/messages/demo-guides/wave3/balance-vault-card'
import { mangaSpreadReaderGuide } from '../i18n/messages/demo-guides/wave3/manga-spread-reader'
import { mangaVolumeShelfGuide } from '../i18n/messages/demo-guides/wave3/manga-volume-shelf'
import { spectrumAudioPlayerGuide } from '../i18n/messages/demo-guides/wave3/spectrum-audio-player'
import { studioEqMixerGuide } from '../i18n/messages/demo-guides/wave3/studio-eq-mixer'
import { tactileVolumeSliderGuide } from '../i18n/messages/demo-guides/wave3/tactile-volume-slider'
import { vietqrTransferPadGuide } from '../i18n/messages/demo-guides/wave3/vietqr-transfer-pad'

export const WAVE3_DEMOS: DemoManifest[] = [
  {
    slug: 'vietqr-transfer-pad',
    src: '/runtime/vietqr-transfer-pad',
    knobs: [
      {
        key: 'initialAmount',
        label: 'Số tiền khởi tạo (VND)',
        type: 'range',
        min: 100000,
        max: 5000000,
        step: 100000,
        default: 500000,
      },
    ],
    guide: vietqrTransferPadGuide.vi,
  },
  {
    slug: 'balance-vault-card',
    src: '/runtime/balance-vault-card',
    knobs: [
      {
        key: 'scrambleMs',
        label: 'Thời gian giải mã số (ms)',
        type: 'range',
        min: 80,
        max: 600,
        step: 20,
        default: 280,
      },
    ],
    guide: balanceVaultCardGuide.vi,
  },
  {
    slug: 'manga-spread-reader',
    src: '/runtime/manga-spread-reader',
    knobs: [
      {
        key: 'turnDurationMs',
        label: 'Tốc độ lật trang (ms)',
        type: 'range',
        min: 220,
        max: 760,
        step: 20,
        default: 420,
      },
      {
        key: 'paperTone',
        label: 'Ánh sáng trang đọc',
        type: 'enum',
        options: [
          { value: 'dark', label: 'Tối ban đêm' },
          { value: 'sepia', label: 'Giấy ngà Sepia' },
          { value: 'crisp', label: 'Trắng sáng' },
        ],
        default: 'dark',
      },
    ],
    guide: mangaSpreadReaderGuide.vi,
  },
  {
    slug: 'manga-volume-shelf',
    src: '/runtime/manga-volume-shelf',
    knobs: [
      {
        key: 'tiltStrength',
        label: 'Độ nghiêng bìa 3D (độ)',
        type: 'range',
        min: 4,
        max: 20,
        step: 2,
        default: 12,
      },
    ],
    guide: mangaVolumeShelfGuide.vi,
  },
  {
    slug: 'tactile-volume-slider',
    src: '/runtime/tactile-volume-slider',
    knobs: [
      {
        key: 'defaultValue',
        label: 'Âm lượng khởi tạo (%)',
        type: 'range',
        min: 0,
        max: 100,
        step: 2,
        default: 64,
      },
      {
        key: 'barCount',
        label: 'Số cột đo âm lượng',
        type: 'range',
        min: 16,
        max: 32,
        step: 2,
        default: 24,
      },
    ],
    guide: tactileVolumeSliderGuide.vi,
  },
  {
    slug: 'studio-eq-mixer',
    src: '/runtime/studio-eq-mixer',
    knobs: [
      {
        key: 'qFactor',
        label: 'Độ sắc nét bộ lọc (Q)',
        type: 'range',
        min: 0.5,
        max: 3,
        step: 0.1,
        default: 1.1,
      },
    ],
    guide: studioEqMixerGuide.vi,
  },
  {
    slug: 'spectrum-audio-player',
    src: '/runtime/spectrum-audio-player',
    knobs: [
      {
        key: 'barCount',
        label: 'Số cột sóng âm',
        type: 'range',
        min: 14,
        max: 32,
        step: 2,
        default: 24,
      },
    ],
    guide: spectrumAudioPlayerGuide.vi,
  },
]
