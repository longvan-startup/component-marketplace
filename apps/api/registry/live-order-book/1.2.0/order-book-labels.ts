export interface LiveOrderBookLabels {
  stageLabel: string
  colPrice: string
  colSize: string
  colTotal: string
  spread: string
  pause: string
  resume: string
  bidPicked: string
  askPicked: string
  bidDepth: string
  askDepth: string
  clear: string
  tickStep: string
  /** Deprecated: kept optional for backward compatibility, no longer rendered. */
  hint?: string
}

export const DEFAULT_ORDER_BOOK_LABELS: LiveOrderBookLabels = {
  stageLabel: 'Market order book depth ladder',
  colPrice: 'Price (USD)',
  colSize: 'Size',
  colTotal: 'Cumulative',
  spread: 'Spread',
  pause: 'Pause',
  resume: 'Resume',
  bidPicked: 'Bid limit',
  askPicked: 'Ask limit',
  bidDepth: 'Bid vol',
  askDepth: 'Ask vol',
  clear: 'Clear',
  tickStep: 'Tick step',
}
