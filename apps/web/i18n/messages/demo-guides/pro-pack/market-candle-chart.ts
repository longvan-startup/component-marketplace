import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'HTML5 Canvas 2D (tự nhận độ phân giải Retina 2x)'],
  install:
    'Sao chép market-candle.tsx, market-candle-data.ts và market-candle-draw.ts vào cùng thư mục rồi import MarketCandleChart.',
  usage: `import { MarketCandleChart } from '@/components/luva/market-candle-chart/market-candle'

export function StockOverview() {
  return <MarketCandleChart volatility={50} candles={42} />
}`,
  props: [
    {
      name: 'volatility',
      type: 'number',
      defaultValue: '50',
      description: 'Biên độ dao động giá giữa các cây nến và xung khớp lệnh trực tiếp (15 đến 90).',
    },
    {
      name: 'candles',
      type: 'number',
      defaultValue: '42',
      description: 'Số lượng cây nến OHLCV hiển thị trên khung vẽ (24 đến 64).',
    },
  ],
  behavior: [
    'Rê ngang trên biểu đồ (hoặc dùng phím mũi tên trái/phải) để soi crosshair từ tính và cập nhật ngay O/H/L/C/Vol.',
    'Chuyển mượt giữa khung giờ 1D, 1W, 1M, 1Y và chế độ Nến Nhật kèm cột khối lượng hoặc Đường giá.',
    'Đường trung bình động MA7 vẽ phủ trực tiếp bằng Canvas Retina 2x sắc nét.',
    'Khớp lệnh trực tiếp tự dừng khi tab ẩn, cuộn ra khỏi màn hình hoặc bật Reduced Motion.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4', 'HTML5 Canvas 2D (auto 2x Retina scaling)'],
  install:
    'Copy market-candle.tsx, market-candle-data.ts, and market-candle-draw.ts into one folder, then import MarketCandleChart.',
  usage: `import { MarketCandleChart } from '@/components/luva/market-candle-chart/market-candle'

export function StockOverview() {
  return <MarketCandleChart volatility={50} candles={42} />
}`,
  props: [
    {
      name: 'volatility',
      type: 'number',
      defaultValue: '50',
      description: 'Price swing amplitude across candles and live market ticks (15 to 90).',
    },
    {
      name: 'candles',
      type: 'number',
      defaultValue: '42',
      description: 'Number of OHLCV candlesticks rendered across the viewport (24 to 64).',
    },
  ],
  behavior: [
    'Scrub across the canvas (or press Left/Right arrow keys) to lock the magnetic crosshair and read live OHLCV.',
    'Switch cleanly between 1D, 1W, 1M, and 1Y timeframes plus Candlestick + Volume or Area Line views.',
    'Renders an amber MA7 moving-average curve on crisp 2x high-DPI canvas hairlines.',
    'Live market ticks pause automatically when hidden, off-screen, or under prefers-reduced-motion.',
  ],
  license: 'MIT',
}

export const marketCandleGuide = { vi, en }
