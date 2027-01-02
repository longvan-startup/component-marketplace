import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục spring-file-stack và import <SpringFileStack /> vào trang showcase.',
  usage: `'use client'

import { SpringFileStack, type FileStackItem } from '@/components/luva/spring-file-stack/spring-file-stack'

const docs: FileStackItem[] = [
  { id: 'q1', tabLabel: 'Q1 Report', title: 'Revenue Summary', summary: 'Recurring SaaS growth.', meta: 'Apr 2026', tone: 'ivory' },
  { id: 'spec', tabLabel: 'Specs', title: 'Design Guidelines', summary: 'Color and typography.', meta: 'May 2026', tone: 'kraft' },
]

export function DocumentDeck() {
  return <SpringFileStack items={docs} onSelectCard={(id) => console.log('Opened:', id)} />
}`,
  props: [
    {
      name: 'items',
      type: 'readonly FileStackItem[]',
      description: 'Danh sách tài liệu, case study hoặc hóa đơn thật (1–6 mục).',
    },
    {
      name: 'onSelectCard',
      type: '(id: string) => void',
      description: 'Callback khi người dùng chọn hoặc kéo lật sang một hồ sơ.',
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
  usage: `'use client'

import { SpringFileStack, type FileStackItem } from '@/components/luva/spring-file-stack/spring-file-stack'

const docs: FileStackItem[] = [
  { id: 'q1', tabLabel: 'Q1 Report', title: 'Revenue Summary', summary: 'Recurring SaaS growth.', meta: 'Apr 2026', tone: 'ivory' },
  { id: 'spec', tabLabel: 'Specs', title: 'Design Guidelines', summary: 'Color and typography.', meta: 'May 2026', tone: 'kraft' },
]

export function DocumentDeck() {
  return <SpringFileStack items={docs} onSelectCard={(id) => console.log('Opened:', id)} />
}`,
  props: [
    {
      name: 'items',
      type: 'readonly FileStackItem[]',
      description: 'Real documents, case studies, or invoices (1–6 tabbed folders).',
    },
    {
      name: 'onSelectCard',
      type: '(id: string) => void',
      description: 'Callback invoked with the active item id on click or drag cycle.',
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
