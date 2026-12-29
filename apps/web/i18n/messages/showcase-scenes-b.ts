/** Bilingual per-component showcase scene copy (part 2: Focused flows & Media stages). */
import type { SceneCopyEntry } from './showcase-scenes-a'

const vi: Record<string, SceneCopyEntry> = {
  'kinetic-otp-vault': {
    title: 'Xác thực hai lớp cho phiên đăng nhập mới',
    subtitle: 'Ô nhập mã OTP 6 số có khung trượt từ tính đặt trong luồng bảo mật tài khoản.',
    nav: ['Đăng nhập', 'Bảo mật', 'Trợ giúp'],
    note: 'Thử nhập 123456 để xem sóng mở khóa hoặc nhập mã khác để xem phản hồi lỗi.',
  },
  'hold-to-confirm': {
    title: 'Vùng thao tác nhạy cảm trên môi trường production',
    subtitle: 'Nút nhấn giữ xác nhận ngăn bấm nhầm khi xóa dự án hoặc phát hành bản dựng.',
    nav: ['Cấu hình', 'Triển khai', 'Bảo mật'],
    note: 'Nhấn giữ đủ thời lượng để khóa xác nhận hoặc nhả sớm để bật hồi về 0.',
  },
  'paper-fold': {
    title: 'Biên lai đơn hàng #LU-8421 đã xác nhận',
    subtitle: 'Tờ giấy gấp ba nếp 3D hiển thị chi tiết thanh toán trên trang cảm ơn sau mua hàng.',
    nav: ['Đơn hàng', 'Vận chuyển', 'Hỗ trợ'],
    note: 'Kéo mép dưới lên xuống hoặc chọn mức mở để xem bóng đổ theo góc gập.',
  },
  'command-vault': {
    title: 'Cài đặt SDK và xác thực trong 30 giây',
    subtitle:
      'Thanh lệnh CLI giải mã tiền tố và nút giữ soi token trong trang tài liệu bắt đầu nhanh.',
    nav: ['Bắt đầu', 'CLI', 'Biến môi trường'],
    note: 'Đổi trình quản lý gói hoặc nhấn giữ nút soi để kiểm tra token an toàn.',
  },
  'tactile-controls': {
    title: 'Tùy chỉnh thiết bị và chế độ hệ thống',
    subtitle: 'Bộ 4 công tắc cơ học đặt trong màn hình cài đặt ứng dụng thực tế.',
    nav: ['Chung', 'Thiết bị', 'Quyền riêng tư'],
    note: 'Gạt từng công tắc để cảm nhận độ nảy vật lý và trạng thái LED.',
  },
  'sculpted-buttons': {
    title: 'Hệ thống nút bấm cho trang giới thiệu sản phẩm',
    subtitle: 'Bộ 6 nút bấm có lực nhấn CNC, hút từ tính và phản hồi async trong thực tế.',
    nav: ['Nút bấm', 'Trạng thái', 'Tích hợp'],
    note: 'Rê chuột và bấm thử từng kiểu nút ngay trên khung trang mẫu.',
  },
  'spectrum-audio-player': {
    title: 'Trình phát nhạc trực tuyến kèm cột sóng FFT',
    subtitle: '24 cột sóng âm lượng nhảy thời gian thực theo Web Audio AnalyserNode.',
    nav: ['Đang phát', 'Danh sách', 'Bảng màu'],
    note: 'Bấm Phát để nghe nhạc và xem 24 cột sóng âm lượng chuyển động trực tiếp.',
  },
  'studio-eq-mixer': {
    title: 'Bàn cân chỉnh 5 dải tần Mastering EQ',
    subtitle: '5 cần gạt BiquadFilterNode thật cùng đường cong tần số và preset phòng thu.',
    nav: ['Mastering', 'Preset', 'Đầu ra'],
    note: 'Bấm chạy thử âm thanh rồi kéo từng dải 60Hz đến 16kHz để nghe khác biệt.',
  },
  'tactile-volume-slider': {
    title: 'Trung tâm điều khiển âm lượng đầu ra',
    subtitle: 'Thanh tăng giảm âm lượng 24 vạch dB và biểu tượng loa biến đổi theo cường độ.',
    nav: ['Âm lượng', 'Thiết bị phát', 'Cân bằng'],
    note: 'Kéo thanh âm lượng hoặc bật âm thử để kiểm tra mức dB trực tiếp.',
  },
  'vinyl-sleeve': {
    title: 'Phòng nghe đĩa than theo phong cách Braun',
    subtitle: 'Kệ bìa đĩa trượt mượt và mâm quay nhôm phay cho trang giới thiệu album.',
    nav: ['Bộ sưu tập', 'Mâm đĩa', 'Album mới'],
    note: 'Rê vào bìa đĩa và bấm đặt lên mâm quay để nghe nhạc theo tốc độ RPM.',
  },
  'rotary-knob': {
    title: 'Bộ điều khiển thông số Synth Analog',
    subtitle: 'Núm xoay nhôm phay 24 nấc chia điều chỉnh Gain, Filter và Tempo độc lập.',
    nav: ['Bộ lọc', 'Nhịp độ', 'Kênh âm'],
    note: 'Kéo xoay quanh núm hoặc cuộn chuột để chỉnh từng nấc chia.',
  },
  'image-accordion': {
    title: 'Triển lãm ảnh kiến trúc chọn lọc',
    subtitle: 'Khung gallery mở rộng ảnh đang chọn gọn gàng trên trang portfolio nhiếp ảnh.',
    nav: ['Bộ ảnh', 'Triển lãm', 'Liên hệ'],
    note: 'Rê chuột hoặc bấm từng khung để mở rộng chi tiết ảnh.',
  },
  'mono-color-curtain': {
    title: 'So sánh hậu kỳ màu phim và bản gốc trắng đen',
    subtitle: 'Màn kéo quang học đặt trong bài biên tập nhiếp ảnh và chỉnh màu.',
    nav: ['Hậu kỳ', 'Preset phim', 'Thư viện'],
    note: 'Kéo thanh gạt qua lại hoặc dùng phím mũi tên để đối chiếu.',
  },
  'split-flap': {
    title: 'Bảng hiển thị chuyến bay và trạng thái trực tiếp',
    subtitle: 'Bảng lật cơ học Solari cho sảnh chờ, sự kiện hoặc trang trạng thái hệ thống.',
    nav: ['Khởi hành', 'Cổng bay', 'Trạng thái'],
    note: 'Chọn preset hoặc nhập dòng chữ mới để xem các lá thép lật dây chuyền.',
  },
}

