/** Wave 3 mock catalog entries for Digital Banking and Manga Reader suites. */
import type { CatalogItem } from '../features/catalog/catalog-source'

export const WAVE3_COMPONENTS: CatalogItem[] = [
  {
    id: 'a1c94f10-3d21-4e8b-9f12-71a4c8d9e201',
    slug: 'vietqr-transfer-pad',
    name: 'QR Transfer Keypad',
    summary:
      'Bàn phím chuyển khoản số thực chiến kết hợp tạo mã VietQR tự động nhúng số tiền và biên lai xác nhận.',
    description:
      'Bàn phím chuyển khoản số thực chiến cho ứng dụng ngân hàng số: nhập số tiền có phím 000 và mệnh giá nhanh, tự hiển thị đơn vị tiền, chuyển tab tạo mã VietQR nhúng đúng số tiền vừa nhập kèm biên lai xác nhận.',
    category: 'react-component',
    tags: ['banking', 'vietqr', 'transfer', 'fintech'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: 'b2d85e21-4e32-4f9c-8a23-82b5d9e0f302',
    slug: 'balance-vault-card',
    name: 'Spending Ledger Card',
    summary:
      'Thẻ số dư ngân hàng số đa tài khoản với hiệu ứng giải mã ẩn/hiện số dư và thanh phân bổ chi tiêu lọc giao dịch.',
    description:
      'Thẻ số dư ngân hàng số hỗ trợ chuyển đổi nhiều tài khoản (Thanh toán, Tiết kiệm, Tín dụng), ẩn/hiện số dư bằng hiệu ứng giải mã số mượt và thanh tỷ trọng chi tiêu tương tác lọc danh sách giao dịch.',
    category: 'react-component',
    tags: ['banking', 'balance', 'spending', 'fintech'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: 'c3e96f32-5f43-4a0d-9b34-93c6e0f1a403',
    slug: 'manga-spread-reader',
    name: 'Comic Page Flip',
    summary:
      'Trình đọc truyện tranh mở 2 trang đôi có hiệu ứng lật tờ giấy 3D qua gáy sách và đổi ánh sáng Tối/Giấy ngà/Sáng.',
    description:
      'Trình đọc truyện tranh mở 2 trang đôi có gáy sách và hiệu ứng lật tờ giấy 3D mượt mà, hỗ trợ đổi ánh sáng Tối/Giấy ngà/Sáng, phím mũi tên trái phải và truyền mảng ảnh trang truyện thực tế.',
    category: 'animation',
    tags: ['manga', 'comic', 'reader', '3d'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: 'd4f07a43-6a54-4b1e-8c45-04d7f1a2b504',
    slug: 'manga-volume-shelf',
    name: '3D Comic Bookshelf',
    summary:
      'Kệ trưng bày bìa tập truyện tranh 3D có gáy sách, ánh sáng nghiêng theo chuột, đánh dấu tủ truyện và đọc tiếp.',
    description:
      'Kệ bìa tập truyện tranh 3D với nếp gáy sách, hiệu ứng nghiêng và ánh sáng lướt theo con trỏ chuột, hiển thị chương mới nhất, thanh tiến độ đọc dở, nút lưu tủ truyện và thanh đọc tiếp nhanh.',
    category: 'animation',
    tags: ['manga', 'comic', 'shelf', '3d'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: 'e5a18b54-7b65-4c2f-9d56-15e8a2b3c605',
    slug: 'tactile-volume-slider',
    name: 'Tactile Volume Slider',
    summary:
      'Thanh tăng giảm âm lượng cảm ứng với 24 cột đo cường độ dB, icon loa biến đổi theo mức âm và âm thử Web Audio.',
    description:
      'Thanh tăng giảm âm lượng cảm ứng vật lý với 24 cột đo cường độ sáng theo mức dB, icon loa biến đổi theo mức âm thanh, kéo đàn hồi ở 2 mép biên và âm thử Web Audio trực tiếp.',
    category: 'tool',
    tags: ['audio', 'volume', 'slider', 'tactile'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
  {
    id: 'f6b29c65-8c76-4d3a-8e67-26f9b3c4d706',
    slug: 'studio-eq-mixer',
    name: 'Studio EQ Mixer',
    summary:
      'Bộ chỉnh âm phòng thu 5 dải tần (60Hz–16kHz) với bộ lọc BiquadFilterNode thật, đường cong tần số live và 5 preset.',
    description:
      'Bộ chỉnh âm phòng thu 5 dải tần (60Hz đến 16kHz) với bộ lọc BiquadFilterNode Web Audio thật, 5 cần gạt cơ học -12dB đến +12dB, đồ thị đường cong tần số live và 5 preset chuẩn phòng thu.',
    category: 'tool',
    tags: ['audio', 'equalizer', 'mixer', 'studio'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'pro',
  },
  {
    id: '07c3ad76-9d87-4e4b-9f78-370ac4d5e807',
    slug: 'spectrum-audio-player',
    name: 'Audio Spectrum Player',
    summary:
      'Trình phát nhạc có 24 cột sóng âm lượng nhảy lên xuống thời gian thực theo Web Audio AnalyserNode FFT kèm đỉnh rơi mượt.',
    description:
      'Trình phát nhạc tích hợp 24 cột sóng âm lượng nhấp nháy lên xuống theo thời gian thực từ Web Audio AnalyserNode FFT kèm đỉnh rơi trọng lực mượt mà, chuyển bài nhanh và đổi bảng màu cột sóng.',
    category: 'react-component',
    tags: ['audio', 'music', 'visualizer', 'spectrum'],
    latestVersion: '1.0.0',
    author: 'van',
    isPublished: true,
    accessTier: 'free',
  },
]
