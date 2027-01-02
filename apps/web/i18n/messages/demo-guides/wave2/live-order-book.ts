import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục live-order-book và import <LiveOrderBook /> vào màn hình giao dịch.',
  usage: `'use client'

import type { ComponentProps } from 'react'
import { LiveOrderBook } from '@/components/luva/live-order-book/live-order-book'

type BookProps = Pick<ComponentProps<typeof LiveOrderBook>, 'bids' | 'asks' | 'midPrice'>

export function TradingDesk({ bids, asks, midPrice }: BookProps) {
  return (
    <LiveOrderBook
      symbol="BTC/USDT"
      bids={bids}
      asks={asks}
      midPrice={midPrice}
      onSelectPrice={(price) => console.log('Selected limit:', price)}
    />
  )
}`,
  props: [
    {
      name: 'bids / asks',
      type: 'readonly BookLevel[]',
      description: 'Nguồn dữ liệu sổ lệnh thật (WebSocket); tự tắt simulator khi truyền vào.',
    },
    {
      name: 'onSelectPrice',
      type: '(price: number) => void',
      description: 'Callback khi trader bấm vào một dòng giá để điền form lệnh limit.',
    },
  ],
  behavior: [
    'Thanh độ sâu thanh khoản Bid/Ask tự giãn mượt theo tổng khối lượng lũy kế cùng thanh tỷ lệ mua/bán.',
    'Hỗ trợ đổi cặp LUVA/USD, BTC/USD, ETH/USD, gộp bước giá 1x/5x/10x và bấm dòng để chọn giá đặt lệnh.',
    'Tự động tạm dừng bộ đếm khi cuộn ra khỏi khung hình hoặc chuyển tab để tiết kiệm CPU.',
  ],
  license: 'Luva Pro License',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Copy the live-order-book folder and import <LiveOrderBook /> into your trading view.',
  usage: `'use client'

import type { ComponentProps } from 'react'
import { LiveOrderBook } from '@/components/luva/live-order-book/live-order-book'

type BookProps = Pick<ComponentProps<typeof LiveOrderBook>, 'bids' | 'asks' | 'midPrice'>

export function TradingDesk({ bids, asks, midPrice }: BookProps) {
  return (
    <LiveOrderBook
      symbol="BTC/USDT"
      bids={bids}
      asks={asks}
      midPrice={midPrice}
      onSelectPrice={(price) => console.log('Selected limit:', price)}
    />
  )
}`,
  props: [
    {
      name: 'bids / asks',
      type: 'readonly BookLevel[]',
      description: 'Live order-book feed rows; automatically disables the internal simulator.',
    },
    {
      name: 'onSelectPrice',
      type: '(price: number) => void',
      description: 'Callback fired when a trader clicks a row to pick a limit price.',
    },
  ],
  behavior: [
    'Proportional Bid/Ask liquidity bars animate smoothly alongside live spread and buy/sell pressure.',
    'Supports switching LUVA/USD, BTC/USD, ETH/USD pairs, 1x/5x/10x tick grouping, and click-to-pick quotes.',
    'Pauses feed timers automatically whenever scrolled off-screen or the browser tab is hidden.',
  ],
  license: 'Luva Pro License',
}

export const liveOrderBookGuide = { vi, en }
