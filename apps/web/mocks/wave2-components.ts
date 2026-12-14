/** Wave 2 mock catalog entries compatible with the shared CatalogComponent contract. */
import type { CatalogItem } from '../features/catalog/catalog-source'

export const WAVE2_COMPONENTS: CatalogItem[] = [
  {
    id: '4a7e2b91-6c3d-4f18-8b25-9d14e6a32f11',
    slug: 'live-order-book',
    name: 'Live Order Book',
    summary:
      'Sổ lệnh chứng khoán và crypto realtime với thanh độ sâu thanh khoản, chênh lệch spread và nhấp nháy khớp lệnh.',
    description:
      'Bảng độ sâu thị trường chuẩn sàn giao dịch cho các cặp LUVA/USD, BTC/USD, ETH/USD: thanh thanh khoản Bid/Ask tự giãn mượt, đo tỷ lệ mua bán, đổi bước giá 1x/5x/10x và tự ngủ khi ẩn tab.',
    category: 'react-component',
    tags: ['stocks', 'orderbook', 'finance', 'trading'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: '6c8d3f14-9a2e-4b75-a163-2e78b4c91d22',
    slug: 'spring-file-stack',
    name: 'Spring File Stack',
    summary:
      'Chồng thẻ hồ sơ vật lý bung quạt theo lò xo khi rê chuột, hỗ trợ vuốt ngang lật thẻ và chọn lên đầu.',
    description:
      'Xếp lớp 4 bộ hồ sơ chất liệu khác nhau với tai đánh dấu thực tế. Rê chuột để bung quạt theo cung lò xo, bấm bất kỳ thẻ nào để nhảy lên đầu hoặc kéo ngang lật vòng mượt mà trên cả desktop và mobile.',
    category: 'animation',
    tags: ['stack', 'cards', 'spring', 'folder'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
]
