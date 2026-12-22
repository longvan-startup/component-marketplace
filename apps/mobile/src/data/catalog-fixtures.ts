import { type CatalogComponent, listResponseSchema } from '@marketplace/shared'

const RAW_FIXTURE_PAGE = {
  page: 1,
  pageSize: 12,
  total: 8,
  items: [
    {
      id: '5bfbe3a3-c6df-47bb-8eb5-31d0884b9ec9',
      slug: 'vernier-ruler',
      name: 'Tactile Vernier Ruler',
      summary: 'Thước đo quang học với quán tính trượt, vạch chia Gaussian và chữ số lăn Odometer.',
      description:
        'Thước đo quang học mô phỏng vòng xoay ống kính máy ảnh bằng nhôm phay. Kéo ngang để trượt theo đà quán tính kèm vạch phóng đại dưới kim đo và phản hồi xúc giác rõ ràng.',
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
        'Đặt nhiều ảnh vào một vùng xem gọn. Ảnh đang chọn mở rộng để khách xem chi tiết, các ảnh còn lại thu gọn mượt mà; truyền URL và alt riêng cho từng mục.',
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
        'Biến thao tác kéo thả thành mô phỏng ném đá trên mặt nước. Người dùng chọn hướng và lực bằng cách kéo, component tính quỹ đạo, số lần nảy và gợn sóng.',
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
      summary: 'So sánh tỷ trọng nhiều nhóm qua từng mốc bằng biểu đồ cột chồng.',
      description:
        'Dùng biểu đồ cột chồng để so sánh tỷ trọng từng nhóm theo thời gian. Hỗ trợ chạm trực tiếp trên màn hình cảm ứng và bàn phím để đọc chính xác tỷ lệ.',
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
        'Quả cầu kính làm biến dạng vùng ảnh bên dưới khi kéo. Tùy chỉnh kích thước, độ khúc xạ và bo góc cho ảnh sản phẩm hoặc portfolio.',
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
      id: 'c58516cb-06b7-4797-9b85-36d9adf9d64c',
      slug: 'command-vault',
      name: 'Kinetic Command Vault',
      summary: 'Thanh lệnh CLI chuyển đổi bun/pnpm/npm/yarn kèm chế độ soi token bảo mật.',
      description:
        'Thanh cài lệnh cho lập trình viên với nền tối gọn gàng: trượt chọn trình quản lý gói, sao chép lệnh một chạm và giữ nút để soi tạm token.',
      category: 'tool',
      tags: ['cli', 'clipboard', 'token', 'terminal'],
      latestVersion: '1.0.0',
      author: 'van',
      isPublished: true,
      accessTier: 'free',
    },
    {
      id: '88b3a2f1-2a77-4d28-a4b0-24b5f6a7ba44',
      slug: 'paper-fold',
      name: 'Paper Fold Sheet',
      summary: 'Tờ giấy gấp ba nếp 3D có đổ bóng theo góc chiếu khi kéo mép mở.',
      description:
        'Phiếu chi tiết bằng giấy gấp ba nếp thật trên không gian 3D. Kéo trực tiếp mép dưới lên hoặc xuống để cảm nhận sắc độ bề mặt đổi theo góc gập.',
      category: 'react-component',
      tags: ['paper', '3d', 'origami', 'sheet'],
      latestVersion: '1.0.0',
      author: 'van',
      isPublished: true,
      accessTier: 'pro',
    },
    {
      id: '2a9c0b1d-ee33-45c8-87b2-9d1a1b0a72f0',
      slug: 'split-flap',
      name: 'Split-Flap Board',
      summary: 'Bảng lật cơ học kiểu Solari sân bay, gõ chuỗi bất kỳ để lật từng lá.',
      description:
        'Bảng hiển thị trạng thái bằng các lá thép đen nhám xẻ đôi bản lề giữa. Chuyển preset hoặc nhập dòng chữ bất kỳ để từng nửa lá lật theo dây chuyền.',
      category: 'tool',
      tags: ['split-flap', 'typography', 'mechanical', 'board'],
      latestVersion: '1.0.0',
      author: 'van',
      isPublished: true,
      accessTier: 'pro',
    },
  ],
} as const

/** Validated once through the shared Zod schema so fixtures can never drift. */
export const MOBILE_CATALOG_FIXTURES: readonly CatalogComponent[] =
  listResponseSchema.parse(RAW_FIXTURE_PAGE).items
