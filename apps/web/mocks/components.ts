/** Mock catalog items kept compatible with the shared catalog contract. */

import type { CatalogItem } from '../features/catalog/catalog-source'
import { WAVE1_COMPONENTS } from './wave1-components'
import { WAVE2_COMPONENTS } from './wave2-components'
import { WAVE3_COMPONENTS } from './wave3-components'
import { WAVE4_PIXEL_COMPONENTS } from './wave4-components'

export const MOCK_COMPONENTS: CatalogItem[] = [
  {
    id: '5bfbe3a3-c6df-47bb-8eb5-31d0884b9ec9',
    slug: 'vernier-ruler',
    name: 'Tactile Vernier Ruler',
    summary:
      'Thước đo cơ học Thụy Sĩ với quán tính trượt, vạch chia Gaussian và chữ số lăn Odometer.',
    description:
      'Thước đo quang học mô phỏng vòng xoay ống kính máy ảnh bằng nhôm phay. Kéo ngang hoặc cuộn chuột để trượt theo đà quán tính kèm vạch phóng đại dưới kim đỏ và âm click cơ học 2ms.',
    category: 'animation',
    tags: ['ruler', 'physics', 'odometer', 'dial'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: 'a8b32562-8a8a-4c39-9c3a-f540dcb8cdb7',
    slug: 'image-accordion',
    name: 'Image Accordion',
    summary: 'Mở rộng ảnh đang chọn để người xem tập trung vào chi tiết trong gallery.',
    description:
      'Đặt nhiều ảnh vào một vùng xem gọn. Ảnh đang chọn mở rộng để khách xem chi tiết, các ảnh còn lại thu lại; truyền URL và alt riêng cho từng mục để dùng nội dung của dự án.',
    category: 'animation',
    tags: ['gallery', 'image', 'interaction', 'responsive'],
    latestVersion: '1.0.0',
    author: 'luva',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: '7d3b65dc-bb80-41aa-a1f9-6dfebfa62c11',
    slug: 'stone-skip',
    name: 'Stone Skip',
    summary: 'Mô phỏng ném đá để người dùng thử hướng và lực kéo ngay trong trang.',
    description:
      'Biến thao tác kéo-thả thành một mô phỏng ném đá trên mặt nước. Người dùng chọn hướng và lực bằng cách kéo, còn component tính quỹ đạo, số lần nảy và gợn sóng.',
    category: 'animation',
    tags: ['gesture', 'physics', 'water', 'interaction'],
    latestVersion: '1.1.0',
    author: 'luva',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: 'c02ce3b5-33d1-40af-b08c-bdb60c86e6fd',
    slug: 'stacked-bars',
    name: 'Stacked Bars',
    summary: 'So sánh tỷ trọng của nhiều nhóm qua từng mốc bằng một biểu đồ cột.',
    description:
      'Dùng biểu đồ cột chồng để so sánh tỷ trọng từng nhóm theo thời gian. Người xem có thể dùng chuột hoặc bàn phím để đọc tỷ lệ, còn bạn truyền dữ liệu thật và điều chỉnh số cột cùng khoảng cách.',
    category: 'react-component',
    tags: ['chart', 'data', 'interaction'],
    latestVersion: '1.1.0',
    author: 'luva',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: 'ea4bb287-8756-48a9-9b46-39782a497e16',
    slug: 'glass-bubble',
    name: 'Glass Bubble',
    summary: 'Di chuyển quả cầu để khúc xạ ảnh và tinh chỉnh hiệu ứng theo giao diện.',
    description:
      'Một quả cầu kính làm biến dạng vùng ảnh bên dưới khi được kéo. Đổi kích thước, độ khúc xạ và độ bo góc để phù hợp với ảnh sản phẩm hoặc portfolio.',
    category: 'animation',
    tags: ['glass', 'refraction', 'interaction'],
    latestVersion: '1.0.0',
    author: 'luva',
    isPublished: true,
    price: { amountMinor: 0, currency: 'VND' },
    requiresPaymentForUpdate: false,
    accessTier: 'pro',
  },
  {
    id: '88b3a2f1-2a77-4d28-a4b0-24b5f6a7ba44',
    slug: 'paper-fold',
    name: 'Paper Fold Sheet',
    summary: 'Tờ giấy gấp ba nếp 3D có đổ bóng theo góc chiếu sáng khi kéo mép mở.',
    description:
      'Phiếu chi tiết bằng giấy ngà gấp ba nếp thật trên không gian 3D. Kéo trực tiếp mép dưới lên hoặc xuống để cảm nhận độ tối mặt giấy thay đổi theo góc gập (Lambertian shading).',
    category: 'react-component',
    tags: ['paper', '3d', 'origami', 'receipt'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: 'd8fdb50e-3871-4e02-a61a-18b6ec42ab9a',
    slug: 'vinyl-sleeve',
    name: 'Vinyl Sleeve Player',
    summary:
      'Mâm đĩa than không viền với bìa nghệ thuật thật, rãnh đĩa phản quang và cần kim xoay mượt.',
    description:
      'Trải nghiệm nghe đĩa than tối giản không khung hộp: đĩa đen nổi rõ viền và ánh rãnh trên cả nền tối lẫn nền sáng, bìa album nghệ thuật thật, hỗ trợ truyền danh sách đĩa và file audioUrl trực tiếp.',
    category: 'animation',
    tags: ['vinyl', 'audio', 'turntable', 'interaction'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: 'c58516cb-06b7-4797-9b85-36d9adf9d64c',
    slug: 'command-vault',
    name: 'Kinetic Command Vault',
    summary: 'Thanh lệnh CLI giải mã tiền tố cơ học kèm nút giữ soi token bảo mật.',
    description:
      'Thanh cài lệnh cho lập trình viên với nền than chì tối giản: trượt gạch chân chuyển bun/pnpm/npm/yarn, giải mã riêng phần tiền tố lệnh và giữ nút để tạm thời gỡ mờ token.',
    category: 'tool',
    tags: ['cli', 'clipboard', 'token', 'terminal'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: '2a9c0b1d-ee33-45c8-87b2-9d1a1b0a72f0',
    slug: 'split-flap',
    name: 'Split-Flap Board',
    summary: 'Bảng lật cơ học Solari sân bay có bản lề xẻ giữa, gõ chữ bất kỳ để lật lá.',
    description:
      'Bảng hiển thị trạng thái bằng các lá thép đen nhám xẻ đôi bản lề giữa. Chuyển preset hoặc nhập dòng chữ bất kỳ để từng nửa lá trên lật 3D theo dây chuyền mượt mà.',
    category: 'tool',
    tags: ['split-flap', 'typography', 'mechanical', 'board'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: '9f4d7e12-51bc-4a8e-9b22-6e83a10c54d1',
    slug: 'market-candle-chart',
    name: 'Market Candle Chart',
    summary: 'Biểu đồ nến chứng khoán OHLCV kèm đường MA7, soi crosshair và khớp lệnh live.',
    description:
      'Biểu đồ tài chính chuẩn bàn giao dịch trên nền đen nhám: vẽ nến Nhật cùng cột khối lượng bằng Canvas Retina 2x, rê chuột soi từng mốc OHLCV, đổi khung 1D/1W/1M/1Y và tự ngủ khi ẩn tab.',
    category: 'react-component',
    tags: ['stocks', 'candlestick', 'finance', 'chart'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: '3c18e6b4-9d2a-4f7c-80e5-1b94f72a83e9',
    slug: 'metallic-card',
    name: 'Metallic Identity Card',
    summary: 'Thẻ ngân hàng Titanium & thẻ ID Studio nghiêng 3D bắt sáng kim loại, lật soi CVV.',
    description:
      'Thẻ vật lý 3D chuyển đổi giữa Titanium đen nhám, thẻ ID Studio và Private Gold. Rê chuột nghiêng theo lò xo quán tính kèm ánh kim loại bắt sáng, bấm lật 180 độ và giữ nút để soi CVV.',
    category: 'animation',
    tags: ['card', 'bank', 'id', '3d'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  ...WAVE1_COMPONENTS,
  ...WAVE2_COMPONENTS,
  ...WAVE3_COMPONENTS,
  ...WAVE4_PIXEL_COMPONENTS,
]
