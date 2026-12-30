/** Bilingual realistic in-app chrome labels for multi-panel showcase workspaces. */

const vi = {
  onda: {
    playlistsHeading: 'Danh sách phát',
    playlists: ['Late Night Analog', 'Tokyo Ambient 04', 'Vinyl Dubs', 'Đêm mưa phòng thu'],
    liveTag: 'PHÁT TRỰC TIẾP · STUDIO B',
    hostLine: 'Dẫn chương trình: Sora Takahashi · Tokyo',
    queueHeading: 'Tiếp theo trong phiên',
    formatMeta: '48 kHz · FLAC · Stereo',
    queue: [
      { idx: '01', title: 'Midnight Analog Tape', artist: 'Sora Takahashi', dur: '01:52' },
      { idx: '02', title: 'Rain on Shinjuku Glass', artist: 'Kuro Tape', dur: '02:14' },
      { idx: '03', title: 'Velvet Rhodes Loop', artist: 'Nadia V.', dur: '01:48' },
      { idx: '04', title: 'Sub-Zero Drift', artist: 'Kenji Sato', dur: '02:06' },
    ],
  },
  klang: {
    project: 'ALBUM_MASTER_V4.klg',
    transport: '118 BPM · 4/4 · 48 kHz / 24-bit',
    chainHeading: 'Chuỗi xử lý Master',
    targetLabel: 'Đích đầu ra: -14 LUFS',
    chain: [
      { slot: '01', name: 'Lọc trầm 30Hz', status: 'Bật', active: false },
      { slot: '02', name: 'EQ 5 dải tần', status: 'Đang chọn', active: true },
      { slot: '03', name: 'Nén Analog Bus', status: '-1.5 dB', active: false },
      { slot: '04', name: 'Giới hạn đỉnh', status: '-1.0 dBTP', active: false },
    ],
  },
  formaAudio: {
    sidebar: ['Màn hình', 'Âm thanh', 'Bluetooth', 'Mạng', 'Pin', 'Quyền riêng tư'],
    devicesHeading: 'Thiết bị đầu ra',
    devices: [
      { name: 'Loa kiểm âm · USB-C DAC', meta: 'Đang chọn · 48 kHz', active: true },
      { name: 'Loa tích hợp máy tính', meta: 'Nội bộ', active: false },
      { name: 'Tai nghe kiểm âm 3.5mm', meta: 'Cổng trước', active: false },
    ],
    volumeHeading: 'Âm lượng đầu ra chính',
    specs: [
      { label: 'Tần số lấy mẫu', value: '48.0 kHz' },
      { label: 'Cân bằng trái phải', value: 'Chính giữa' },
      { label: 'Âm báo hệ thống', value: 'Theo đầu ra' },
    ],
  },
  hana: {
    specHeading: 'Thông tin bản in đĩa than',
    specs: [
      { label: 'Mã ấn phẩm', value: 'HN-042' },
      { label: 'Trọng lượng đĩa', value: '180g Audiophile' },
      { label: 'Tốc độ quay', value: '33⅓ / 45 RPM' },
      { label: 'Thu âm tại', value: 'Shimokitazawa, Tokyo' },
    ],
    sideHeading: 'Mục lục mặt A / B',
    tracks: ['A1 · Kyoto Dawn (04:18)', 'A2 · Cedar Smoke (03:54)', 'B1 · Neon Harbor (05:12)'],
  },
  modulo: {
    bankHeading: 'Ngân hàng âm sắc',
    patches: [
      { id: 'P01', name: 'Warm Analog Pad', active: true },
      { id: 'P02', name: 'Sub Bass Saw', active: false },
      { id: 'P03', name: 'Tape Brass Lead', active: false },
    ],
    routing: 'OSC 1+2 · Bộ lọc 24dB Ladder · Stereo Out',
  },
  soraReader: {
    series: 'Bóng Ma Phố Cổ',
    volume: 'Tập 04 · Chương 08',
    chaptersHeading: 'Danh sách chương',
    chapters: [
      { num: 'Chương 09', title: 'Sắp phát hành thứ Sáu', active: false },
      { num: 'Chương 08', title: 'Con hẻm sương mù', active: true },
      { num: 'Chương 07', title: 'Đèn lồng giấy đỏ', active: false },
      { num: 'Chương 06', title: 'Tiếng chuông nửa đêm', active: false },
      { num: 'Chương 05', title: 'Bậc đá xanh', active: false },
    ],
  },
  soraShelf: {
    sidebar: ['Trang chủ', 'Tủ sách', 'Đánh dấu', 'Lịch sử đọc'],
    genresHeading: 'Thể loại theo dõi',
    genres: ['Khoa học viễn tưởng', 'Đời thường', 'Trinh thám'],
    filters: ['Tất cả tập', 'Đang đọc', 'Hoàn thành'],
  },
  solari: {
    gateMeta: 'CỔNG B14 · GIỜ ĐỊA PHƯƠNG 20:54',
    cols: ['CHUYẾN BAY', 'ĐIỂM ĐẾN', 'GIỜ BAY', 'CỔNG', 'TRẠNG THÁI'],
    flights: [
      { code: 'SA 042', dest: 'TOKYO NRT', time: '21:15', gate: 'B14', status: 'ĐANG LÊN MÁY BAY' },
      { code: 'SA 118', dest: 'SEOUL ICN', time: '21:40', gate: 'B09', status: 'ĐÚNG GIỜ' },
      { code: 'SA 205', dest: 'SINGAPORE SIN', time: '22:05', gate: 'A12', status: 'ĐÚNG GIỜ' },
      { code: 'SA 310', dest: 'ZURICH ZRH', time: '22:50', gate: 'C04', status: 'MỞ QUẦY' },
    ],
  },
  auth: {
    sessionHeading: 'Chi tiết phiên đăng nhập',
    rows: [
      { label: 'Tài khoản', value: 'minh.nguyen@keystone.id' },
      { label: 'Thiết bị', value: 'Chrome · macOS' },
      { label: 'Vị trí', value: 'TP. Hồ Chí Minh' },
      { label: 'Phương thức', value: 'Ứng dụng xác thực' },
    ],
  },
  cloud: {
    generalHeading: 'Thông tin dự án',
    rows: [
      { label: 'Tên dự án', value: 'prod-ap-southeast' },
      { label: 'Vùng máy chủ', value: 'Singapore (sin1)' },
    ],
  },
  order: {
    summaryHeading: 'Tóm tắt đơn hàng',
    items: [
      { name: 'Ấm trà gốm Bizen thủ công', price: '1.850.000 đ' },
      { name: 'Khay gỗ tuyết tùng Nhật', price: '620.000 đ' },
    ],
    totalLabel: 'Tổng thanh toán',
    totalValue: '2.470.000 đ',
    statusNote: 'Đang đóng gói tại xưởng Kyoto',
  },
  docs: {
    cliSidebar: ['Bắt đầu nhanh', 'Cài đặt CLI', 'Xác thực khóa', 'Tham chiếu lệnh'],
    cliStep1: 'Bước 1 · Cài CLI và kiểm tra khóa API',
    cliStep2: 'Bước 2 · Khởi tạo dự án mẫu',
    cliNextCmd: 'forge init my-app --template minimal',
    uiSidebar: ['Tổng quan', 'Nút bấm', 'Ô nhập liệu', 'Phản hồi', 'Token màu'],
    osSidebar: ['Chung', 'Thiết bị', 'Màn hình', 'Quyền riêng tư'],
    archiveMeta: 'Khách hàng: Kōan Architecture · Lưu trữ Quý 4',
  },
  kova: {
    contactsHeading: 'Người nhận đã lưu',
    contacts: [
      { name: 'Trần Minh Anh', bank: 'Techcombank ·••• 9910', active: true },
      { name: 'Phạm Gia Huy', bank: 'Vietcombank ·••• 3304', active: false },
      { name: 'Lê Thảo Vy', bank: 'TPBank ·••• 7128', active: false },
    ],
    sourceLabel: 'Tài khoản nguồn',
    sourceValue: 'Tài khoản thanh toán ·••• 8842',
    limitLabel: 'Hạn mức ngày',
    limitValue: '200.000.000 VND',
    billsHeading: 'Hóa đơn định kỳ & Thẻ liên kết',
    bills: [
      { name: 'Điện lực EVN TP.HCM', meta: 'Tự động · Ngày 05 hàng tháng' },
      { name: 'Internet cáp quang', meta: 'Đã thanh toán · 280.000 VND' },
      { name: 'Thẻ ảo Kova Visa ·••• 4019', meta: 'Đang hoạt động' },
    ],
  },
  apex: {
    watchlistHeading: 'Danh sách theo dõi',
    watchlist: [
      { sym: 'BTC / USD', price: '94,280.50', delta: '+2.4%', up: true },
      { sym: 'ETH / USD', price: '3,412.20', delta: '+1.8%', up: true },
      { sym: 'SOL / USD', price: '214.65', delta: '-0.6%', up: false },
      { sym: 'NVDA', price: '138.40', delta: '+3.1%', up: true },
    ],
    sessionHeading: 'Thông số phiên',
    sessionRows: [
      { label: 'Cao nhất 24h', value: '$202.89' },
      { label: 'Thấp nhất 24h', value: '$178.52' },
      { label: 'Phí giao dịch', value: '0.02% / 0.05%' },
    ],
    tradesHeading: 'Lịch sử khớp lệnh gần đây',
    tradeCols: ['GIÁ', 'KHỐI LƯỢNG', 'GIỜ'],
    trades: [
      { price: '94,281.0', size: '0.420', time: '21:02:14', buy: true },
      { price: '94,279.5', size: '1.150', time: '21:02:11', buy: false },
      { price: '94,282.0', size: '0.285', time: '21:02:08', buy: true },
      { price: '94,280.0', size: '0.640', time: '21:02:03', buy: true },
      { price: '94,278.0', size: '0.910', time: '21:01:58', buy: false },
    ],
  },
}

