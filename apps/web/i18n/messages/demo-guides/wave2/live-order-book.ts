import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Sao chép thư mục live-order-book và import <LiveOrderBook /> vào màn hình giao dịch.',
  usage: `import { LiveOrderBook } from './live-order-book'

export function TradingDesk() {
  return <LiveOrderBook tickMs={550} levels={6} />
}`,
  props: [
    {
      name: 'tickMs',
      type: 'number',
      defaultValue: '550',
      description: 'Chu kỳ cập nhật sổ lệnh (ms) cho nguồn dữ liệu realtime.',
    },
    {
      name: 'levels',
      type: 'number',
      defaultValue: '6',
      description: 'Số mức giá Bid và Ask hiển thị ở mỗi phía (4 đến 8).',
    },
  ],
  behavior: [
    'Thanh độ sâu thanh khoản Bid/Ask tự giãn mượt theo tổng khối lượng lũy kế cùng thanh tỷ lệ mua/bán.',
    'Hỗ trợ đổi cặp LUVA/USD, BTC/USD, ETH/USD, gộp bước giá 1x/5x/10x và bấm dòng để chọn giá đặt lệnh.',
    'Tự động tạm dừng bộ đếm khi cuộn ra khỏi khung hình hoặc chuyển tab để tiết kiệm CPU.',
  ],
  license: 'Luva Pro',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Copy the live-order-book folder and import <LiveOrderBook /> into your trading view.',
  usage: `import { LiveOrderBook } from './live-order-book'

export function TradingDesk() {
  return <LiveOrderBook tickMs={550} levels={6} />
}`,
  props: [
    {
      name: 'tickMs',
      type: 'number',
      defaultValue: '550',
      description: 'Feed update cadence in milliseconds for live order book ticks.',
    },
    {
      name: 'levels',
      type: 'number',
      defaultValue: '6',
      description: 'Number of visible Bid and Ask price levels per side (4 to 8).',
    },
  ],
  behavior: [
    'Proportional Bid/Ask liquidity bars animate smoothly alongside live spread and buy/sell pressure.',
    'Supports switching LUVA/USD, BTC/USD, ETH/USD pairs, 1x/5x/10x tick grouping, and click-to-pick quotes.',
    'Pauses feed timers automatically whenever scrolled off-screen or the browser tab is hidden.',
  ],
  license: 'Luva Pro',
}

export const liveOrderBookGuide = { vi, en }
