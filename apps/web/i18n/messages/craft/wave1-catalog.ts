/** Bilingual catalog card summaries and descriptions for Wave 1 craft components. */
const vi: Record<string, { summary: string; description: string }> = {
  'sand-earth-globe': {
    summary: 'Quả địa cầu Trái Đất 3D bằng hạt cát thật, xoay quán tính và thổi cát bung 3D.',
    description:
      'Dựng bản đồ các châu lục thật trên mặt cầu 3D từ hơn 1.800 hạt cát sáng trên nền không gian sâu. Kéo xoay 360 độ theo quán tính, đổi bảng màu hoặc thổi cát bung ra rồi tụ lại đúng đường bờ biển.',
  },
  'glyph-morph-cube': {
    summary:
      'Khối lập phương 3D ma trận dot đứng tĩnh, rê chuột biến thành ký tự đặc biệt hoặc chữ số.',
    description:
      'Khối lập phương isometric dựng từ lưới chấm chính xác trên cả 3 mặt sáng tối. Rê trỏ chuột để tạo vùng biến hình mượt từ hạt dot sang ký tự đặc biệt (#@%*), chữ số (0-9) hoặc nhị phân (01).',
  },
  'still-pond-ripple': {
    summary:
      'Mặt hồ nước tĩnh chân thực mô phỏng phương trình sóng 2D, khúc xạ đáy sỏi và ánh sáng.',
    description:
      'Mô phỏng vật lý chiều cao mặt nước thời gian thực trên nền đáy sỏi tối giản. Chạm hoặc vuốt tay tạo giọt nước và sóng giao thoa khúc xạ ánh sáng chân thực, tự ngủ về 0% CPU khi mặt hồ phẳng lặng.',
  },
  'fluid-ink-ribbon': {
    summary:
      'Dải mực màu lụa trôi nổi trong nước sâu bằng shader WebGL2 tương tác mượt theo trỏ chuột.',
    description:
      'Hiệu ứng nền mực lỏng chuyển động kiểu lụa xanh Cobalt trong nước tối bằng GLSL domain-warped shader (kèm fallback Canvas2D). Rê chuột hoặc bơm áp suất để khuấy các dải mực uốn lượn tự nhiên.',
  },
  'mono-color-curtain': {
    summary:
      'Màn kéo quang học chuyển mượt giữa ảnh Trắng-Đen film và ảnh Màu thật có lực quán tính.',
    description:
      'Thanh gạt chuyển sắc độ theo thời gian thực giữa ảnh trắng đen tương phản cao và ảnh màu rực rỡ. Hỗ trợ kéo chuột, chạm mobile, mốc snap 15/50/85% và phím mũi tên.',
  },
  'kinetic-otp-vault': {
    summary:
      'Ô nhập mã OTP 6 số có khung focus trượt từ tính, sóng mở khóa và quét laser khi sai mã.',
    description:
      'Trải nghiệm nhập OTP cao cấp: nhảy ô mượt, dán 6 số tức thì, bật sóng nâng từng ô kèm hợp âm mở chốt khi nhập đúng 123456, hoặc quét tia đỏ xóa mã theo lò xo khi nhập sai.',
  },
  'tactile-controls': {
    summary:
      'Khay 4 kiểu công tắc tắt mở chế tác: trượt nhôm Braun, bập bênh I/O, gạt Sáng/Tối và cầu dao bảo mật.',
    description:
      'Bộ sưu tập 4 công tắc ON/OFF tương tác vật lý dành riêng cho giao diện thực chiến: công tắc trượt nhôm Braun kèm LED, công tắc bập bênh 3D I/O, nút gạt Sáng/Tối và cầu dao khóa an toàn kèm âm click cơ học.',
  },
  'sculpted-buttons': {
    summary:
      'Bộ sưu tập 6 kiểu nút bấm chế tác: phím cơ CNC, hút từ tính, viền sáng, mực loang, async morph và cuộn chữ.',
    description:
      'Khay mẫu 6 kiểu button thực chiến cho mọi giao diện: phím CNC có độ lún vật lý 3D, nút hút từ tính theo chuột, nút viền ánh sáng trượt cạnh, nút mực loang từ điểm chạm, nút chuyển trạng thái tải và nút cuộn chữ 2 tầng.',
  },
  'rotary-knob': {
    summary:
      'Núm xoay nhôm phay 24 nấc chia, phát âm click nhẹ và màn hình LED đo Gain, Filter, Tempo.',
    description:
      'Núm xoay kiểu bàn mixer phòng thu với 24 nấc chia quanh cung 270 độ. Hỗ trợ xoay vòng quanh núm, lăn chuột, phím mũi tên, ghi nhớ riêng 3 kênh thông số và phát âm click nhẹ khi xoay.',
  },
  'hold-to-confirm': {
    summary:
      'Nút giữ để xác nhận hành động quan trọng với vòng tiến độ SVG, lớp mực đảo tương phản và bật hồi lò xo.',
    description:
      'Cơ chế khóa an toàn cho thao tác xóa, deploy hay chuyển khoản: nhấn giữ để nạp vòng tròn và thanh mực tương phản theo nhịp tick tăng dần, nhả sớm sẽ bật hồi về 0 và chốt khóa kèm hợp âm khi đầy.',
  },
  'live-order-book': {
    summary:
      'Sổ lệnh chứng khoán và crypto realtime với thanh độ sâu thanh khoản, chênh lệch spread và nhấp nháy khớp lệnh.',
    description:
      'Bảng độ sâu thị trường chuẩn sàn giao dịch cho các cặp LUVA/USD, BTC/USD, ETH/USD: thanh thanh khoản Bid/Ask tự giãn mượt, đo tỷ lệ mua bán, đổi bước giá 1x/5x/10x và tự ngủ khi ẩn tab.',
  },
  'spring-file-stack': {
    summary:
      'Chồng thẻ hồ sơ vật lý bung quạt theo lò xo khi rê chuột, hỗ trợ vuốt ngang lật thẻ và chọn lên đầu.',
    description:
      'Xếp lớp 4 bộ hồ sơ chất liệu khác nhau với tai đánh dấu thực tế. Rê chuột để bung quạt theo cung lò xo, bấm bất kỳ thẻ nào để nhảy lên đầu hoặc kéo ngang lật vòng mượt mà trên cả desktop và mobile.',
  },
  'vietqr-transfer-pad': {
    summary:
      'Bàn phím chuyển khoản số thực chiến kết hợp tạo mã VietQR tự động nhúng số tiền và biên lai xác nhận.',
    description:
      'Bàn phím chuyển khoản số thực chiến cho ứng dụng ngân hàng số: nhập số tiền có phím 000 và mệnh giá nhanh, tự hiển thị đơn vị tiền, chuyển tab tạo mã VietQR nhúng đúng số tiền vừa nhập kèm biên lai xác nhận.',
  },
  'balance-vault-card': {
    summary:
      'Thẻ số dư ngân hàng số đa tài khoản với hiệu ứng giải mã ẩn/hiện số dư và thanh phân bổ chi tiêu lọc giao dịch.',
    description:
      'Thẻ số dư ngân hàng số hỗ trợ chuyển đổi nhiều tài khoản (Thanh toán, Tiết kiệm, Tín dụng), ẩn/hiện số dư bằng hiệu ứng giải mã số mượt và thanh tỷ trọng chi tiêu tương tác lọc danh sách giao dịch.',
  },
  'manga-spread-reader': {
    summary:
      'Trình đọc truyện tranh mở 2 trang đôi có hiệu ứng lật tờ giấy 3D qua gáy sách và đổi ánh sáng Tối/Giấy ngà/Sáng.',
    description:
      'Trình đọc truyện tranh mở 2 trang đôi có gáy sách và hiệu ứng lật tờ giấy 3D mượt mà, hỗ trợ đổi ánh sáng Tối/Giấy ngà/Sáng, phím mũi tên trái phải và truyền mảng ảnh trang truyện thực tế.',
  },
  'manga-volume-shelf': {
    summary:
      'Kệ trưng bày bìa tập truyện tranh 3D có gáy sách, ánh sáng nghiêng theo chuột, đánh dấu tủ truyện và đọc tiếp.',
    description:
      'Kệ bìa tập truyện tranh 3D với nếp gáy sách, hiệu ứng nghiêng và ánh sáng lướt theo con trỏ chuột, hiển thị chương mới nhất, thanh tiến độ đọc dở, nút lưu tủ truyện và thanh đọc tiếp nhanh.',
  },
  'tactile-volume-slider': {
    summary:
      'Thanh tăng giảm âm lượng cảm ứng với 24 cột đo cường độ dB, icon loa biến đổi theo mức âm và âm thử Web Audio.',
    description:
      'Thanh tăng giảm âm lượng cảm ứng vật lý với 24 cột đo cường độ sáng theo mức dB, icon loa biến đổi theo mức âm thanh, kéo đàn hồi ở 2 mép biên và âm thử Web Audio trực tiếp.',
  },
  'studio-eq-mixer': {
    summary:
      'Bộ chỉnh âm phòng thu 5 dải tần (60Hz–16kHz) với bộ lọc BiquadFilterNode thật, đường cong tần số live và 5 preset.',
    description:
      'Bộ chỉnh âm phòng thu 5 dải tần (60Hz đến 16kHz) với bộ lọc BiquadFilterNode Web Audio thật, 5 cần gạt cơ học -12dB đến +12dB, đồ thị đường cong tần số live và 5 preset chuẩn phòng thu.',
  },
  'spectrum-audio-player': {
    summary:
      'Trình phát nhạc có 24 cột sóng âm lượng nhảy lên xuống thời gian thực theo Web Audio AnalyserNode FFT kèm đỉnh rơi mượt.',
    description:
      'Trình phát nhạc tích hợp 24 cột sóng âm lượng nhấp nháy lên xuống theo thời gian thực từ Web Audio AnalyserNode FFT kèm đỉnh rơi trọng lực mượt mà, chuyển bài nhanh và đổi bảng màu cột sóng.',
  },
}

