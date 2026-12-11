/** Catalog list, component cards and the details shown in the card popup. */
const vi = {
  title: 'Component',
  metaTitle: 'Danh mục component',
  metaDescription: 'Duyệt các component và hiệu ứng UI đã publish trên thư viện.',
  all: 'Tất cả',
  filterLabel: 'Lọc danh mục',
  categories: { animation: 'Hiệu ứng', 'react-component': 'Component React', tool: 'Công cụ' },
  status: { published: 'Đã publish', draft: 'Bản nháp' },
  summary: (total: number, query: string | undefined, page: number) =>
    `${total} kết quả${query ? ` cho “${query}”` : ''} · trang ${page}`,
  unavailable: 'Catalog tạm thời chưa tải được. Vui lòng thử lại sau.',
  empty: 'Chưa có component nào khớp. Thử từ khóa khác.',
  emptyFiltered: 'Chưa có component nào khớp với bộ lọc hiện tại.',
  clearSearch: 'Xóa từ khóa',
  resetFilters: 'Đặt lại bộ lọc',
  tierLabel: 'Lọc theo gói',
  tierAll: 'Mọi gói',
  tierFree: 'Miễn phí',
  tierPro: 'Pro',
  previewAction: 'Xem thử',
  byAuthor: (author: string) => `bởi ${author}`,
  details: 'Chi tiết',
  author: 'Tác giả',
  category: 'Danh mục',
  loadingList: 'Đang tải danh sách component…',
  componentCopy: {
    'image-accordion': {
      summary: 'Mở rộng ảnh đang chọn để người xem tập trung vào chi tiết trong gallery.',
      description:
        'Đặt nhiều ảnh vào một vùng xem gọn. Ảnh đang chọn mở rộng để khách xem chi tiết, các ảnh còn lại thu lại; truyền URL và alt riêng cho từng mục để dùng nội dung của dự án.',
    },
    'stone-skip': {
      summary: 'Mô phỏng ném đá để người dùng thử hướng và lực kéo ngay trong trang.',
      description:
        'Biến thao tác kéo-thả thành một mô phỏng ném đá trên mặt nước. Người dùng chọn hướng và lực bằng cách kéo, còn component tính quỹ đạo, số lần nảy và gợn sóng.',
    },
    'stacked-bars': {
      summary: 'So sánh tỷ trọng của nhiều nhóm qua từng mốc bằng một biểu đồ cột.',
      description:
        'Dùng biểu đồ cột chồng để so sánh tỷ trọng từng nhóm theo thời gian. Người xem có thể dùng chuột hoặc bàn phím để đọc tỷ lệ, còn bạn truyền dữ liệu thật và điều chỉnh số cột cùng khoảng cách.',
    },
    'glass-bubble': {
      summary: 'Di chuyển quả cầu để khúc xạ ảnh và tinh chỉnh hiệu ứng theo giao diện.',
      description:
        'Một quả cầu kính làm biến dạng vùng ảnh bên dưới khi được kéo. Đổi kích thước, độ khúc xạ và độ bo góc để phù hợp với ảnh sản phẩm hoặc portfolio.',
    },
    'shimmer-skeleton-block': {
      summary: 'Khối khung chờ có tia sáng quét mượt, tôn trọng cài đặt giảm chuyển động.',
      description:
        'Một khối placeholder chữ nhật có tia sáng shimmer lướt qua. Tự động chuyển sang nhịp thở dịu nhẹ khi người dùng bật prefers-reduced-motion.',
    },
    'fade-list-group': {
      summary: 'Danh sách hiện dần lần lượt theo thứ tự từng mục ngay khi hiển thị.',
      description:
        'Tạo hiệu ứng trượt và hiện dần nối tiếp cho các mục trong danh sách khi mở trang. Có thể chỉnh độ trễ xen kẽ và tự tắt ở chế độ giảm chuyển động.',
    },
    'badge-row': {
      summary: 'Hàng huy hiệu trạng thái tự xuống dòng với các biến thể màu đồng bộ.',
      description:
        'Hàng flex tự gói gọn trên màn hình nhỏ, sử dụng trực tiếp nguyên tố badge dùng chung để giữ phong cách nhất quán toàn ứng dụng.',
    },
    'copyable-slug-field': {
      summary: 'Ô hiển thị slug chỉ đọc kèm nút sao chép nhanh và phản hồi trực quan.',
      description:
        'Trường tiện ích gọn cho trang chi tiết component. Dùng Web Clipboard API kèm trạng thái phản hồi rõ và dự phòng chọn vùng chữ khi trình duyệt chặn clipboard.',
    },
    'version-diff-previewer': {
      summary: 'So sánh gọn sự thay đổi props giữa hai phiên bản đã phát hành.',
      description:
        'Hiển thị bảng đối chiếu hai cột cho props giữa hai phiên bản, làm nổi bật phần thêm mới và loại bỏ cho trang chi tiết.',
    },
  } as Record<string, { summary: string; description: string }>,
}

