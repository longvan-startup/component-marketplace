import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'WebGL / WebGL2 (tự fallback Canvas2D)'],
  install: 'Sao chép thư mục fluid-ink-ribbon (fluid-ink-ribbon.tsx và fluid-ink-shader.ts).',
  usage: `import { FluidInkRibbon } from '@/components/luva/fluid-ink-ribbon/fluid-ink-ribbon'

export function HeroLiquidBackdrop() {
  return <FluidInkRibbon flowSpeed={42} swirl={62} />
}`,
  props: [
    {
      name: 'flowSpeed',
      type: 'number',
      defaultValue: '42',
      description: 'Tốc độ dòng mực lụa trôi chậm trong nước tối (10 đến 100).',
    },
    {
      name: 'swirl',
      type: 'number',
      defaultValue: '62',
      description: 'Độ xoáy sâu của các nếp mực domain-warped (20 đến 100).',
    },
  ],
  behavior: [
    'Render trực tiếp bằng WebGL GLSL domain-warped fluid shader tạo dải mực lụa xanh Cobalt cực mịn.',
    'Rê chuột hoặc bấm bơm luồng mực để tạo xoáy áp suất uốn nắn các nếp mực theo thời gian thực.',
    'Tự động tạm dừng khi ẩn tab hoặc khuất viewport và có dự phòng Canvas2D cho máy không bật WebGL.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'WebGL / WebGL2 (with Canvas2D fallback)'],
  install: 'Copy the fluid-ink-ribbon folder (fluid-ink-ribbon.tsx and fluid-ink-shader.ts).',
  usage: `import { FluidInkRibbon } from '@/components/luva/fluid-ink-ribbon/fluid-ink-ribbon'

export function HeroLiquidBackdrop() {
  return <FluidInkRibbon flowSpeed={42} swirl={62} />
}`,
  props: [
    {
      name: 'flowSpeed',
      type: 'number',
      defaultValue: '42',
      description: 'Drift speed of the floating silk ink currents (10 to 100).',
    },
    {
      name: 'swirl',
      type: 'number',
      defaultValue: '62',
      description: 'Domain-warped fold depth and curl intensity (20 to 100).',
    },
  ],
  behavior: [
    'GPU-accelerated GLSL domain-warped liquid shader rendering deep cobalt silk folds in dark water.',
    'Move pointer or inject ink pressure pulses to bend and swirl the fluid ribbon live.',
    'Auto-pauses off-screen and when hidden, with a clean Canvas2D fallback when WebGL is absent.',
  ],
  license: 'MIT',
}

export const fluidInkRibbonGuide = { vi, en }