const en: Record<string, SceneCopyEntry> = {
  'kinetic-otp-vault': {
    title: 'Two-factor verification for your sign-in',
    subtitle: '6-digit magnetic OTP vault inside a real authentication checkpoint.',
    nav: ['Sign in', 'Security', 'Help'],
    note: 'Type 123456 to trigger the unlock wave or any other code for error feedback.',
  },
  'hold-to-confirm': {
    title: 'Production danger zone settings',
    subtitle: 'Hold-to-confirm guard preventing accidental deletes or live deploys.',
    nav: ['General', 'Deployments', 'Danger zone'],
    note: 'Press and hold until the ring completes, or release early to spring back.',
  },
  'paper-fold': {
    title: 'Order #LU-8421 confirmed',
    subtitle: 'Three-panel 3D folded receipt embedded inside a post-checkout summary page.',
    nav: ['Orders', 'Tracking', 'Support'],
    note: 'Drag the lower edge up or down to scrub live angle-driven shading.',
  },
  'command-vault': {
    title: 'Install the SDK and authenticate in 30 seconds',
    subtitle: 'CLI prefix-decoding bar and hold-to-reveal token inside a docs quickstart.',
    nav: ['Quickstart', 'CLI', 'Environment'],
    note: 'Switch package managers or hold to unmask the secret token safely.',
  },
  'tactile-controls': {
    title: 'System switches and hardware preferences',
    subtitle: 'Four mechanical toggles arranged inside a clean device settings screen.',
    nav: ['General', 'Hardware', 'Privacy'],
    note: 'Flip each switch to test spring bounce, rocker travel, and LED states.',
  },
  'sculpted-buttons': {
    title: 'Interactive action system for product pages',
    subtitle: 'Six crafted buttons with CNC depth, magnetic pull, and async loading states.',
    nav: ['Actions', 'States', 'Usage'],
    note: 'Hover and click through each button style live inside the showcase.',
  },
  'spectrum-audio-player': {
    title: 'Streaming player with realtime FFT columns',
    subtitle: '24 live vertical spectrum bars driven by Web Audio AnalyserNode.',
    nav: ['Now playing', 'Queue', 'Palettes'],
    note: 'Press Play to hear the track and watch 24 real-time spectrum bars react.',
  },
  'studio-eq-mixer': {
    title: '5-band mastering equalizer console',
    subtitle: 'Real BiquadFilterNode bands with live curve graph and studio presets.',
    nav: ['Mastering', 'Presets', 'Output'],
    note: 'Start the test groove and drag 60Hz to 16kHz faders to hear each band.',
  },
  'tactile-volume-slider': {
    title: 'Master output volume control center',
    subtitle: '24-bar dB loudness meter paired with a dynamic speaker icon.',
    nav: ['Volume', 'Output device', 'Balance'],
    note: 'Drag across the meter or toggle monitor tone to test live dB response.',
  },
  'vinyl-sleeve': {
    title: 'Braun-inspired album listening room',
    subtitle: 'Sliding paper sleeves and brushed platter inside a music showcase page.',
    nav: ['Collection', 'Turntable', 'Releases'],
    note: 'Hover a sleeve and drop it on the platter to spin at adjustable RPM.',
  },
  'rotary-knob': {
    title: 'Analog synth parameter rack',
    subtitle: '24-detent brushed aluminum dial tracking Gain, Filter, and Tempo channels.',
    nav: ['Filter', 'Tempo', 'Channels'],
    note: 'Drag around the dial or scroll to step through tactile detents.',
  },
  'image-accordion': {
    title: 'Curated architectural photography showcase',
    subtitle: 'Expanding image strip arranged inside an editorial portfolio page.',
    nav: ['Series', 'Exhibitions', 'Contact'],
    note: 'Hover or select any strip to expand the photograph in detail.',
  },
  'mono-color-curtain': {
    title: 'Film color grade comparison editorial',
    subtitle: 'Inertial monochrome-to-color curtain inside a photography feature.',
    nav: ['Grading', 'Film stock', 'Gallery'],
    note: 'Drag the curtain handle or use arrow keys to compare tones.',
  },
  'split-flap': {
    title: 'Live departures and status display board',
    subtitle: 'Mechanical Solari split-flap tiles for transit halls or status pages.',
    nav: ['Departures', 'Gates', 'Status'],
    note: 'Pick a preset or type custom text to watch the steel flaps cascade.',
  },
}

export const showcaseScenesB = { vi, en }
