/** Authentic editorial & product copy for Showcase scenes (part 1: Hero, Editorial, Fintech, Market). */
export interface SceneCopyEntry {
  readonly kicker: string
  readonly title: string
  readonly subtitle: string
  readonly nav: readonly [string, string, string]
  readonly ctaPrimary: string
  readonly ctaSecondary: string
  readonly highlights: readonly [string, string, string]
}

const vi: Record<string, SceneCopyEntry> = {
  'fluid-ink-ribbon': {
    kicker: 'TOKYO · ZURICH',
    title: 'Chất liệu số chuyển động như lụa trong nước sâu',
    subtitle:
      'Xưởng thiết kế thương hiệu và trải nghiệm tương tác dành cho những sản phẩm không muốn hòa lẫn.',
    nav: ['Tác phẩm', 'Xưởng', 'Liên hệ'],
    ctaPrimary: 'Đặt lịch trao đổi',
    ctaSecondary: 'Xem hồ sơ 2026',
    highlights: ['Thiết kế nhận diện số', 'Đồ họa WebGL thời gian thực', 'Hệ thống chuyển động'],
  },
  'still-pond-ripple': {
    kicker: 'KIẾN TRÚC & KHÔNG GIAN',
    title: 'Mặt nước yên tĩnh giữ nhịp thở cho kiến trúc',
    subtitle:
      'Nōma thiết kế không gian nghỉ dưỡng và nhà ở lấy ánh sáng tự nhiên, đá và nước làm vật liệu chính.',
    nav: ['Công trình', 'Triết lý', 'Tham quan'],
    ctaPrimary: 'Xem dự án tiêu biểu',
    ctaSecondary: 'Đặt lịch tham quan',
    highlights: ['Kyoto Pavilion 2025', 'Vật liệu thô bản địa', 'Cảnh quan thiền định'],
  },
  'sand-earth-globe': {
    kicker: 'HẠ TẦNG BIÊN TOÀN CẦU',
    title: 'Triển khai một lần, phản hồi sát người dùng khắp thế giới',
    subtitle:
      'Định tuyến lưu lượng tự động qua cụm máy chủ phân tán mà không cần cấu hình vùng thủ công.',
    nav: ['Mạng lưới', 'Độ trễ', 'Tài liệu'],
    ctaPrimary: 'Khởi tạo cụm biên',
    ctaSecondary: 'Đọc kiến trúc mạng',
    highlights: [
      'Tự động chuyển vùng khi có sự cố',
      'Không cần cấu hình DNS thủ công',
      'Tương thích chuẩn Web API',
    ],
  },
  'glyph-morph-cube': {
    kicker: 'NỀN TẢNG TÍNH TOÁN',
    title: 'Biến đổi dữ liệu phức tạp thành hạ tầng gọn nhẹ',
    subtitle:
      'Helios cung cấp bộ máy lập lịch tác vụ thời gian thực cho đội ngũ xây dựng công cụ kỹ thuật.',
    nav: ['Nền tảng', 'API', 'Bảng giá'],
    ctaPrimary: 'Tạo dự án mới',
    ctaSecondary: 'Đọc tài liệu API',
    highlights: [
      'Thực thi cô lập từng phiên',
      'Nhật ký truy vết tức thì',
      'Mở rộng theo tải thực tế',
    ],
  },
  'glass-bubble': {
    kicker: 'QUANG HỌC & VẬT LIỆU',
    title: 'Nhìn rõ từng thớ chất liệu qua thấu kính thủy tinh',
    subtitle:
      'Vetro chế tác ống kính và bề mặt trưng bày số dành cho bảo tàng và thương hiệu công nghiệp.',
    nav: ['Bộ sưu tập', 'Vật liệu', 'Xưởng'],
    ctaPrimary: 'Mở catalog vật liệu',
    ctaSecondary: 'Liên hệ chế tác',
    highlights: [
      'Khúc xạ theo góc nhìn thật',
      'Tương thích khung ảnh độ phân giải cao',
      'Vận hành mượt trên màn hình chạm',
    ],
  },
  'stone-skip': {
    kicker: 'PHÒNG THÍ NGHIỆM TƯƠNG TÁC',
    title: 'Thiết kế web có thể chạm, kéo và chơi như vật thật',
    subtitle:
      'Atelier Kaze xây dựng các trang giới thiệu sản phẩm giàu cảm giác vật lý thay cho khung chữ tĩnh.',
    nav: ['Lưu trữ', 'Thử nghiệm', 'Giới thiệu'],
    ctaPrimary: 'Khám phá phòng lab',
    ctaSecondary: 'Gửi đề bài dự án',
    highlights: [
      'Mô phỏng vật lý 60 khung hình',
      'Tự nghỉ khi không tương tác',
      'Chạy nhẹ trên trình duyệt di động',
    ],
  },
  'mono-color-curtain': {
    kicker: 'SỐ 14 · ĐỊA CHẤT SA THẠCH',
    title: 'Giữa bản phim trắng đen và hẻm núi sa thạch đỏ',
    subtitle:
      'Phóng sự ảnh so sánh bản tráng bạc tương phản cao với ánh nắng cuối chiều lọt qua vách đá.',
    nav: ['Ấn phẩm', 'Phóng sự ảnh', 'Đăng ký đọc'],
    ctaPrimary: 'Đọc toàn bài',
    ctaSecondary: 'Lưu vào danh sách',
    highlights: ['Máy ảnh 35mm toàn khung', 'Hẻm núi đá sa thạch', 'Bản in giới hạn'],
  },
  'image-accordion': {
    kicker: 'TRIỂN LÃM THƯỜNG NIÊN',
    title: 'Năm miền khí hậu qua ống kính phim khổ trung',
    subtitle:
      'Tuyển chọn năm khung cảnh từ rừng sương phương Bắc tới hẻm núi sa thạch đỏ trong ấn phẩm mùa thu.',
    nav: ['Bộ ảnh', 'Tác giả', 'Đặt sách in'],
    ctaPrimary: 'Xem thông tin sách',
    ctaSecondary: 'Lịch triển lãm',
    highlights: ['Rừng thông sương mù', 'Đỉnh núi băng tuyết', 'Hẻm núi sa thạch đỏ'],
  },
  'vernier-ruler': {
    kicker: 'KŌGAKU M11 · THÔNG SỐ CƠ KHÍ',
    title: 'Vòng lấy nét nhôm phay với độ rơ bằng không',
    subtitle:
      'Kiểm tra cảm giác chia vạch quang học và khoảng lấy nét trực tiếp trên thang đo cơ học Kōgaku.',
    nav: ['Ống kính', 'Cơ khí', 'Đại lý'],
    ctaPrimary: 'Xem bảng thông số',
    ctaSecondary: 'Đặt lịch cầm thử',
    highlights: [
      'Thân nhôm nguyên khối',
      'Thang chia khắc laser',
      'Hành trình mượt theo quán tính',
    ],
  },
  'vietqr-transfer-pad': {
    kicker: 'TÀI KHOẢN THANH TOÁN',
    title: 'Chuyển khoản nhanh qua VietQR',
    subtitle:
      'Nhập số tiền, tạo mã nhận tiền nhúng sẵn hạn mức và theo dõi số dư tài khoản trên cùng màn hình.',
    nav: ['Tổng quan', 'Chuyển tiền', 'Lịch sử'],
    ctaPrimary: 'Tạo mã nhận tiền',
    ctaSecondary: 'Xuất sao kê',
    highlights: [
      'Miễn phí chuyển khoản nội địa',
      'Tự sinh mã VietQR theo số tiền',
      'Đối soát biến động tức thì',
    ],
  },
  'balance-vault-card': {
    kicker: 'QUẢN LÝ TÀI CHÍNH CÁ NHÂN',
    title: 'Tổng quan tài khoản & dòng chi tiêu',
    subtitle:
      'Chuyển nhanh giữa tài khoản thanh toán, tiết kiệm, tín dụng và lọc giao dịch theo nhóm chi tiêu.',
    nav: ['Tài khoản', 'Chi tiêu', 'Chuyển tiền'],
    ctaPrimary: 'Lập ngân sách tháng',
    ctaSecondary: 'Tải báo cáo',
    highlights: [
      'Ẩn số dư an toàn không lộ độ dài',
      'Lọc giao dịch theo từng nhóm',
      'Chuyển khoản ngay bên cạnh',
    ],
  },
  'metallic-card': {
    kicker: 'VESPERA PRIVATE · HẠNG THÀNH VIÊN',
    title: 'Thẻ kim loại Titanium cắt CNC cho khách hàng ưu tiên',
    subtitle:
      'Kiểm tra bề mặt phản chiếu kim loại, lật mặt sau và quản lý mã bảo mật ngay trên ứng dụng.',
    nav: ['Đặc quyền', 'Biểu phí', 'Mở thẻ'],
    ctaPrimary: 'Đăng ký mở thẻ',
    ctaSecondary: 'So sánh hạng thẻ',
    highlights: ['Phòng chờ sân bay quốc tế', 'Khóa mở CVV tức thì', 'Hỗ trợ riêng toàn cầu'],
  },
  'market-candle-chart': {
    kicker: 'APEX EXCHANGE · GIAO DỊCH GIAO NGAY',
    title: 'Biểu đồ phiên NVDA / USD',
    subtitle:
      'Theo dõi diễn biến giá theo nến Nhật cùng độ sâu sổ lệnh Bid/Ask trên cùng mặt bàn giao dịch.',
    nav: ['Thị trường', 'Giao ngay', 'Danh mục'],
    ctaPrimary: 'Đặt lệnh mới',
    ctaSecondary: 'Cài cảnh báo giá',
    highlights: [
      'Nến OHLCV kèm đường MA7',
      'Đổi khung 1D / 1W / 1M / 1Y',
      'Đối chiếu độ sâu sổ lệnh trực tiếp',
    ],
  },
  'live-order-book': {
    kicker: 'APEX EXCHANGE · ĐỘ SÂU THỊ TRƯỜNG',
    title: 'Sổ lệnh thanh khoản thời gian thực',
    subtitle: 'Quan sát chênh lệch giá mua bán, gom bước giá và theo dõi biểu đồ phiên liền kề.',
    nav: ['Sổ lệnh', 'Lệnh chờ', 'Lịch sử khớp'],
    ctaPrimary: 'Tùy chỉnh bước giá',
    ctaSecondary: 'Xem phí giao dịch',
    highlights: [
      'Cập nhật khớp lệnh liên tục',
      'Gom bước giá 1x / 5x / 10x',
      'Đo tỷ lệ lực mua bán trực tiếp',
    ],
  },
  'stacked-bars': {
    kicker: 'PULSE FINANCE · BÁO CÁO QUÝ',
    title: 'Tỷ trọng nguồn thu theo từng giai đoạn',
    subtitle: 'So sánh giá trị tuyệt đối và cơ cấu phần trăm giữa các mảng kinh doanh theo tháng.',
    nav: ['Tổng quan', 'Doanh thu', 'Xuất file'],
    ctaPrimary: 'Tải báo cáo CSV',
    ctaSecondary: 'Chia sẻ với nhóm',
    highlights: [
      'Ẩn hiện từng nhóm trên chú thích',
      'Đổi nhanh giá trị và phần trăm',
      'Đọc chi tiết từng cột bằng bàn phím',
    ],
  },
}

