# Market Candle Chart 1.0.0

Matte obsidian OHLCV financial candlestick and volume chart rendered on 2x Retina Canvas with MA7 moving average, magnetic crosshair scrubbing, 1D/1W/1M/1Y timeframes, and auto-pausing live ticks.

```tsx
import { MarketCandleChart } from './market-candle'

export function StockOverview() {
  return <MarketCandleChart volatility={50} candles={42} />
}
```

Requires React 19 and Tailwind CSS v4. Zero external runtime dependencies. MIT licensed.
