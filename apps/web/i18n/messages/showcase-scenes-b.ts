/** Authentic editorial & product copy for Showcase scenes (part 2: Split Flows, Dev, Audio, Reader). */
import type { SceneCopyEntry } from './showcase-scenes-a'

const vi: Record<string, SceneCopyEntry> = {
  'kinetic-otp-vault': {
    kicker: 'BẢO MẬT TÀI KHOẢN',
    title: 'Xác minh phiên đăng nhập mới',
    subtitle:
      'Nhập mã 6 chữ số từ ứng dụng xác thực của bạn để tiếp tục truy cập không gian làm việc.',
    nav: ['Đăng nhập', 'Bảo mật', 'Hỗ trợ'],
    ctaPrimary: 'Gửi lại mã',
    ctaSecondary: 'Dùng khóa dự phòng',
    highlights: [
      'Thử 123456 để xem trạng thái mở khóa',
      'Hỗ trợ dán đủ 6 chữ số tức thì',
      'Tự khóa phiên sau nhiều lần sai',
    ],
  },
  'paper-fold': {
    kicker: 'ĐƠN HÀNG #MO-8421',
    title: 'Cảm ơn bạn đã đặt hàng tại Mori Objects',
    subtitle:
      'Đơn hàng gồm bộ ấm gốm Bizen và khay gỗ tuyết tùng đang được đóng gói thủ công tại xưởng.',
    nav: ['Đơn hàng', 'Vận chuyển', 'Chăm sóc'],
    ctaPrimary: 'Theo dõi kiện hàng',
    ctaSecondary: 'Tiếp tục mua sắm',
    highlights: [
      'Đóng gói thủ công trong 24 giờ',
      'Kéo mép giấy để mở toàn bộ biên lai',
      'Đổi trả miễn phí trong 30 ngày',
    ],
  },
  'hold-to-confirm': {
    kicker: 'CÀI ĐẶT KHÔNG GIAN LÀM VIỆC',
    title: 'Thao tác không thể hoàn tác trên môi trường thật',
    subtitle:
      'Mọi lệnh xóa môi trường, phát hành bản dựng hay chuyển khoản đều yêu cầu nhấn giữ xác nhận.',
    nav: ['Tổng quan', 'Triển khai', 'Vùng nguy hiểm'],
    ctaPrimary: 'Xem nhật ký kiểm toán',
    ctaSecondary: 'Quản lý quyền',
    highlights: [
      'Nhấn giữ để tránh thao tác nhầm',
      'Nhả sớm tự động hồi về trạng thái an toàn',
      'Hỗ trợ phím Space trên bàn phím',
    ],
  },
  'spring-file-stack': {
    kicker: 'ARCHIVE STUDIO · HỒ SƠ KHÁCH HÀNG',
    title: 'Toàn bộ tài liệu dự án xếp gọn trong tầm tay',
    subtitle:
      'Rê chuột mở quạt các tập hồ sơ thiết kế, hợp đồng và bản bàn giao theo từng mốc thực hiện.',
    nav: ['Dự án', 'Tài liệu', 'Khách hàng'],
    ctaPrimary: 'Tạo hồ sơ mới',
    ctaSecondary: 'Mời thành viên',
    highlights: [
      'Bung quạt lò xo mượt khi rê chuột',
      'Vuốt ngang lật nhanh từng tập hồ sơ',
      'Phân màu rõ từng loại tài liệu',
    ],
  },
  'command-vault': {
    kicker: 'FORGE CLI · BẮT ĐẦU NHANH',
    title: 'Cài đặt và chạy dự án đầu tiên trong một dòng lệnh',
    subtitle:
      'Chuyển đổi giữa bun, pnpm, npm hoặc yarn và giữ nút soi khóa API an toàn trước khi sao chép.',
    nav: ['Tài liệu', 'CLI', 'Biến môi trường'],
    ctaPrimary: 'Đọc hướng dẫn đầy đủ',
    ctaSecondary: 'Xem mã nguồn mẫu',
    highlights: [
      'Hỗ trợ đủ 4 trình quản lý gói',
      'Ẩn mặc định khóa bí mật khỏi màn hình',
      'Một bấm sao chép sạch vào clipboard',
    ],
  },
  'tactile-controls': {
    kicker: 'FORMA OS · CÀI ĐẶT THIẾT BỊ',
    title: 'Tùy chỉnh phần cứng với phản hồi cơ học rõ ràng',
    subtitle:
      'Quản lý chế độ hiển thị, nguồn điện và khóa bảo mật bằng các công tắc mang cảm giác bấm thật.',
    nav: ['Chung', 'Thiết bị', 'Quyền riêng tư'],
    ctaPrimary: 'Lưu cấu hình',
    ctaSecondary: 'Khôi phục mặc định',
    highlights: [
      'Trạng thái bật tắt đọc rõ tức thì',
      'Hỗ trợ đầy đủ thao tác bàn phím',
      'Âm click cơ học tùy chọn bật tắt',
    ],
  },
  'sculpted-buttons': {
    kicker: 'CINDER UI · HỆ THỐNG HÀNH ĐỘNG',
    title: 'Sáu kiểu nút bấm chế tác cho những điểm chạm quan trọng',
    subtitle:
      'Từ phím cơ CNC có độ lún thật đến nút hút từ tính và nút đổi trạng thái tải không nhảy layout.',
    nav: ['Tổng quan', 'Nút bấm', 'Tích hợp'],
    ctaPrimary: 'Mở hướng dẫn tích hợp',
    ctaSecondary: 'Xem bảng token',
    highlights: [
      'Đủ cả nền tối lẫn nền sáng',
      'Không thêm thư viện nặng',
      'Giữ vững chuẩn tương phản WCAG',
    ],
  },
  'spectrum-audio-player': {
    kicker: 'ONDA FM · PHIÊN THU TRỰC TIẾP 09',
    title: 'Âm thanh analog phát sóng từ phòng nghe đêm',
    subtitle:
      'Bấm phát để nghe bản thu và theo dõi 24 cột sóng âm lượng nhảy theo tần số thời gian thực.',
    nav: ['Đang phát', 'Danh sách', 'Lưu trữ'],
    ctaPrimary: 'Lưu phiên nghe',
    ctaSecondary: 'Chia sẻ liên kết',
    highlights: [
      '24 cột phân tích tần số FFT thật',
      'Chuyển đổi 3 bảng màu cột sóng',
      'Tự dừng CPU về 0% khi tạm dừng',
    ],
  },
  'studio-eq-mixer': {
    kicker: 'KLANG MASTERING · RACK A',
    title: 'Cân chỉnh 5 dải tần từ 60Hz đến 16kHz trực tiếp',
    subtitle:
      'Chạy đoạn nhạc kiểm âm và kéo từng cần gạt để nghe bộ lọc BiquadFilterNode tác động theo thời gian thực.',
    nav: ['Bàn EQ', 'Preset', 'Đầu ra'],
    ctaPrimary: 'Lưu preset mới',
    ctaSecondary: 'Đặt lại phẳng',
    highlights: [
      '5 bộ lọc tần số Web Audio thật',
      'Biểu đồ đường cong đáp ứng live',
      '5 preset chuẩn phòng thu',
    ],
  },
  'tactile-volume-slider': {
    kicker: 'FORMA AUDIO · BỘ ĐIỀU KHIỂN ĐẦU RA',
    title: 'Chỉnh âm lượng chính xác theo từng vạch dB',
    subtitle: 'Kéo trực tiếp trên 24 vạch đo cường độ và bật âm thử để kiểm tra độ lớn đầu ra.',
    nav: ['Đầu ra', 'Thiết bị', 'Cân bằng'],
    ctaPrimary: 'Kiểm tra loa trái phải',
    ctaSecondary: 'Cài đặt nâng cao',
    highlights: [
      '24 vạch LED phân cấp cường độ',
      'Icon loa biến đổi theo mức âm',
      'Đàn hồi nhẹ ở hai mép biên',
    ],
  },
  'vinyl-sleeve': {
    kicker: 'HANA RECORDS · PHÒNG NGHE ĐĨA THAN',
    title: 'Chọn bìa giấy, đặt đĩa lên mâm quay nhôm phay',
    subtitle: 'Không gian nghe thử đĩa than lấy cảm hứng từ thiết kế công nghiệp Đức thập niên 60.',
    nav: ['Kệ đĩa', 'Mâm quay', 'Ấn bản mới'],
    ctaPrimary: 'Đặt mua đĩa than',
    ctaSecondary: 'Xem danh mục đĩa',
    highlights: [
      'Đổi tốc độ 33 và 45 vòng/phút',
      'Cần kim cơ học hạ đĩa mượt',
      '4 dòng nhạc nghe thử trực tiếp',
    ],
  },
  'rotary-knob': {
    kicker: 'MÓDULO SYNTH · BẢNG ĐIỀU KHIỂN ANALOG',
    title: 'Núm xoay nhôm phay 24 nấc chia cho nhạc cụ số',
    subtitle:
      'Chuyển qua lại giữa Gain, Filter và Tempo trong khi giữ nguyên vị trí độc lập của từng kênh.',
    nav: ['Bộ lọc', 'Dao động', 'Nhịp độ'],
    ctaPrimary: 'Lưu bản phối',
    ctaSecondary: 'Đặt lại 3 kênh',
    highlights: [
      '24 nấc chia trên cung 270 độ',
      'Hỗ trợ kéo vòng, cuộn chuột và phím',
      'Màn hình LED hiển thị thông số',
    ],
  },
  'manga-spread-reader': {
    kicker: 'SORA PRESS · STAR HUNTER · CHƯƠNG 42',
    title: 'Trải nghiệm mở hai trang đôi như cầm cuốn truyện thật',
    subtitle:
      'Kéo trực tiếp góc giấy để lật tờ 3D hai mặt và chọn ánh sáng đọc dịu mắt cho ban đêm.',
    nav: ['Chương 42', 'Mục lục', 'Đánh dấu'],
    ctaPrimary: 'Chương tiếp theo',
    ctaSecondary: 'Mở tủ truyện',
    highlights: [
      'Kéo lật tờ giấy 3D hai mặt',
      '3 chế độ Tối / Giấy ngà / Sáng',
      'Điều hướng nhanh bằng phím mũi tên',
    ],
  },
  'manga-volume-shelf': {
    kicker: 'SORA PRESS · THƯ VIỆN ẤN BẢN',
    title: 'Tủ truyện kỹ thuật số với bìa nổi 3D có gáy sách',
    subtitle:
      'Rê chuột xem ánh sáng nghiêng trên từng bìa tập, đánh dấu tủ truyện và đọc tiếp ngay vị trí cũ.',
    nav: ['Tủ sách', 'Đang đọc', 'Mới phát hành'],
    ctaPrimary: 'Đọc tiếp chương mới',
    ctaSecondary: 'Quản lý danh sách',
    highlights: [
      'Bìa 3D có nếp gáy và bắt sáng',
      'Thanh tiến độ đọc từng tập',
      'Lưu đánh dấu tức thì',
    ],
  },
  'split-flap': {
    kicker: 'SOLARI AIR · NHÀ GA QUỐC TẾ T2',
    title: 'Bảng thông tin chuyến bay cơ học thời gian thực',
    subtitle:
      'Chọn trạng thái hiển thị hoặc gõ thông báo mới để các lá thép xẻ đôi lật 3D theo dây chuyền.',
    nav: ['Khởi hành', 'Cổng bay', 'Thông báo'],
    ctaPrimary: 'Cập nhật bảng',
    ctaSecondary: 'Xem lịch bay',
    highlights: [
      'Lật lá thép 3D có độ trễ dây chuyền',
      'Gõ nội dung tùy ý trực tiếp',
      'Chuẩn hóa tiếng Việt không dấu tự động',
    ],
  },
}

