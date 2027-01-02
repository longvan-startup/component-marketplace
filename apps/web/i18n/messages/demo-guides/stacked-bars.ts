/** Bilingual usage guide for the Stacked Bars demo popup. */
import type { DemoGuide } from '../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: [
    'React 19',
    'Không cần thư viện biểu đồ ngoài',
    'Dữ liệu gồm nhãn cột và giá trị của từng nhóm',
  ],
  install:
    'Chép cả thư mục stacked-bars (stacked-bars.tsx, stacked-bars-plot.tsx, stacked-bars-data.ts, stacked-bars.css, stacked-bars-plot.css) vào dự án rồi import StackedBars. Component tự import stylesheet.',
  usage: `import { StackedBars } from '@/components/luva/stacked-bars/stacked-bars'

const series = [
  { label: 'Trực tiếp', color: '#a78bfa' },
  { label: 'Tìm kiếm', color: '#2dd4bf' },
  { label: 'Giới thiệu', color: '#fbbf24' },
]
const data = [
  { label: 'T1', values: [1200, 860, 420] },
  { label: 'T2', values: [1320, 910, 480] },
]

export function TrafficChart() {
  return (
    <StackedBars
      data={data}
      series={series}
      locale="vi-VN"
      labels={{ title: 'Nguồn truy cập' }}
    />
  )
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
      defaultValue: '12',
      description: 'Số cột hiển thị, tối đa bằng độ dài data.',
    },
    {
      name: 'gap',
      type: 'number',
      defaultValue: '6',
      description: 'Khoảng cách giữa các cột, tính bằng pixel.',
    },
    {
      name: 'mode',
      type: "'value' | 'share'",
      defaultValue: "'value'",
      description: 'Chế độ ban đầu: giá trị thật hoặc tỷ lệ phần trăm.',
    },
    {
      name: 'labels',
      type: 'Partial<StackedBarsLabels>',
      description: 'Ghi đè chữ hiển thị và nhãn đọc màn hình. Mặc định là tiếng Anh.',
    },
    {
      name: 'locale',
      type: 'string',
      defaultValue: "'en-US'",
      description: 'Định dạng số, ví dụ vi-VN.',
    },
  ],
  behavior: [
    'Di chuột hoặc chọn cột để xem từng nhóm; bàn phím dùng mũi tên, Home, End và Esc.',
    'Bấm chú thích để ẩn hoặc hiện một nhóm; trục tự co lại theo nhóm còn hiện.',
    'Nút Giá trị và Tỷ lệ đổi giữa số thật và phần trăm của mỗi cột.',
    'Cột mọc lên khi tải trang; giảm chuyển động sẽ tắt hiệu ứng này.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: [
    'React 19',
    'No external chart library required',
    'Data is a label per column and a value per series',
  ],
  install:
    'Copy the whole stacked-bars folder (stacked-bars.tsx, stacked-bars-plot.tsx, stacked-bars-data.ts, stacked-bars.css, stacked-bars-plot.css) into your project, then import StackedBars. The component imports its stylesheets.',
  usage: `import { StackedBars } from '@/components/luva/stacked-bars/stacked-bars'

const series = [
  { label: 'Direct', color: '#a78bfa' },
  { label: 'Search', color: '#2dd4bf' },
  { label: 'Referral', color: '#fbbf24' },
]
const data = [
  { label: 'Jan', values: [1200, 860, 420] },
  { label: 'Feb', values: [1320, 910, 480] },
]

export function TrafficChart() {
  return (
    <StackedBars
      data={data}
      series={series}
      locale="en-US"
      labels={{ title: 'Traffic sources' }}
    />
  )
}`,
  props: [
    {
      name: 'data',
      type: 'readonly StackedBarsDatum[]',
      description: 'Each column has a label and a values array in series order.',
    },
    {
      name: 'series',
      type: 'readonly StackedBarsSeries[]',
      description: 'Name and colour of each data group.',
    },
    {
      name: 'bars',
      type: 'number',
      defaultValue: '12',
      description: 'Number of columns shown, at most the length of data.',
    },
    {
      name: 'gap',
      type: 'number',
      defaultValue: '6',
      description: 'Space between columns in pixels.',
    },
    {
      name: 'mode',
      type: "'value' | 'share'",
      defaultValue: "'value'",
      description: 'Starting view: raw values or percentage share.',
    },
    {
      name: 'labels',
      type: 'Partial<StackedBarsLabels>',
      description: 'Overrides the visible text and screen reader labels. English by default.',
    },
    {
      name: 'locale',
      type: 'string',
      defaultValue: "'en-US'",
      description: 'Number format, for example vi-VN.',
    },
  ],
  behavior: [
    'Hover or select a column to read each group; keys are arrows, Home, End and Esc.',
    'Click a legend chip to hide or show a group; the axis rescales to what is left.',
    'The Value and Share buttons switch between raw numbers and each column’s percent.',
    'Columns grow in on load; Reduce Motion turns that animation off.',
  ],
  license: 'MIT',
}

export const stackedBarsGuide = { vi, en }
