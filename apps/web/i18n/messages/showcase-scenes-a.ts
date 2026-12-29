/** Bilingual per-component showcase scene copy (part 1: Hero & Workspace pages). */
export interface SceneCopyEntry {
  readonly title: string
  readonly subtitle: string
  readonly nav: readonly [string, string, string]
  readonly note: string
}

const vi: Record<string, SceneCopyEntry> = {
  'sand-earth-globe': {
    title: 'Hạ tầng biên triển khai ở mọi khu vực',
    subtitle: 'Xoay địa cầu hạt cát trực tiếp trong hero của trang hạ tầng đám mây.',
    nav: ['Mạng lưới', 'Độ trễ', 'Tài liệu'],
    note: 'Kéo để xoay địa cầu hoặc đổi bảng màu ngay trong khung hero.',
  },
  'fluid-ink-ribbon': {
    title: 'Xưởng thiết kế chuyển động và vật liệu số',
    subtitle: 'Đặt shader mực lỏng WebGL2 làm điểm nhấn sống động cho trang chủ studio.',
    nav: ['Dự án', 'Xưởng', 'Liên hệ'],
    note: 'Rê chuột trên vùng mực để tạo dòng chảy tương tác theo con trỏ.',
  },
  'still-pond-ripple': {
    title: 'Kiến trúc tĩnh lặng lấy ánh sáng làm chất liệu',
    subtitle:
      'Mặt hồ gợn sóng khúc xạ ánh sáng dùng cho trang giới thiệu không gian và nghỉ dưỡng.',
    nav: ['Không gian', 'Công trình', 'Đặt lịch'],
    note: 'Chạm hoặc vuốt mặt nước để thả giọt sóng giao thoa.',
  },
  'glyph-morph-cube': {
    title: 'Nền tảng tính toán thời gian thực cho đội ngũ kỹ thuật',
    subtitle: 'Khối lập phương ma trận chấm biến đổi ký tự khi rê chuột trong hero sản phẩm dev.',
    nav: ['Nền tảng', 'API', 'Bảng giá'],
    note: 'Di chuyển chuột quanh khối 3D để kích hoạt vùng biến hình ký tự.',
  },
  'glass-bubble': {
    title: 'Thấu kính quang học cho trang giới thiệu sản phẩm',
    subtitle: 'Quả cầu khúc xạ cho phép khách soi từng chi tiết ảnh ngay trên trang.',
    nav: ['Sản phẩm', 'Thông số', 'Thư viện'],
    note: 'Kéo quả cầu qua khung ảnh để kiểm tra độ khúc xạ.',
  },
  'stone-skip': {
    title: 'Trang giới thiệu mang cảm giác chơi tương tác thật',
    subtitle: 'Nhúng mô phỏng vật lý ném đá để giữ chân người xem trên trang giới thiệu studio.',
    nav: ['Tác phẩm', 'Thử nghiệm', 'Giới thiệu'],
    note: 'Kéo thả để chọn góc và lực ném ngay trong khung hero.',
  },
  'metallic-card': {
    title: 'Thẻ kim loại định danh dành cho khách hàng ưu tiên',
    subtitle: 'Trình bày thẻ 3D bắt sáng, lật mặt sau và giữ soi CVV trên trang mở thẻ.',
    nav: ['Quyền lợi', 'Hạn mức', 'Mở thẻ'],
    note: 'Rê chuột để nghiêng thẻ, bấm lật 180 độ hoặc giữ nút soi CVV.',
  },
  'vernier-ruler': {
    title: 'Độ chính xác quang học trên từng milimet',
    subtitle: 'Thước chia cơ học quán tính dùng cho trang thông số máy ảnh hoặc thiết bị đo.',
    nav: ['Ống kính', 'Thông số', 'Cửa hàng'],
    note: 'Kéo ngang hoặc cuộn chuột để chỉnh vạch đo theo quán tính.',
  },
  'vietqr-transfer-pad': {
    title: 'Chuyển khoản nhanh qua VietQR',
    subtitle: 'Bàn phím nhập tiền và mã VietQR nhúng số tiền đặt cạnh thẻ số dư tài khoản.',
    nav: ['Tổng quan', 'Chuyển tiền', 'Lịch sử'],
    note: 'Nhập số tiền, chọn mệnh giá nhanh rồi chuyển tab tạo mã VietQR.',
  },
  'balance-vault-card': {
    title: 'Quản lý tài khoản và chi tiêu cá nhân',
    subtitle: 'Thẻ số dư ẩn an toàn kết hợp thanh tỷ trọng chi tiêu lọc giao dịch tức thì.',
    nav: ['Tài khoản', 'Chi tiêu', 'Chuyển khoản'],
    note: 'Bấm biểu tượng mắt để ẩn/hiện số dư hoặc chọn nhóm chi tiêu.',
  },
  'market-candle-chart': {
    title: 'Biểu đồ phiên giao dịch LUVA / USD',
    subtitle: 'Biểu đồ nến OHLCV ghép trực tiếp cạnh sổ lệnh độ sâu thị trường.',
    nav: ['Thị trường', 'Biểu đồ', 'Danh mục'],
    note: 'Rê chuột soi từng cây nến và đổi khung thời gian 1D / 1W / 1M / 1Y.',
  },
  'live-order-book': {
    title: 'Bàn khớp lệnh và độ sâu thanh khoản',
    subtitle: 'Sổ lệnh Bid/Ask thời gian thực đặt cạnh biểu đồ giá trên sàn giao dịch.',
    nav: ['Giao dịch', 'Sổ lệnh', 'Lệnh chờ'],
    note: 'Đổi cặp tài sản hoặc bước giá gom lệnh 1x / 5x / 10x.',
  },
  'stacked-bars': {
    title: 'Phân tích tỷ trọng doanh thu theo quý',
    subtitle: 'Biểu đồ cột chồng cho phép bật tắt từng nhóm và so sánh giá trị với phần trăm.',
    nav: ['Doanh thu', 'Kênh bán', 'Xuất báo cáo'],
    note: 'Bấm vào chú thích để ẩn nhóm hoặc chuyển chế độ tỷ trọng.',
  },
  'spring-file-stack': {
    title: 'Kho hồ sơ dự án và tài liệu khách hàng',
    subtitle: 'Chồng hồ sơ bung quạt lò xo giúp lật chọn tài liệu nhanh trong không gian làm việc.',
    nav: ['Dự án', 'Hồ sơ', 'Chia sẻ'],
    note: 'Rê chuột để bung quạt hoặc kéo ngang để lật từng tập hồ sơ.',
  },
  'manga-spread-reader': {
    title: 'Trình đọc chương mới chế độ hai trang',
    subtitle: 'Kéo mép trang lật tờ giấy 3D hai mặt và đổi ánh sáng đọc Tối / Giấy ngà / Sáng.',
    nav: ['Chương 42', 'Danh sách chương', 'Đánh dấu'],
    note: 'Kéo góc trang hoặc bấm Prev/Next để lật sang trang tiếp theo.',
  },
  'manga-volume-shelf': {
    title: 'Thư viện tập truyện và sách điện tử',
    subtitle: 'Kệ trưng bày bìa 3D có nếp gáy sách, bookmark tủ truyện và thanh đọc tiếp.',
    nav: ['Kệ sách', 'Đang đọc', 'Đã lưu'],
    note: 'Rê chuột qua từng bìa tập để xem hiệu ứng nghiêng và lưu tủ truyện.',
  },
}

