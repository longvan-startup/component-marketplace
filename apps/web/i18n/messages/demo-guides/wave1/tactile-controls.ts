import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục tactile-controls và import <TactileControls /> hoặc từng công tắc lẻ.',
  usage: `import {
  BraunSlideSwitch,
  DayNightSwitch,
  RockerSwitch,
  SafetyBreakerSwitch,
} from '@/components/luva/tactile-controls/tactile-controls'

export function SettingsSwitches() {
  return (
    <div className="flex flex-col gap-3">
      <BraunSlideSwitch defaultChecked label="Notifications" />
      <RockerSwitch defaultChecked label="Main power" />
      <DayNightSwitch label="Theme" />
      <SafetyBreakerSwitch label="Deploy lock" />
    </div>
  )
}`,
  props: [
    {
      name: 'switchBounce',
      type: 'number',
      defaultValue: '16',
      description: 'Độ nảy lò xo khi chốt công tắc chuyển trạng thái bật/tắt (0 đến 30).',
    },
  ],
  behavior: [
    'Gồm 4 kiểu công tắc độc lập: Trượt nhôm Braun, Bập bênh 3D I/O, Gạt Sáng/Tối và Cầu dao bảo mật.',
    'Mỗi công tắc tuân chuẩn role="switch" với bàn phím Space/Enter và âm click cơ học Web Audio.',
    'Không còn trùng nút bấm với Sculpted Button Studio hay Hold-to-Confirm Detent.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install:
    'Copy the tactile-controls folder and import <TactileControls /> or individual switch primitives.',
  usage: `import {
  BraunSlideSwitch,
  DayNightSwitch,
  RockerSwitch,
  SafetyBreakerSwitch,
} from '@/components/luva/tactile-controls/tactile-controls'

export function SettingsSwitches() {
  return (
    <div className="flex flex-col gap-3">
      <BraunSlideSwitch defaultChecked label="Notifications" />
      <RockerSwitch defaultChecked label="Main power" />
      <DayNightSwitch label="Theme" />
      <SafetyBreakerSwitch label="Deploy lock" />
    </div>
  )
}`,
  props: [
    {
      name: 'switchBounce',
      type: 'number',
      defaultValue: '16',
      description:
        'Spring overshoot intensity when each mechanical switch snaps across states (0 to 30).',
    },
  ],
  behavior: [
    'Includes 4 distinct ON/OFF specimens: Braun aluminum slide, 3D I/O rocker, Day/Night sky, and safety breaker.',
    'Every control implements accessible role="switch" keyboard toggling plus micro-switch audio feedback.',
    'Focused strictly on switches with zero overlap against Sculpted Button Studio or Hold-to-Confirm.',
  ],
  license: 'MIT',
}

export const tactileControlsGuide = { vi, en }
