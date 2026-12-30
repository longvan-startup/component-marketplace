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
  hint: string
}

export const DEFAULT_ORDER_BOOK_LABELS: LiveOrderBookLabels = {
  stageLabel: 'Live market order book depth ladder',
  colPrice: 'PRICE (USD)',
  colSize: 'SIZE',
  colTotal: 'CUMULATIVE',
  spread: 'Spread',
  pause: 'Pause',
  resume: 'Resume',
  bidPicked: 'Selected Bid',
  askPicked: 'Selected Ask',
  hint: 'Click any price row to pick a limit level or switch tick grouping',
}