const en: Record<string, SceneCopyEntry> = {
  'fluid-ink-ribbon': {
    kicker: 'TOKYO · ZURICH',
    title: 'Digital surfaces that move like silk in deep water',
    subtitle:
      'An independent brand and interactive design studio crafting expressive web experiences.',
    nav: ['Work', 'Studio', 'Contact'],
    ctaPrimary: 'Start a project',
    ctaSecondary: 'View 2026 reel',
    highlights: ['Digital identity systems', 'Realtime WebGL surfaces', 'Motion engineering'],
  },
  'still-pond-ripple': {
    kicker: 'ARCHITECTURE & SPACES',
    title: 'Still water holding the quiet rhythm of architecture',
    subtitle:
      'Nōma shapes coastal pavilions and quiet residences from raw stone, daylight, and water.',
    nav: ['Projects', 'Ethos', 'Visit'],
    ctaPrimary: 'Explore works',
    ctaSecondary: 'Book a visit',
    highlights: ['Kyoto Pavilion 2025', 'Local raw materials', 'Quiet water courtyards'],
  },
  'sand-earth-globe': {
    kicker: 'GLOBAL EDGE INFRASTRUCTURE',
    title: 'Deploy once, respond right beside every visitor',
    subtitle:
      'Route traffic automatically across distributed edge regions with zero manual failover.',
    nav: ['Network', 'Latency', 'Docs'],
    ctaPrimary: 'Launch edge cluster',
    ctaSecondary: 'Read architecture',
    highlights: [
      'Automatic regional failover',
      'Zero manual DNS routing',
      'Standard Web API runtime',
    ],
  },
  'glyph-morph-cube': {
    kicker: 'COMPUTE PRIMITIVES',
    title: 'Turn complex pipelines into crisp, inspectable workloads',
    subtitle: 'Helios gives engineering teams a fast scheduling runtime built for real-time tools.',
    nav: ['Platform', 'API', 'Pricing'],
    ctaPrimary: 'Create workspace',
    ctaSecondary: 'Read API docs',
    highlights: ['Isolated task execution', 'Instant trace logs', 'Elastic concurrency'],
  },
  'glass-bubble': {
    kicker: 'OPTICS & MATERIALS',
    title: 'Inspect every grain through sculpted optical glass',
    subtitle:
      'Vetro designs tactile digital inspection surfaces for museums and industrial brands.',
    nav: ['Collection', 'Materials', 'Atelier'],
    ctaPrimary: 'Open specimen index',
    ctaSecondary: 'Commission work',
    highlights: [
      'Live spherical refraction',
      'High-resolution artwork support',
      'Touch and pointer native',
    ],
  },
  'stone-skip': {
    kicker: 'INTERACTIVE PLAYGROUND',
    title: 'Web pages you can pull, aim, and play like real objects',
    subtitle:
      'Atelier Kaze builds playful interactive stories with tactile physics instead of static copy.',
    nav: ['Archive', 'Lab', 'About'],
    ctaPrimary: 'Browse experiments',
    ctaSecondary: 'Send a brief',
    highlights: ['60fps gesture physics', 'Zero idle CPU drain', 'Responsive touch controls'],
  },
  'mono-color-curtain': {
    kicker: 'ISSUE 14 · RED CANYON LIGHT',
    title: 'Between silver-gelatin monochrome and glowing sandstone',
    subtitle:
      'A visual essay comparing high-contrast black-and-white film against late-afternoon canyon light.',
    nav: ['Issues', 'Essays', 'Subscribe'],
    ctaPrimary: 'Read full essay',
    ctaSecondary: 'Save issue',
    highlights: ['35mm full-frame archive', 'Sculpted sandstone walls', 'Numbered print edition'],
  },
  'image-accordion': {
    kicker: 'ANNUAL EXHIBITION',
    title: 'Five climates captured on medium-format film',
    subtitle:
      'From misty northern evergreens to glowing sandstone canyons in our autumn monograph.',
    nav: ['Series', 'Artists', 'Print edition'],
    ctaPrimary: 'Order monograph',
    ctaSecondary: 'Exhibition dates',
    highlights: ['Misty northern pines', 'Glacial mountain ridge', 'Sculpted sandstone canyon'],
  },
  'vernier-ruler': {
    kicker: 'KŌGAKU M11 · MECHANICAL SPEC',
    title: 'Milled aluminum focus ring with zero mechanical play',
    subtitle:
      'Scrub the optical vernier scale to test focus throw and fine depth-of-field increments.',
    nav: ['Lenses', 'Engineering', 'Dealers'],
    ctaPrimary: 'Full spec sheet',
    ctaSecondary: 'Book hands-on',
    highlights: ['CNC billet aluminum barrel', 'Laser-etched graduations', 'Inertial damped glide'],
  },
  'vietqr-transfer-pad': {
    kicker: 'CHECKING ACCOUNT',
    title: 'Instant VietQR bank transfer',
    subtitle:
      'Key in an amount, generate an embedded payment QR, and check your live ledger side by side.',
    nav: ['Overview', 'Transfer', 'History'],
    ctaPrimary: 'Create receive QR',
    ctaSecondary: 'Download statement',
    highlights: ['Zero domestic transfer fee', 'Amount-embedded VietQR', 'Instant ledger updates'],
  },
  'balance-vault-card': {
    kicker: 'PERSONAL BANKING',
    title: 'Accounts & monthly spending ledger',
    subtitle:
      'Switch between checking, savings, and credit accounts while filtering transactions by category.',
    nav: ['Accounts', 'Spending', 'Transfers'],
    ctaPrimary: 'Set monthly budget',
    ctaSecondary: 'Export report',
    highlights: [
      'Fixed-length privacy mask',
      'Interactive category filtering',
      'Quick transfer sidebar',
    ],
  },
  'metallic-card': {
    kicker: 'VESPERA PRIVATE · MEMBERSHIP',
    title: 'Anodized titanium card crafted for private clients',
    subtitle:
      'Inspect the brushed metal finish, flip to review card details, and hold to reveal CVV.',
    nav: ['Privileges', 'Limits', 'Apply'],
    ctaPrimary: 'Request invitation',
    ctaSecondary: 'Compare tiers',
    highlights: ['Global lounge access', 'On-demand CVV reveal', 'Dedicated concierge'],
  },
  'market-candle-chart': {
    kicker: 'APEX EXCHANGE · SPOT DESK',
    title: 'NVDA / USD live trading chart',
    subtitle:
      'Track Japanese candlesticks with moving averages directly alongside realtime market depth.',
    nav: ['Markets', 'Spot', 'Portfolio'],
    ctaPrimary: 'Place order',
    ctaSecondary: 'Set price alert',
    highlights: ['Retina OHLCV + MA7', '1D / 1W / 1M / 1Y views', 'Synchronized depth book'],
  },
  'live-order-book': {
    kicker: 'APEX EXCHANGE · MARKET DEPTH',
    title: 'Realtime order book & liquidity spread',
    subtitle:
      'Monitor Bid/Ask depth levels, adjust tick grouping, and scan price action next door.',
    nav: ['Order book', 'Open orders', 'Trade history'],
    ctaPrimary: 'Configure ticks',
    ctaSecondary: 'Fee schedule',
    highlights: [
      'Live order execution feed',
      '1x / 5x / 10x price steps',
      'Live buy/sell depth ratio',
    ],
  },
  'stacked-bars': {
    kicker: 'PULSE FINANCE · QUARTERLY REVIEW',
    title: 'Revenue mix across business channels',
    subtitle: 'Compare absolute monthly totals and percentage share across product lines.',
    nav: ['Overview', 'Revenue', 'Export'],
    ctaPrimary: 'Download CSV',
    ctaSecondary: 'Share view',
    highlights: [
      'Toggle individual series',
      'Value vs percentage modes',
      'Keyboard-accessible columns',
    ],
  },
}

export const showcaseScenesA = { vi, en }