const en: Record<string, SceneCopyEntry> = {
  'kinetic-otp-vault': {
    kicker: 'ACCOUNT SECURITY',
    title: 'Verify your new sign-in session',
    subtitle: 'Enter the 6-digit code from your authenticator app to continue into your workspace.',
    nav: ['Sign in', 'Security', 'Help'],
    ctaPrimary: 'Resend code',
    ctaSecondary: 'Use recovery key',
    highlights: [
      'Try 123456 for the unlock wave',
      'Paste all 6 digits at once',
      'Spring recoil feedback on mismatch',
    ],
  },
  'paper-fold': {
    kicker: 'ORDER #MO-8421',
    title: 'Thank you for your order at Mori Objects',
    subtitle: 'Your Bizen stoneware teapot and cedar tray are being hand-packed at our studio.',
    nav: ['Orders', 'Shipping', 'Care'],
    ctaPrimary: 'Track parcel',
    ctaSecondary: 'Continue browsing',
    highlights: [
      'Hand-packed within 24 hours',
      'Drag the receipt edge to unfold',
      '30-day complimentary returns',
    ],
  },
  'hold-to-confirm': {
    kicker: 'WORKSPACE SETTINGS',
    title: 'Irreversible actions on production environments',
    subtitle:
      'Destructive deletes, live releases, and transfers require an intentional press-and-hold lock.',
    nav: ['General', 'Deployments', 'Danger zone'],
    ctaPrimary: 'View audit log',
    ctaSecondary: 'Manage roles',
    highlights: [
      'Prevents accidental single clicks',
      'Early release recoils cleanly to zero',
      'Keyboard Spacebar accessible',
    ],
  },
  'spring-file-stack': {
    kicker: 'ARCHIVE STUDIO · CLIENT WORKSPACE',
    title: 'Every project dossier fanned right at your fingertips',
    subtitle:
      'Hover to fan design specs, contracts, and release folders, or swipe across to cycle.',
    nav: ['Projects', 'Files', 'Clients'],
    ctaPrimary: 'New dossier',
    ctaSecondary: 'Invite team',
    highlights: [
      'Spring-damped hover fan',
      'Horizontal swipe cycling',
      'Color-coded archival tabs',
    ],
  },
  'command-vault': {
    kicker: 'FORGE CLI · QUICKSTART',
    title: 'Install and ship your first build in one command',
    subtitle: 'Switch between bun, pnpm, npm, or yarn and hold to safely verify your API token.',
    nav: ['Docs', 'CLI', 'Environment'],
    ctaPrimary: 'Read full guide',
    ctaSecondary: 'Starter templates',
    highlights: [
      'Supports 4 package managers',
      'Secrets stay masked by default',
      'One-click clean clipboard copy',
    ],
  },
  'tactile-controls': {
    kicker: 'FORMA OS · DEVICE PREFERENCES',
    title: 'Hardware preferences with honest mechanical feedback',
    subtitle: 'Manage display, power, and security switches designed with clear physical state.',
    nav: ['General', 'Hardware', 'Privacy'],
    ctaPrimary: 'Save profile',
    ctaSecondary: 'Reset defaults',
    highlights: [
      'Instant scannable ON/OFF states',
      'Full keyboard accessibility',
      'Optional tactile click sound',
    ],
  },
  'sculpted-buttons': {
    kicker: 'CINDER UI · ACTION SYSTEM',
    title: 'Six crafted button primitives for decisive moments',
    subtitle: 'From CNC keycap travel to magnetic pull and layout-stable async loading states.',
    nav: ['Overview', 'Buttons', 'Tokens'],
    ctaPrimary: 'Integration guide',
    ctaSecondary: 'Inspect tokens',
    highlights: [
      'Tuned for dark and light modes',
      'Zero heavy runtime dependencies',
      'WCAG contrast compliant',
    ],
  },
  'spectrum-audio-player': {
    kicker: 'ONDA FM · LIVE SESSION 09',
    title: 'Late-night analog sets streaming from the listening room',
    subtitle: 'Press Play to listen and watch 24 real-time FFT spectrum columns react to the mix.',
    nav: ['Now playing', 'Queue', 'Archive'],
    ctaPrimary: 'Save session',
    ctaSecondary: 'Share link',
    highlights: [
      '24 live Web Audio FFT bars',
      '3 switchable meter palettes',
      '0% idle CPU when paused',
    ],
  },
  'studio-eq-mixer': {
    kicker: 'KLANG MASTERING · RACK A',
    title: 'Sculpt 5 live frequency bands from 60Hz to 16kHz',
    subtitle: 'Run the test groove and drag each fader to hear real BiquadFilterNode shaping live.',
    nav: ['EQ Rack', 'Presets', 'Output'],
    ctaPrimary: 'Save preset',
    ctaSecondary: 'Flatten curve',
    highlights: [
      '5 real Web Audio Biquad filters',
      'Live response curve & spectrum',
      '5 mastering studio presets',
    ],
  },
  'tactile-volume-slider': {
    kicker: 'FORMA AUDIO · MASTER OUTPUT',
    title: 'Dial output loudness across 24 calibrated dB steps',
    subtitle:
      'Scrub directly across the LED meter and enable monitor tone to hear level changes live.',
    nav: ['Output', 'Devices', 'Balance'],
    ctaPrimary: 'Test stereo channels',
    ctaSecondary: 'Audio settings',
    highlights: [
      '24 graduated dB meter bars',
      'Dynamic speaker wave icon',
      'Elastic edge stretch feel',
    ],
  },
  'vinyl-sleeve': {
    kicker: 'HANA RECORDS · LISTENING ROOM',
    title: 'Pull a paper sleeve and drop it onto brushed aluminum',
    subtitle: 'An online record listening bar inspired by 1960s German industrial audio design.',
    nav: ['Shelves', 'Turntable', 'Pressings'],
    ctaPrimary: 'Order 180g vinyl',
    ctaSecondary: 'Browse catalog',
    highlights: [
      'Switchable 33 and 45 RPM',
      'Pivoting mechanical tonearm',
      '4 playable studio genres',
    ],
  },
  'rotary-knob': {
    kicker: 'MÓDULO SYNTH · ANALOG CONTROL',
    title: '24-detent brushed aluminum dial for web instruments',
    subtitle: 'Switch between Gain, Filter, and Tempo while preserving independent channel values.',
    nav: ['Filter', 'Oscillator', 'Tempo'],
    ctaPrimary: 'Save patch',
    ctaSecondary: 'Reset channels',
    highlights: [
      '24 tactile detents across 270°',
      'Drag, scroll, and arrow keys',
      'Live LED parameter readout',
    ],
  },
  'manga-spread-reader': {
    kicker: 'SORA PRESS · STAR HUNTER · CHAPTER 42',
    title: 'Two-page spread reading with real paper-turn depth',
    subtitle:
      'Drag a page corner to turn a two-sided 3D leaf and adjust lighting for night reading.',
    nav: ['Chapter 42', 'Contents', 'Bookmarks'],
    ctaPrimary: 'Next chapter',
    ctaSecondary: 'Back to shelf',
    highlights: [
      'Interactive 2-sided 3D page turn',
      'Dark, Sepia, and Crisp lighting',
      'Arrow-key navigation',
    ],
  },
  'manga-volume-shelf': {
    kicker: 'SORA PRESS · DIGITAL LIBRARY',
    title: '3D tankobon shelves with spine crease and quick resume',
    subtitle:
      'Hover covers for tilted surface sheen, bookmark favorites, and resume where you left off.',
    nav: ['Library', 'Reading', 'New releases'],
    ctaPrimary: 'Resume chapter',
    ctaSecondary: 'Manage shelf',
    highlights: [
      '3D covers with spine crease',
      'Per-volume progress bars',
      'One-tap library bookmarking',
    ],
  },
  'split-flap': {
    kicker: 'SOLARI AIR · TERMINAL 2 DEPARTURES',
    title: 'Live mechanical departures and gate status board',
    subtitle:
      'Trigger presets or type a custom announcement to cascade the split-hinged steel flaps.',
    nav: ['Departures', 'Gates', 'Status'],
    ctaPrimary: 'Update board',
    ctaSecondary: 'Flight schedule',
    highlights: [
      '3D cascading split-flap motion',
      'Live custom message input',
      'Clean uppercase board glyphs',
    ],
  },
}

export const showcaseScenesB = { vi, en }
