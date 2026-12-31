/** Interactive demo manifests for Wave 2 hardware and finance craft components. */
import type { DemoManifest } from '../features/demo/demo-manifest'
import { holdToConfirmGuide } from '../i18n/messages/demo-guides/wave1/hold-to-confirm'
import { rotaryKnobGuide } from '../i18n/messages/demo-guides/wave1/rotary-knob'
import { liveOrderBookGuide } from '../i18n/messages/demo-guides/wave2/live-order-book'
import { springFileStackGuide } from '../i18n/messages/demo-guides/wave2/spring-file-stack'

export const WAVE2_DEMOS: DemoManifest[] = [
  {
    slug: 'rotary-knob',
    src: '/runtime/rotary-knob',
    knobs: [
      {
        key: 'channel',
        label: 'Thông số đo',
        type: 'enum',
        options: [
          { value: 'gain', label: 'Gain (dB)' },
          { value: 'filter', label: 'Filter (Hz)' },
          { value: 'tempo', label: 'Tempo (BPM)' },
        ],
        default: 'gain',
      },
      {
        key: 'detents',
        label: 'Số nấc chia vòng xoay',
        type: 'range',
        min: 12,
        max: 36,
        step: 2,
        default: 24,
      },
      {
        key: 'knobSpring',
        label: 'Độ nảy lò xo núm',
        type: 'range',
        min: 8,
        max: 24,
        step: 1,
        default: 16,
      },
    ],
    guide: rotaryKnobGuide.vi,
  },
  {
    slug: 'hold-to-confirm',
    src: '/runtime/hold-to-confirm',
    knobs: [
      {
        key: 'holdDuration',
        label: 'Thời gian giữ xác nhận (ms)',
        type: 'range',
        min: 600,
        max: 2400,
        step: 100,
        default: 1200,
      },
    ],
    guide: holdToConfirmGuide.vi,
  },
  {
    slug: 'live-order-book',
    src: '/runtime/live-order-book',
    knobs: [
      {
        key: 'tickMs',
        label: 'Nhịp khớp lệnh (ms)',
        type: 'range',
        min: 250,
        max: 1200,
        step: 50,
        default: 550,
      },
      {
        key: 'levels',
        label: 'Số mức giá hiển thị',
        type: 'range',
        min: 4,
        max: 8,
        step: 1,
        default: 6,
      },
    ],
    guide: liveOrderBookGuide.vi,
  },
  {
    slug: 'spring-file-stack',
    src: '/runtime/spring-file-stack',
    knobs: [
      {
        key: 'stackSpread',
        label: 'Độ xòe quạt thẻ',
        type: 'range',
        min: 6,
        max: 22,
        step: 1,
        default: 13,
      },
      {
        key: 'stackLift',
        label: 'Độ nâng tầng thẻ (px)',
        type: 'range',
        min: 10,
        max: 30,
        step: 2,
        default: 20,
      },
    ],
    guide: springFileStackGuide.vi,
  },
]