const en: Record<string, SceneCopyEntry> = {
  'sand-earth-globe': {
    title: 'Edge infrastructure deployed across every region',
    subtitle: 'Interactive sand globe placed inside a cloud network hero section.',
    nav: ['Network', 'Latency', 'Docs'],
    note: 'Drag to spin the globe or switch palette right inside the hero.',
  },
  'fluid-ink-ribbon': {
    title: 'Motion craft and digital material studio',
    subtitle: 'WebGL2 fluid ink shader serving as an interactive studio hero backdrop.',
    nav: ['Work', 'Studio', 'Contact'],
    note: 'Move the pointer over the ink field to stir live currents.',
  },
  'still-pond-ripple': {
    title: 'Quiet architecture shaped by water and light',
    subtitle: 'Refractive 2D water ripple canvas embedded inside a calm spatial landing page.',
    nav: ['Spaces', 'Projects', 'Visit'],
    note: 'Tap or drag across the pond surface to send interfering ripples.',
  },
  'glyph-morph-cube': {
    title: 'Realtime compute primitives for engineering teams',
    subtitle: 'Isometric dot-matrix cube morphing into glyphs inside a developer hero.',
    nav: ['Platform', 'API', 'Pricing'],
    note: 'Sweep the pointer across the 3D faces to trigger glyph morphing.',
  },
  'glass-bubble': {
    title: 'Optical refraction lens for product storytelling',
    subtitle: 'Draggable glass sphere magnifying surface detail right on a showcase page.',
    nav: ['Product', 'Specs', 'Gallery'],
    note: 'Drag the lens across the artwork to inspect live refraction.',
  },
  'stone-skip': {
    title: 'An interactive studio page people want to play with',
    subtitle: 'Physics-driven stone skipping embedded into an agency playground hero.',
    nav: ['Archive', 'Lab', 'About'],
    note: 'Pull and release to set angle and throw power directly on the page.',
  },
  'metallic-card': {
    title: 'Anodized titanium membership built for private clients',
    subtitle: '3D metallic card with damped tilt sheen, 180 flip, and hold-to-reveal CVV.',
    nav: ['Benefits', 'Limits', 'Apply'],
    note: 'Tilt with the pointer, flip the card, or hold to inspect CVV.',
  },
  'vernier-ruler': {
    title: 'Optical precision down to every millimeter',
    subtitle: 'Inertial mechanical dial embedded inside a camera hardware spec page.',
    nav: ['Lenses', 'Specs', 'Store'],
    note: 'Drag or scroll horizontally to glide across Gaussian ticks.',
  },
  'vietqr-transfer-pad': {
    title: 'Instant transfer with live VietQR',
    subtitle: 'Tactile transfer keypad paired alongside the live account ledger card.',
    nav: ['Overview', 'Transfer', 'History'],
    note: 'Enter an amount, tap quick chips, then switch to generate the QR.',
  },
  'balance-vault-card': {
    title: 'Personal accounts and monthly spending',
    subtitle: 'Fixed-length balance privacy mask with interactive spending category filters.',
    nav: ['Accounts', 'Spending', 'Transfers'],
    note: 'Toggle balance visibility or click any spending segment to filter.',
  },
  'market-candle-chart': {
    title: 'LUVA / USD live session chart',
    subtitle: 'Retina OHLCV candlesticks paired next to the realtime order book.',
    nav: ['Markets', 'Chart', 'Portfolio'],
    note: 'Hover to scrub OHLCV candles and switch 1D / 1W / 1M / 1Y views.',
  },
  'live-order-book': {
    title: 'Realtime execution desk and market depth',
    subtitle: 'Live Bid/Ask depth book positioned alongside the price chart.',
    nav: ['Trade', 'Order book', 'Open orders'],
    note: 'Switch trading pairs or adjust price grouping between 1x, 5x, and 10x.',
  },
  'stacked-bars': {
    title: 'Quarterly revenue mix across channels',
    subtitle: 'Interactive stacked columns comparing absolute totals and percentage shares.',
    nav: ['Revenue', 'Channels', 'Export'],
    note: 'Toggle legend items or switch between value and share modes.',
  },
  'spring-file-stack': {
    title: 'Client dossiers and project workspace',
    subtitle: 'Spring-fanned file stack for browsing folders cleanly inside a workspace.',
    nav: ['Projects', 'Files', 'Shared'],
    note: 'Hover to fan the stack or drag sideways to flip through dossiers.',
  },
  'manga-spread-reader': {
    title: 'Two-page chapter reading view',
    subtitle: 'Physical 2-sided 3D page turn with Dark, Sepia, and Crisp lighting.',
    nav: ['Chapter 42', 'Chapters', 'Bookmarks'],
    note: 'Drag a page corner or use Prev/Next to flip across the spine.',
  },
  'manga-volume-shelf': {
    title: 'Digital volume shelf and reading library',
    subtitle: '3D tankobon covers with spine crease, bookmark toggle, and quick resume.',
    nav: ['Library', 'Reading', 'Saved'],
    note: 'Hover covers for 3D tilt sheen and bookmark volumes to resume.',
  },
}

export const showcaseScenesA = { vi, en }
