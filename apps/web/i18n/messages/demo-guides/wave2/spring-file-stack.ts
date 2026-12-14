import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục spring-file-stack và import <SpringFileStack /> vào trang showcase.',
  usage: `import { SpringFileStack } from './spring-file-stack'

export function DocumentDeck() {
  return <SpringFileStack spread={13} lift={20} />
}`,
  props: [
    {
      name: 'spread',
      type: 'number',
      defaultValue: '13',
      description: 'Độ mở góc xòe quạt của các tầng hồ sơ khi rê chuột hoặc bấm bung.',
    },
    {
      name: 'lift',
      type: 'number',
      defaultValue: '20',
      description: 'Khoảng nâng theo trục dọc (px) giữa từng lớp thẻ trong chồng.',
    },
  ],
  behavior: [
    'Rê chuột vào chồng thẻ hoặc bấm Xòe quạt để mở cung lò xo xem toàn bộ 4 tệp hồ sơ.',
    'Vuốt ngang thẻ trên cùng để lật ra sau hoặc bấm trực tiếp bất kỳ thẻ nào bên dưới để đưa lên đầu.',
    'Phản hồi tương tác mượt mà trên cả chuột desktop và thao tác chạm mobile.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Copy the spring-file-stack folder and import <SpringFileStack /> into your showcase.',
  usage: `import { SpringFileStack } from './spring-file-stack'

export function DocumentDeck() {
  return <SpringFileStack spread={13} lift={20} />
}`,
  props: [
    {
      name: 'spread',
      type: 'number',
      defaultValue: '13',
      description: 'Angular spread applied to underlying dossier cards when fanned open.',
    },
    {
      name: 'lift',
      type: 'number',
      defaultValue: '20',
      description: 'Vertical separation in pixels between stacked document layers.',
    },
  ],
  behavior: [
    'Hover the deck or toggle Fan out to open all four material dossiers in a spring arc.',
    'Flick the front card horizontally to cycle it to the back, or click any tab behind to bring it forward.',
    'Touch-safe pointer drag gestures and accessible buttons work cleanly from 360px mobile to desktop.',
  ],
  license: 'MIT',
}

export const springFileStackGuide = { vi, en }
