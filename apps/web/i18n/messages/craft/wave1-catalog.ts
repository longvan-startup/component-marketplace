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
      'Núm vặn cơ học nhôm phay có khấc dừng, âm click từng nấc và màn hình LED đo Gain, Filter, Tempo.',
    description:
      'Núm xoay kiểu bàn mixer phòng thu với 24 khấc dừng cơ học quanh cung 270 độ. Hỗ trợ xoay vòng quanh núm, lăn chuột, phím mũi tên, ghi nhớ riêng 3 kênh thông số và phát âm khấc nhẹ chân thực.',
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
}

export const wave1CatalogCopy = { vi, en }
