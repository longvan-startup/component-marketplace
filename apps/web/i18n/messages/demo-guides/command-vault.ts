import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'GSAP helper tweenTo trong lib/gsap'],
  install: 'Sao chép command-vault.tsx vào thư mục dự án rồi import KineticCommandVault.',
  usage: `import { KineticCommandVault } from '@/components/luva/command-vault/command-vault'

export function InstallStrip() {
  return <KineticCommandVault scramble={9} holdMs={360} />
}`,
  props: [
    {
      name: 'scramble',
      type: 'number',
      defaultValue: '9',
      description: 'Số bước giải mã ký tự cơ học khi đổi trình quản lý gói (4 đến 18).',
    },
    {
      name: 'holdMs',
      type: 'number',
      defaultValue: '360',
      description: 'Thời gian quét thanh tiến độ khi nhấn giữ nút soi token (200 đến 800ms).',
    },
  ],
  behavior: [
    'Đổi giữa bun / pnpm / npm / yarn để trượt vạch gạch chân và giải mã đúng phần tiền tố lệnh.',
    'Bấm Sao chép để ghi vào clipboard và quét dải sáng phản hồi một nhịp trên dòng lệnh.',
    'Nhấn giữ nút Giữ để soi (hoặc Space/Enter) để gỡ mờ token tạm thời và tự che lại khi thả tay.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'GSAP tweenTo helper in lib/gsap'],
  install: 'Copy command-vault.tsx into your project folder and import KineticCommandVault.',
  usage: `import { KineticCommandVault } from '@/components/luva/command-vault/command-vault'

export function InstallStrip() {
  return <KineticCommandVault scramble={9} holdMs={360} />
}`,
  props: [
    {
      name: 'scramble',
      type: 'number',
      defaultValue: '9',
      description:
        'Number of mechanical glyph decode steps when switching package managers (4 to 18).',
    },
    {
      name: 'holdMs',
      type: 'number',
      defaultValue: '360',
      description:
        'Hold-fill duration in milliseconds when revealing the masked token (200 to 800).',
    },
  ],
  behavior: [
    'Switch between bun, pnpm, npm, and yarn to slide the hairline underline and morph only the prefix.',
    'Click Copy to write the active command to clipboard and sweep a crisp confirmation glint.',
    'Press and hold Reveal (or hold Space/Enter) to unmask the token safely, re-blurring on release.',
  ],
  license: 'MIT',
}

export const commandVaultGuide = { vi, en }