const en: typeof vi = {
  title: 'Components',
  metaTitle: 'Component catalog',
  metaDescription: 'Browse published UI components and motion in the library.',
  all: 'All',
  filterLabel: 'Filter by category',
  categories: { animation: 'Animation', 'react-component': 'React component', tool: 'Tool' },
  status: { published: 'Published', draft: 'Draft' },
  summary: (total: number, query: string | undefined, page: number) =>
    `${total} ${total === 1 ? 'result' : 'results'}${query ? ` matching “${query}”` : ''} · page ${page}`,
  unavailable: 'The catalog could not load. Please try again later.',
  empty: 'No components match yet. Try a different keyword.',
  emptyFiltered: 'No components match the current filters.',
  clearSearch: 'Clear search',
  resetFilters: 'Reset filters',
  tierLabel: 'Filter by tier',
  tierAll: 'All tiers',
  tierFree: 'Free',
  tierPro: 'Pro',
  previewAction: 'Preview',
  byAuthor: (author: string) => `by ${author}`,
  details: 'Details',
  author: 'Author',
  category: 'Category',
  loadingList: 'Loading components…',
  componentCopy: {
    'image-accordion': {
      summary: 'Expands the active image so visitors focus on details inside a compact gallery.',
      description:
        'Packs multiple photos into one compact strip. The focused photo expands for detail while neighbors fold back; pass your own image URLs and alt text.',
    },
    'stone-skip': {
      summary:
        'Interactive stone-skipping physics letting visitors aim and launch right on the page.',
      description:
        'Turns drag-and-release into a water-skipping simulation. Visitors pull to set angle and strength while the component computes trajectory, bounces, and ripples.',
    },
    'stacked-bars': {
      summary: 'Compare category shares across intervals in one interactive stacked column chart.',
      description:
        'Uses stacked columns to compare each group share over time. Visitors can inspect ratios by mouse or keyboard while you pass real series data, column count, and spacing.',
    },
    'glass-bubble': {
      summary: 'Drag a refractive glass orb over imagery and tune the lens to fit your layout.',
      description:
        'A draggable glass sphere that bends the scene underneath. Adjust sphere size, refraction bend, and corner radius to match product shots or portfolios.',
    },
    'shimmer-skeleton-block': {
      summary: 'Content placeholder shimmer that respects reduced motion.',
      description:
        'One rectangular placeholder with a shimmer sweep. Respects prefers-reduced-motion by swapping to a soft pulse.',
    },
    'fade-list-group': {
      summary: 'List whose items fade up on first paint, index-staggered.',
      description:
        'Applies a short fade and translate to list items on mount. Configurable stagger; disabled entirely under prefers-reduced-motion.',
    },
    'badge-row': {
      summary: 'Wrapping row of status badges with neutral, brand, and success variants.',
      description:
        'Flex row that wraps gracefully on narrow screens; relies on the shared badge primitive so variants stay consistent site-wide.',
    },
    'copyable-slug-field': {
      summary: 'Readonly slug text with a copy-to-clipboard action and live feedback.',
      description:
        'Small utility field for marketplace detail pages. Uses the Web Clipboard API with visible feedback and falls back to text selection when clipboard access is denied.',
    },
    'version-diff-previewer': {
      summary: 'Compact component props diff between two published versions.',
      description:
        'Renders a two-column diff of prop tables between versions, highlighting additions and removals. Read-only; intended for detail pages.',
    },
  },
}

export const catalog = { vi, en }
