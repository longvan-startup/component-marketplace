/** Bilingual usage guide for the Stacked Bars demo popup. */
import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: [
    'React 19',
    'Không cần thư viện biểu đồ ngoài',
    'Dữ liệu gồm nhãn và giá trị từng nhóm',
  ],
  install:
    'Đặt stacked-bars.tsx, stacked-bars-data.ts và stacked-bars.css trong cùng thư mục, rồi import component và stylesheet.',
  usage: `import { StackedBars } from './stacked-bars'
import './stacked-bars.css'

const series = [
  { label: 'Trực tiếp', color: '#6d28d9' },
  { label: 'Tìm kiếm', color: '#0f766e' },
  { label: 'Giới thiệu', color: '#b45309' },
]
const data = [
  { label: 'Thứ 2', values: [36, 24, 18] },
  { label: 'Thứ 3', values: [31, 32, 21] },
]

export function TrafficChart() {
  return <StackedBars data={data} series={series} bars={data.length} gap={6} />
}`,
  props: [
    {
      name: 'data',
      type: 'readonly StackedBarsDatum[]',
      description: 'Mỗi cột có label và mảng values cùng thứ tự với series.',
    },
    {
      name: 'series',
      type: 'readonly StackedBarsSeries[]',
      description: 'Tên và màu của từng nhóm dữ liệu.',
    },
    {
      name: 'bars',
      type: 'number',
      defaultValue: '8',
      description: 'Số cột hiển thị, tối đa bằng độ dài data.',
    },
    {
      name: 'gap',
      type: 'number',
      defaultValue: '6',
      description: 'Khoảng cách giữa các cột, tính bằng pixel.',
    },
  ],
  behavior: [
    'Di chuột hoặc chọn cột để xem tỷ lệ từng nhóm; bàn phím dùng mũi tên trái/phải, Home và End.',
    'Thanh chỉnh số cột và khoảng cách nằm trong popup demo.',
    'Các giá trị mặc định được gắn nhãn minh hoạ; thay bằng dữ liệu của ứng dụng khi sử dụng.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: [
    'React 19',
    'No external charting library required',
    'Data array with labels and per-series numeric values',
  ],
  install:
    'Place stacked-bars.tsx, stacked-bars-data.ts, and stacked-bars.css in the same folder, then import the component and stylesheet.',
  usage: `import { StackedBars } from './stacked-bars'
import './stacked-bars.css'

const series = [
  { label: 'Direct', color: '#6d28d9' },
  { label: 'Search', color: '#0f766e' },
  { label: 'Referral', color: '#b45309' },
]
const data = [
  { label: 'Mon', values: [36, 24, 18] },
  { label: 'Tue', values: [31, 32, 21] },
]

export function TrafficChart() {
  return <StackedBars data={data} series={series} bars={data.length} gap={6} />
}`,
  props: [
    {
      name: 'data',
      type: 'readonly StackedBarsDatum[]',
      description: 'Each column provides a label and a values array matching the series order.',
    },
    {
      name: 'series',
      type: 'readonly StackedBarsSeries[]',
      description: 'Display label and fill color for each stacked segment.',
    },
    {
      name: 'bars',
      type: 'number',
      defaultValue: '8',
      description: 'Number of columns to display, capped at data.length.',
    },
    {
      name: 'gap',
      type: 'number',
      defaultValue: '6',
      description: 'Spacing between columns in pixels.',
    },
  ],
  behavior: [
    'Hover or select a column to inspect series shares; use Left/Right arrows, Home, and End with a keyboard.',
    'Controls for column count and spacing are live inside the demo popup.',
    'Built-in values are labeled as sample data; swap them with your application metrics in production.',
  ],
  license: 'MIT',
}

export const stackedBarsGuide = { vi, en }