const en: typeof vi = {
  onda: {
    playlistsHeading: 'Playlists',
    playlists: ['Late Night Analog', 'Tokyo Ambient 04', 'Vinyl Dubs', 'Rainy Studio'],
    liveTag: 'LIVE BROADCAST · STUDIO B',
    hostLine: 'Hosted by Sora Takahashi · Tokyo',
    queueHeading: 'Up next in session',
    formatMeta: '48 kHz · FLAC · Stereo',
    queue: [
      { idx: '01', title: 'Midnight Analog Tape', artist: 'Sora Takahashi', dur: '01:52' },
      { idx: '02', title: 'Rain on Shinjuku Glass', artist: 'Kuro Tape', dur: '02:14' },
      { idx: '03', title: 'Velvet Rhodes Loop', artist: 'Nadia V.', dur: '01:48' },
      { idx: '04', title: 'Sub-Zero Drift', artist: 'Kenji Sato', dur: '02:06' },
    ],
  },
  klang: {
    project: 'ALBUM_MASTER_V4.klg',
    transport: '118 BPM · 4/4 · 48 kHz / 24-bit',
    chainHeading: 'Master Signal Chain',
    targetLabel: 'Output Target: -14 LUFS',
    chain: [
      { slot: '01', name: 'High-Pass 30Hz', status: 'Active', active: false },
      { slot: '02', name: '5-Band Parametric EQ', status: 'Selected', active: true },
      { slot: '03', name: 'Analog Glue Comp', status: '-1.5 dB', active: false },
      { slot: '04', name: 'True Peak Limiter', status: '-1.0 dBTP', active: false },
    ],
  },
  formaAudio: {
    sidebar: ['Displays', 'Sound', 'Bluetooth', 'Network', 'Battery', 'Privacy'],
    devicesHeading: 'Output Device',
    devices: [
      { name: 'Studio Monitors · USB-C DAC', meta: 'Selected · 48 kHz', active: true },
      { name: 'Built-in Speakers', meta: 'Internal', active: false },
      { name: 'Studio Headphones · 3.5mm', meta: 'Front Jack', active: false },
    ],
    volumeHeading: 'Master Output Volume',
    specs: [
      { label: 'Sample Rate', value: '48.0 kHz' },
      { label: 'Stereo Balance', value: 'Center' },
      { label: 'Alert Volume', value: 'Follow Output' },
    ],
  },
  hana: {
    specHeading: 'Pressing & Liner Notes',
    specs: [
      { label: 'Catalog No.', value: 'HN-042' },
      { label: 'Vinyl Weight', value: '180g Audiophile' },
      { label: 'Playback Speed', value: '33⅓ / 45 RPM' },
      { label: 'Recorded', value: 'Shimokitazawa, Tokyo' },
    ],
    sideHeading: 'Tracklist Side A / B',
    tracks: ['A1 · Kyoto Dawn (04:18)', 'A2 · Cedar Smoke (03:54)', 'B1 · Neon Harbor (05:12)'],
  },
  modulo: {
    bankHeading: 'Patch Bank',
    patches: [
      { id: 'P01', name: 'Warm Analog Pad', active: true },
      { id: 'P02', name: 'Sub Bass Saw', active: false },
      { id: 'P03', name: 'Tape Brass Lead', active: false },
    ],
    routing: 'OSC 1+2 · 24dB Ladder Filter · Stereo Out',
  },
  soraReader: {
    series: 'Phantom of Old Quarter',
    volume: 'Vol. 04 · Chapter 08',
    chaptersHeading: 'Chapters',
    chapters: [
      { num: 'Ch. 09', title: 'Releases Friday', active: false },
      { num: 'Ch. 08', title: 'Misty Alley', active: true },
      { num: 'Ch. 07', title: 'Red Paper Lanterns', active: false },
      { num: 'Ch. 06', title: 'Midnight Bell', active: false },
      { num: 'Ch. 05', title: 'Blue Stone Steps', active: false },
    ],
  },
  soraShelf: {
    sidebar: ['Home', 'My Library', 'Bookmarks', 'History'],
    genresHeading: 'Followed Genres',
    genres: ['Sci-Fi', 'Slice of Life', 'Mystery'],
    filters: ['All Volumes', 'Reading', 'Completed'],
  },
  solari: {
    gateMeta: 'GATE B14 · LOCAL TIME 20:54',
    cols: ['FLIGHT', 'DESTINATION', 'TIME', 'GATE', 'STATUS'],
    flights: [
      { code: 'SA 042', dest: 'TOKYO NRT', time: '21:15', gate: 'B14', status: 'BOARDING' },
      { code: 'SA 118', dest: 'SEOUL ICN', time: '21:40', gate: 'B09', status: 'ON TIME' },
      { code: 'SA 205', dest: 'SINGAPORE SIN', time: '22:05', gate: 'A12', status: 'ON TIME' },
      { code: 'SA 310', dest: 'ZURICH ZRH', time: '22:50', gate: 'C04', status: 'CHECK-IN' },
    ],
  },
  auth: {
    sessionHeading: 'Sign-in session details',
    rows: [
      { label: 'Account', value: 'minh.nguyen@keystone.id' },
      { label: 'Device', value: 'Chrome · macOS' },
      { label: 'Location', value: 'Ho Chi Minh City' },
      { label: 'Method', value: 'Authenticator app' },
    ],
  },
  cloud: {
    generalHeading: 'Project Metadata',
    rows: [
      { label: 'Project Name', value: 'prod-ap-southeast' },
      { label: 'Region', value: 'Singapore (sin1)' },
    ],
  },
  order: {
    summaryHeading: 'Order Summary',
    items: [
      { name: 'Hand-thrown Bizen Teapot', price: '$74.00' },
      { name: 'Japanese Cedar Tea Tray', price: '$26.00' },
    ],
    totalLabel: 'Total paid',
    totalValue: '$100.00',
    statusNote: 'Hand-packing at our Kyoto studio',
  },
  docs: {
    cliSidebar: ['Quickstart', 'Install CLI', 'API Tokens', 'Command Reference'],
    cliStep1: 'Step 1 · Install CLI and verify API token',
    cliStep2: 'Step 2 · Initialize a starter workspace',
    cliNextCmd: 'forge init my-app --template minimal',
    uiSidebar: ['Overview', 'Buttons', 'Inputs', 'Feedback', 'Color Tokens'],
    osSidebar: ['General', 'Hardware', 'Display', 'Privacy'],
    archiveMeta: 'Client: Kōan Architecture · Q4 Dossier Archive',
  },
  kova: {
    contactsHeading: 'Saved Recipients',
    contacts: [
      { name: 'Tran Minh Anh', bank: 'Techcombank ·••• 9910', active: true },
      { name: 'Pham Gia Huy', bank: 'Vietcombank ·••• 3304', active: false },
      { name: 'Le Thao Vy', bank: 'TPBank ·••• 7128', active: false },
    ],
    sourceLabel: 'Source account',
    sourceValue: 'Kova Checking ·••• 8842',
    limitLabel: 'Daily transfer limit',
    limitValue: '200,000,000 VND',
    billsHeading: 'Scheduled Bills & Linked Cards',
    bills: [
      { name: 'EVN Power Utility', meta: 'Auto-pay · 5th of every month' },
      { name: 'Fiber Broadband', meta: 'Paid · 280,000 VND' },
      { name: 'Kova Virtual Visa ·••• 4019', meta: 'Active' },
    ],
  },
  apex: {
    watchlistHeading: 'Market Watchlist',
    watchlist: [
      { sym: 'BTC / USD', price: '94,280.50', delta: '+2.4%', up: true },
      { sym: 'ETH / USD', price: '3,412.20', delta: '+1.8%', up: true },
      { sym: 'SOL / USD', price: '214.65', delta: '-0.6%', up: false },
      { sym: 'NVDA', price: '138.40', delta: '+3.1%', up: true },
    ],
    sessionHeading: 'Session Summary',
    sessionRows: [
      { label: '24h High', value: '$202.89' },
      { label: '24h Low', value: '$178.52' },
      { label: 'Fee Tier', value: 'Maker 0.02% · Taker 0.05%' },
    ],
    tradesHeading: 'Recent Executions',
    tradeCols: ['PRICE', 'SIZE', 'TIME'],
    trades: [
      { price: '94,281.0', size: '0.420', time: '21:02:14', buy: true },
      { price: '94,279.5', size: '1.150', time: '21:02:11', buy: false },
      { price: '94,282.0', size: '0.285', time: '21:02:08', buy: true },
      { price: '94,280.0', size: '0.640', time: '21:02:03', buy: true },
      { price: '94,278.0', size: '0.910', time: '21:01:58', buy: false },
    ],
  },
}

export const showcaseChrome = { vi, en }
export type ShowcaseChromeMessages = typeof vi