const en: Record<string, { summary: string; description: string }> = {
  'sand-earth-globe': {
    summary:
      'Interactive 3D Earth globe sculpted from sand grains with true continents and scatter physics.',
    description:
      'Projects real continental landmasses onto a rotatable 3D sphere of over 1,800 luminous sand particles. Drag to spin with inertia, switch palettes, or disperse grains in 3D and watch Earth reform.',
  },
  'glyph-morph-cube': {
    summary:
      'Stationary isometric 3D dot cube that morphs into symbols, digits, or binary on hover.',
    description:
      'Architectural isometric cube rendered from a precision dot matrix across three shaded faces. Glide the pointer to wave-morph nearby dots into symbols (#@%*), digits (0-9), or binary (01).',
  },
  'still-pond-ripple': {
    summary:
      'Photorealistic still pond running a live 2D wave-equation heightfield over dark riverbed stones.',
    description:
      'Real-time wave physics displacing a dark pebble riverbed with Snell refraction and Fresnel specular caustics. Tap or drag to cast intersecting ripples; sleeps to 0% CPU once the water calms.',
  },
  'fluid-ink-ribbon': {
    summary:
      'Floating cobalt silk fluid ink suspended in deep dark water via interactive WebGL2 shader.',
    description:
      'Domain-warped GLSL fluid ink ribbons gliding smoothly through midnight liquid (with Canvas2D fallback). Move the pointer or inject pressure pulses to curl luminous ink folds organically.',
  },
  'mono-color-curtain': {
    summary:
      'Optical comparison curtain gliding smoothly between silver monochrome and full color.',
    description:
      'Inertial split divider revealing true color underneath high-contrast black-and-white film grading. Supports pointer drag, touch scrubbing, 15/50/85% quick snaps, and arrow keys.',
  },
  'kinetic-otp-vault': {
    summary:
      '6-digit OTP vault input with magnetic focus rail, domino unlock wave, and crimson error sweep.',
    description:
      'Tactile two-factor verification input supporting instant 6-digit paste, domino ripple latch unlock with harmonic chime on 123456, and spring-recoil crimson laser sweep on invalid entries.',
  },
  'tactile-controls': {
    summary:
      'Four distinct mechanical ON/OFF switches: Braun slide, 3D I/O rocker, Day/Night sky, and safety breaker.',
    description:
      'A curated 4-switch specimen board ready for real apps: machined Braun aluminum toggle with LED jewel, 3D Hi-Fi I/O rocker, Day/Night theme switch, and lateral safety breaker with micro-switch audio.',
  },
  'sculpted-buttons': {
    summary:
      'Six production-grade sculpted button styles: CNC keycap, magnetic pull, border beam, ink fill, async morph, and shutter roll.',
    description:
      'A curated 6-button studio tray ready for real products: physically depressing 3D CNC keycap, spring magnetic pull, cursor-tracked specular edge, radial origin ink flood, async publish morph, and dual-layer editorial text roll.',
  },
  'rotary-knob': {
    summary:
      'Machined aluminum rotary encoder with mechanical detents, click audio, and live Gain, Filter, Tempo OLED.',
    description:
      'Hi-fi studio rotary dial featuring 24 tactile detents across a 270-degree sweep. Supports circular twist drag, scroll wheel, arrow keys, per-channel position memory, and physical detent audio ticks.',
  },
  'hold-to-confirm': {
    summary:
      'Safety-interlock hold-to-confirm button with SVG radial gauge, inverted clip-path ink sweep, and spring recoil.',
    description:
      'High-stakes confirmation control for delete, deploy, and wire actions: hold to charge the dual-layer contrast sweep with rising ratchet ticks, recoil smoothly on early release, and latch with a harmonic chime.',
  },
  'live-order-book': {
    summary:
      'Real-time institutional order book with proportional liquidity depth bars, live spread meter, and fill flashes.',
    description:
      'Exchange-grade Bid/Ask ladder supporting LUVA/USD, BTC/USD, and ETH/USD pairs with smooth cumulative depth bars, buy/sell imbalance strip, tick grouping (1x/5x/10x), and zero idle CPU burn.',
  },
  'spring-file-stack': {
    summary:
      'Tactile archival dossier stack fanning open with spring lift, horizontal drag-to-flick, and click-to-front ordering.',
    description:
      'Four layered material dossiers with crisp top index tabs. Hover to fan open in an editorial spring arc, click any underlying folder to bring it forward, or flick the top card horizontally on desktop and touch.',
  },
  'vietqr-transfer-pad': {
    summary:
      'Tactile digital banking transfer keypad with live currency hints, synchronized VietQR generator, and confirmation receipt.',
    description:
      'Production-ready digital banking transfer keypad featuring quick amount presets, live currency readouts, a synchronized VietQR code tab bound to the active amount, and an instant confirmation receipt.',
  },
  'balance-vault-card': {
    summary:
      'Multi-account digital banking overview with scramble balance privacy toggle and interactive spending breakdown ledger.',
    description:
      'Digital banking account vault supporting Checking, Savings, and Credit tabs, smooth digit-scramble privacy masking, and an interactive spending bar that filters recent transactions live.',
  },
  'manga-spread-reader': {
    summary:
      'Double-page manga reader with 3D spine page-turn fold, dark/sepia/crisp lighting modes, and custom page images.',
    description:
      'Two-page book spread manga viewer with realistic spine shading, 3D leaf-fold page transitions, Dark/Sepia/Crisp reading themes, keyboard arrow navigation, and full image array support.',
  },
  'manga-volume-shelf': {
    summary:
      '3D manga tankobon cover shelf with spine highlights, pointer glare tilt, bookmark toggle, and quick resume bar.',
    description:
      'Interactive 3D manga volume showcase with physical spine creases, pointer-driven glare tilt, latest chapter badges, reading progress bars, bookmark toggles, and a quick continue-reading dock.',
  },
  'tactile-volume-slider': {
    summary:
      'Tactile acoustic volume controller with 24 graduated LED meter bars, dynamic speaker icon, dB readout, and live Web Audio monitor.',
    description:
      'Physical output volume slider featuring 24 graduated meter bars, elastic edge stretch, acoustic speaker wave states, dB telemetry, and an optional live Web Audio test monitor.',
  },
  'studio-eq-mixer': {
    summary:
      '5-band studio graphic equalizer (60Hz to 16kHz) with live Web Audio BiquadFilterNode shaping, response curve SVG, and presets.',
    description:
      'Hardware-inspired 5-band equalizer wired to real Web Audio BiquadFilterNodes with -12dB to +12dB vertical faders, a live cubic response curve SVG, and five instant studio presets.',
  },
  'spectrum-audio-player': {
    summary:
      'Music player with 24 real-time vertical FFT audio spectrum columns, gravity peak-hold caps, and Web Audio playback.',
    description:
      'Interactive music deck featuring 24 bouncing vertical audio spectrum bars driven by Web Audio AnalyserNode FFT data, smooth gravity peak-hold caps, track switching, and color palettes.',
  },
}

export const wave1CatalogCopy = { vi, en }
