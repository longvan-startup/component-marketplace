// GENERATED FILE — DO NOT EDIT. Run `bun run registry:codegen`
import type { RegistryWebMeta } from '@marketplace/registry'

export interface GeneratedWebMetaEntry extends Omit<RegistryWebMeta, 'labels'> {
  name: string
  category: 'animation' | 'react-component' | 'tool'
  accessTier: 'free' | 'pro'
  tags: string[]
  latestVersion: string
}

export const GENERATED_CRAFT_LABELS: Record<
  string,
  { vi: Record<string, string>; en: Record<string, string> }
> = {
  'rotary-knob': {
    vi: {
      stageLabel: 'Núm suy giảm tiền khuếch đại',
      dialLabel: 'Núm xoay suy giảm theo khấc',
      chGain: 'Gain',
      chFilter: 'Filter',
      chTempo: 'Tempo',
      stepLabel: 'Khấc',
      stopsLabel: 'Mốc đặt nhanh',
      memoryLabel: 'Bộ nhớ kênh',
    },
    en: {
      stageLabel: 'Preamp rotary attenuator',
      dialLabel: 'Detented rotary attenuator dial',
      chGain: 'Gain',
      chFilter: 'Filter',
      chTempo: 'Tempo',
      stepLabel: 'Detent',
      stopsLabel: 'Quick detent stops',
      memoryLabel: 'Channel memory',
    },
  },
  'hold-to-confirm': {
    vi: {
      stageLabel: 'Nút giữ để xác nhận hành động',
      tabDelete: 'Xóa',
      tabDeploy: 'Phát hành',
      tabTransfer: 'Chuyển tiền',
      delTitle: 'Xóa workspace',
      delDesc: 'Xóa vĩnh viễn toàn bộ bản dựng, biến môi trường và khóa API đang hoạt động.',
      delIdle: 'Giữ để xóa workspace',
      delDone: 'Đã xóa workspace',
      depTitle: 'Phát hành lên production',
      depDesc: 'Chuyển lưu lượng trực tiếp sang bản dựng v2.8 ngay sau khi xác nhận.',
      depIdle: 'Giữ để phát hành v2.8',
      depDone: 'Đã phát hành production',
      payTitle: 'Ủy quyền chuyển 24.500.000đ',
      payDesc: 'Gửi lệnh giải ngân tức thì tới tài khoản ngân hàng nhà cung cấp đã xác minh.',
      payIdle: 'Giữ để ủy quyền chuyển',
      payDone: 'Đã ủy quyền thanh toán',
      holding: 'Tiếp tục giữ...',
      lockedCue: 'Đã xác nhận',
      statusReady: 'Giữ nút hoặc phím Space để xác nhận.',
      statusEarly: 'Nhả sớm quá. Giữ đến khi vòng đầy.',
      statusConfirmed: 'Đã xác nhận.',
      reset: 'Đặt lại',
    },
    en: {
      stageLabel: 'Hold to confirm action',
      tabDelete: 'Delete',
      tabDeploy: 'Deploy',
      tabTransfer: 'Payout',
      delTitle: 'Delete workspace',
      delDesc: 'Permanently removes published builds, environment variables, and active API keys.',
      delIdle: 'Hold to delete workspace',
      delDone: 'Workspace deleted',
      depTitle: 'Promote release to production',
      depDesc: 'Routes live traffic to verified build v2.8 immediately after confirmation.',
      depIdle: 'Hold to deploy v2.8',
      depDone: 'Deployed to production',
      payTitle: 'Authorize $1,250.00 payout',
      payDesc: 'Submits an immediate transfer to the verified vendor bank account.',
      payIdle: 'Hold to authorize payout',
      payDone: 'Payout authorized',
      holding: 'Keep holding...',
      lockedCue: 'Confirmed',
      statusReady: 'Hold button or Space to confirm.',
      statusEarly: 'Released early. Hold until the ring completes.',
      statusConfirmed: 'Confirmed.',
      reset: 'Reset',
    },
  },
  'live-order-book': {
    vi: {
      stageLabel: 'Sổ lệnh thị trường theo chiều sâu thanh khoản',
      colPrice: 'Giá (USD)',
      colSize: 'Khối lượng',
      colTotal: 'Tổng lũy kế',
      spread: 'Chênh lệch',
      pause: 'Tạm dừng',
      resume: 'Tiếp tục',
      bidPicked: 'Lệnh mua',
      askPicked: 'Lệnh bán',
      bidDepth: 'KL mua',
      askDepth: 'KL bán',
      clear: 'Bỏ chọn',
      tickStep: 'Bước giá',
    },
    en: {
      stageLabel: 'Market order book depth ladder',
      colPrice: 'Price (USD)',
      colSize: 'Size',
      colTotal: 'Cumulative',
      spread: 'Spread',
      pause: 'Pause',
      resume: 'Resume',
      bidPicked: 'Bid limit',
      askPicked: 'Ask limit',
      bidDepth: 'Bid vol',
      askDepth: 'Ask vol',
      clear: 'Clear',
      tickStep: 'Tick step',
    },
  },
  'spring-file-stack': {
    vi: {
      stageLabel: 'Xấp bìa hồ sơ lưu trữ có tai phân mục bung quạt lò xo',
      heading: 'Hồ sơ lưu trữ',
      soundOn: 'Âm thanh bật',
      soundOff: 'Âm thanh tắt',
      prev: 'Trước',
      next: 'Tiếp',
      fanOut: 'Mở quạt',
      collapse: 'Xếp gọn',
      specTab: 'Quy chuẩn',
      specTitle: 'Thông số giấy & kiểu chữ',
      specBody: 'Định lượng giấy, độ loang mực tự nhiên và nhịp dòng cơ sở.',
      specFoot: '14/10/2025',
      specTag: 'Bản 4',
      recTab: 'Chứng từ',
      recTitle: 'Hóa đơn đóng gáy #418',
      recBody: 'Bản in thử khâu chỉ, khuôn ép kim bìa và phí vận chuyển lô.',
      recFoot: '28/09/2025',
      recTag: 'Đã đối chiếu',
      cadTab: 'Bản vẽ',
      cadTitle: 'Mặt bằng trưng bày',
      cadBody: 'Mặt đứng vách bắc, khoảng cách bệ gỗ sồi và lối đi khu đọc.',
      cadFoot: '19/08/2025',
      cadTag: 'Tỉ lệ 1:50',
      arcTab: 'Lưu trữ',
      arcTitle: 'Hồ sơ duyệt in',
      arcBody: 'Bản bông chuẩn màu, mẫu giấy sợi bông và biên bản ký nghiệm thu.',
      arcFoot: '03/06/2025',
      arcTag: 'Đã lưu ký',
      hint: 'Chọn hoặc kéo từng tai bìa để đưa hồ sơ lên trước',
    },
    en: {
      stageLabel: 'Archival tabbed filing folders with spring fan motion',
      heading: 'Archival folders',
      soundOn: 'Audio enabled',
      soundOff: 'Audio muted',
      prev: 'Previous',
      next: 'Next',
      fanOut: 'Fan open',
      collapse: 'Stack up',
      specTab: 'Guidelines',
      specTitle: 'Paper Stock & Type Spec',
      specBody: 'Weight tolerances, uncoated ink gain, and baseline rhythm notes.',
      specFoot: 'Oct 14, 2025',
      specTag: 'Rev 4',
      recTab: 'Ledger',
      recTitle: 'Bindery Invoice #418',
      recBody: 'Smyth-sewn signature proofs, cover foil die, and batch shipping.',
      recFoot: 'Sep 28, 2025',
      recTag: 'Settled',
      cadTab: 'Plans',
      cadTitle: 'Exhibition Floor Plan',
      cadBody: 'North wall elevation, oak plinth spacing, and reading bench clearances.',
      cadFoot: 'Aug 19, 2025',
      cadTag: 'Scale 1:50',
      arcTab: 'Archive',
      arcTitle: 'Press Approval Packet',
      arcBody: 'Color-checked proofs, cotton rag swatches, and final sign-off sheet.',
      arcFoot: 'Jun 03, 2025',
      arcTag: 'Signed',
      hint: 'Select or drag any folder tab to bring it forward',
    },
  },
  'sand-earth-globe': {
    vi: {
      stageLabel: 'Quả địa cầu Trái Đất 3D bằng hạt cát tương tác',
      disperse: 'Thổi cát',
      paletteGold: 'Cát vàng',
      paletteViolet: 'Tím hoàng hôn',
      paletteEarth: 'Lục địa thật',
      focusVn: 'Tâm Đông Nam Á',
      hint: 'Kéo xoay 360° theo quán tính, bấm thổi cát để bung 3D rồi tụ lại bản đồ',
    },
    en: {
      stageLabel: 'Interactive 3D sand particle Earth globe',
      disperse: 'Disperse',
      paletteGold: 'Gold sand',
      paletteViolet: 'Dusk violet',
      paletteEarth: 'True Earth',
      focusVn: 'Focus SE Asia',
      hint: 'Drag to orbit in 3D or disperse particles to reform coastlines',
    },
  },
  'glyph-morph-cube': {
    vi: {
      stageLabel: 'Khối lập phương 3D chấm ma trận biến đổi ký tự khi rê chuột',
      modeSymbols: 'Ký tự (#@%*)',
      modeNumbers: 'Chữ số (0-9)',
      modeBinary: 'Nhị phân (01)',
      pulse: 'Xung quét',
      hint: 'Rê chuột trên 3 mặt lập phương để biến hạt dot thành ký tự hoặc chữ số',
    },
    en: {
      stageLabel: 'Isometric 3D dot cube morphing into glyphs and digits on hover',
      modeSymbols: 'Symbols (#@%*)',
      modeNumbers: 'Digits (0-9)',
      modeBinary: 'Binary (01)',
      pulse: 'Sweep pulse',
      hint: 'Move across all three isometric faces to morph dots into symbols or digits',
    },
  },
  'still-pond-ripple': {
    vi: {
      stageLabel: 'Mặt hồ đá Nhật với sóng nước khúc xạ tương tác',
      dropBtn: 'Thả giọt',
      rainOn: 'Đang mưa',
      rainOff: 'Mưa nhẹ',
      clearBtn: 'Làm phẳng mặt hồ',
      hint: 'Chạm hoặc kéo trên mặt hồ để tạo sóng khúc xạ',
    },
    en: {
      stageLabel: 'Japanese stone-garden reflection pool with interactive water ripples',
      dropBtn: 'Drop',
      rainOn: 'Raining',
      rainOff: 'Rain',
      clearBtn: 'Calm surface',
      hint: 'Tap or drag across the pond to cast refracted ripples',
    },
  },
  'fluid-ink-ribbon': {
    vi: {
      stageLabel: 'Nền mực lỏng chảy mượt trong nước tối tương tác bằng chuột',
      injectBtn: 'Bơm luồng mực',
      paletteCobalt: 'Xanh Cobalt',
      paletteObsidian: 'Tím Indigo',
      paletteEmerald: 'Lục Thủy',
      hint: 'Rê hoặc vuốt chuột để khuấy dải mực màu trôi nổi trong làn nước sâu',
    },
    en: {
      stageLabel: 'Interactive floating silk fluid ink ribbon in deep water',
      injectBtn: 'Inject ink',
      paletteCobalt: 'Cobalt Blue',
      paletteObsidian: 'Deep Indigo',
      paletteEmerald: 'Abyss Teal',
      hint: 'Glide or drag across the dark liquid to swirl floating ribbons of silk ink',
    },
  },
  'mono-color-curtain': {
    vi: {
      stageLabel: 'Khung so sánh ảnh đơn sắc và ảnh màu',
      badgeBw: 'Đơn sắc',
      badgeColor: 'Màu gốc',
      handleLabel: 'Kéo ngang để so sánh bản in đơn sắc và bản màu',
      snapBw: '15% Đơn sắc',
      snapMid: '50% Chia đôi',
      snapColor: '85% Màu gốc',
      hint: 'Kéo thanh chia đồng hoặc dùng phím mũi tên trái / phải để so sánh sắc độ',
    },
    en: {
      stageLabel: 'Monochrome and color darkroom print comparison mat',
      badgeBw: 'Monochrome',
      badgeColor: 'Color',
      handleLabel: 'Drag horizontally to compare monochrome and color proofs',
      snapBw: '15% Mono',
      snapMid: '50% Split',
      snapColor: '85% Color',
      hint: 'Drag the brass divider or use left and right arrow keys to compare proofs',
    },
  },
  'kinetic-otp-vault': {
    vi: {
      stageLabel: 'Ô nhập mã xác thực hai lớp 6 chữ số',
      kicker: 'Xác thực hai lớp',
      title: 'Nhập mã bảo mật',
      digitPrefix: 'Chữ số',
      statusIdle: 'Nhập 123456 để xác thực, hoặc mã khác để thử báo lỗi.',
      statusPrompt: 'Nhập mã 6 chữ số để xác thực.',
      statusVerifying: 'Đang xác thực mã…',
      statusOk: 'Đã xác thực mã. Danh tính được xác nhận.',
      statusErr: 'Mã không khớp. Đã xóa để bạn nhập lại.',
      demoOk: 'Dùng mã đúng',
      demoErr: 'Thử mã sai',
      resendBtn: 'Gửi lại mã',
      resetBtn: 'Xóa',
      soundOn: 'Tắt âm phím',
      soundOff: 'Bật âm phím',
    },
    en: {
      stageLabel: 'Six-digit two-factor verification code input',
      kicker: 'Two-factor verification',
      title: 'Enter your security code',
      digitPrefix: 'Digit',
      statusIdle: 'Enter 123456 to verify, or any other code to preview error feedback.',
      statusPrompt: 'Enter the 6-digit code to verify.',
      statusVerifying: 'Verifying code…',
      statusOk: 'Code verified. Identity confirmed.',
      statusErr: "Code didn't match. Digits cleared to try again.",
      demoOk: 'Use valid code',
      demoErr: 'Test mismatch',
      resendBtn: 'Resend code',
      resetBtn: 'Clear',
      soundOn: 'Mute key feedback',
      soundOff: 'Enable key feedback',
    },
  },
  'tactile-controls': {
    vi: {
      stageLabel: 'Bảng bốn công tắc cơ khí nhôm xước',
      braunTitle: 'Trượt nhôm Braun',
      switchOn: 'Bật',
      switchOff: 'Tắt',
      rockerTitle: 'Bập bênh I/O',
      rockerOn: 'Nguồn I',
      rockerOff: 'Ngắt O',
      themeTitle: 'Sáng / Tối',
      themeNight: 'Tối',
      themeDay: 'Sáng',
      breakerTitle: 'Cầu dao chốt',
      breakerOn: 'Mở chốt',
      breakerOff: 'An toàn',
    },
    en: {
      stageLabel: 'Brushed aluminum panel with four mechanical switches',
      braunTitle: 'Braun Slide',
      switchOn: 'On',
      switchOff: 'Off',
      rockerTitle: 'Power Rocker',
      rockerOn: 'Power I',
      rockerOff: 'Cutoff O',
      themeTitle: 'Day / Night',
      themeNight: 'Night',
      themeDay: 'Day',
      breakerTitle: 'Safety Breaker',
      breakerOn: 'Armed',
      breakerOff: 'Safe',
    },
  },
  'sculpted-buttons': {
    vi: {
      stageLabel: 'Bảng mẫu 6 nút bấm tương tác có thể tái sử dụng',
      cncLabel: 'Phím CNC',
      cncSub: 'Độ lún phím vật lý',
      magLabel: 'Hút từ tính',
      magSub: 'Kéo nhẹ theo con trỏ',
      beamLabel: 'Viền bắt sáng',
      beamSub: 'Ánh sáng chạy quanh cạnh',
      inkLabel: 'Mực loang',
      inkSub: 'Tràn từ điểm chạm',
      asyncIdle: 'Xuất bản bản mới',
      asyncBusy: 'Đang đồng bộ…',
      asyncDone: 'Đã xuất bản',
      asyncSub: 'Chuyển trạng thái bất đồng bộ',
      rollLabel: 'Cuộn chữ',
      rollHover: 'Mở bản nháp',
      rollSub: 'Lật chữ hai tầng',
    },
    en: {
      stageLabel: 'Six reusable tactile button primitives in a 2x3 specimen sheet',
      cncLabel: 'CNC Press',
      cncSub: 'Mechanical press travel',
      magLabel: 'Magnetic Pull',
      magSub: 'Spring cursor pull',
      beamLabel: 'Spotlight Rim',
      beamSub: 'Edge light tracking',
      inkLabel: 'Ink Ripple',
      inkSub: 'Floods from cursor',
      asyncIdle: 'Publish release',
      asyncBusy: 'Syncing…',
      asyncDone: 'Published',
      asyncSub: 'Async status morph',
      rollLabel: 'Roll Label',
      rollHover: 'Open draft',
      rollSub: 'Dual-layer shutter roll',
    },
  },
  'vietqr-transfer-pad': {
    vi: {
      stageLabel: 'Bàn phím chuyển khoản và mã VietQR thật',
      heading: 'Chuyển khoản',
      modeTransfer: 'Chuyển khoản',
      modeQr: 'VietQR',
      recipientPrefix: 'Đến',
      zeroFee: 'Miễn phí',
      soundOn: 'Âm phím: Bật',
      soundOff: 'Âm phím: Tắt',
      zeroAmount: 'Nhập số tiền',
      thousandUnit: 'nghìn đồng',
      millionUnit: 'triệu đồng',
      billionUnit: 'tỷ đồng',
      baseUnit: 'đồng',
      confirmPrefix: 'Chuyển',
      enterAmountCta: 'Nhập số tiền',
      successTitle: 'Đã ghi nhận',
      newTransfer: 'Giao dịch mới',
      qrBadge: 'VietQR / NAPAS 247',
      qrCaption: 'Mã EMVCo chuẩn quét thật, tự cập nhật theo số tiền và nội dung',
      copyAccount: 'Chép STK',
      copiedAccount: 'Đã chép',
      clearKey: 'Xóa',
      backspaceLabel: 'Xóa chữ số cuối',
      memoPlaceholder: 'Nội dung chuyển khoản (tùy chọn)',
      memoLabel: 'Nội dung',
      demoNotice: 'Tài khoản mẫu để xem trước',
      copyPayload: 'Chép mã QR',
      copiedPayload: 'Đã chép mã',
      downloadQr: 'Tải SVG',
    },
    en: {
      stageLabel: 'VietQR transfer keypad and QR code generator',
      heading: 'Bank transfer',
      modeTransfer: 'Transfer',
      modeQr: 'VietQR',
      recipientPrefix: 'To',
      zeroFee: 'Free',
      soundOn: 'Sound: On',
      soundOff: 'Sound: Off',
      zeroAmount: 'Enter amount',
      thousandUnit: 'thousand VND',
      millionUnit: 'million VND',
      billionUnit: 'billion VND',
      baseUnit: 'VND',
      confirmPrefix: 'Send',
      enterAmountCta: 'Enter an amount',
      successTitle: 'Transfer recorded',
      newTransfer: 'New transfer',
      qrBadge: 'VietQR / NAPAS 247',
      qrCaption: 'Updates live with amount and note',
      copyAccount: 'Copy acct',
      copiedAccount: 'Copied',
      clearKey: 'Clear',
      backspaceLabel: 'Delete last digit',
      memoPlaceholder: 'Add a note (optional)',
      memoLabel: 'Note',
      demoNotice: 'Sample account for preview',
      copyPayload: 'Copy QR',
      copiedPayload: 'QR copied',
      downloadQr: 'Save SVG',
    },
  },
  'balance-vault-card': {
    vi: {
      stageLabel: 'Sổ cái số dư tài khoản và phân bổ chi tiêu',
      heading: 'Sổ cái tài khoản',
      hideBalance: 'Ẩn số dư',
      showBalance: 'Hiện số dư',
      allCategories: 'Tất cả',
      recentActivity: 'Giao dịch gần đây',
      tabChecking: 'Thanh toán',
      tabSavings: 'Tiết kiệm',
      tabCredit: 'Tín dụng',
      emptyTransactions: 'Chưa có giao dịch trong danh mục này.',
    },
    en: {
      stageLabel: 'Private-bank account balance ledger and spending breakdown',
      heading: 'Account ledger',
      hideBalance: 'Hide balance',
      showBalance: 'Show balance',
      allCategories: 'All',
      recentActivity: 'Recent activity',
      tabChecking: 'Checking',
      tabSavings: 'Savings',
      tabCredit: 'Credit',
      emptyTransactions: 'No transactions in this category.',
    },
  },
  'manga-spread-reader': {
    vi: {
      stageLabel: 'Trình đọc truyện tranh lật 2 trang đôi 3D',
      chapterHeading: 'Kẻ Săn Sao — Chương 42',
      pagePrefix: 'Trang',
      prevSpread: 'Trang trước',
      nextSpread: 'Trang sau',
      toneDark: 'Tối',
      toneSepia: 'Giấy ngà',
      toneCrisp: 'Sáng',
      soundOn: 'Bật âm',
      soundOff: 'Tắt âm',
      hint: 'Kéo mép trang hoặc dùng phím mũi tên',
    },
    en: {
      stageLabel: 'Double-page manga reader with 3D page turn',
      chapterHeading: 'Star Hunter — Chapter 42',
      pagePrefix: 'Page',
      prevSpread: 'Prev',
      nextSpread: 'Next',
      toneDark: 'Dark',
      toneSepia: 'Sepia',
      toneCrisp: 'Crisp',
      soundOn: 'Sound on',
      soundOff: 'Sound off',
      hint: 'Drag the page edge or use arrow keys',
    },
  },
  'manga-volume-shelf': {
    vi: {
      stageLabel: 'Kệ bìa truyện tranh 3D và tiến độ đọc',
      heading: 'Tủ truyện đang đọc',
      continueCta: 'Đọc tiếp',
      bookmarkAdd: 'Lưu vào tủ truyện',
      bookmarkRemove: 'Bỏ lưu tủ truyện',
      savedCountSuffix: 'đã lưu',
      readingPrefix: 'Đang đọc',
      filterAll: 'Tất cả',
      filterSaved: 'Đã lưu',
      emptySaved: 'Chưa có tập nào được lưu.',
    },
    en: {
      stageLabel: '3D manga volume cover shelf with reading progress',
      heading: 'Reading shelf',
      continueCta: 'Continue',
      bookmarkAdd: 'Save to shelf',
      bookmarkRemove: 'Remove bookmark',
      savedCountSuffix: 'saved',
      readingPrefix: 'Reading',
      filterAll: 'All titles',
      filterSaved: 'Saved',
      emptySaved: 'No saved volumes yet.',
    },
  },
  'tactile-volume-slider': {
    vi: {
      stageLabel: 'Bộ điều chỉnh âm lượng kiểm âm',
      muteToggle: 'Tắt tiếng',
      unmuteToggle: 'Bật lại tiếng',
      maxButton: 'Đặt âm lượng 100%',
      monitorOn: 'Tắt âm tham chiếu',
      monitorOff: 'Bật âm tham chiếu',
      mutedBadge: 'Đã tắt tiếng',
      sliderAria: 'Thanh điều chỉnh âm lượng chính',
      presetAria: 'Đặt âm lượng {value}%',
    },
    en: {
      stageLabel: 'Studio monitor volume attenuator',
      muteToggle: 'Mute audio',
      unmuteToggle: 'Unmute audio',
      maxButton: 'Set volume to 100%',
      monitorOn: 'Stop reference tone',
      monitorOff: 'Play reference tone',
      mutedBadge: 'Muted',
      sliderAria: 'Master output volume',
      presetAria: 'Set volume to {value}%',
    },
  },
  'studio-eq-mixer': {
    vi: {
      stageLabel: 'Bộ chỉnh âm tham số phòng thu 5 dải tần trực tiếp',
      heading: 'EQ tham số',
      playTest: 'Phát thử',
      stopTest: 'Dừng phát',
      presetFlat: 'Cân bằng',
      presetBass: 'Bass',
      presetVocal: 'Vocal',
      presetLofi: 'Lo-Fi',
      presetClub: 'Club',
      hint: 'Kéo cần gạt hiệu chuẩn (-12dB đến +12dB) hoặc chọn preset',
    },
    en: {
      stageLabel: '5-band parametric studio equalizer with live filter shaping',
      heading: 'Parametric EQ',
      playTest: 'Play test',
      stopTest: 'Stop test',
      presetFlat: 'Flat',
      presetBass: 'Bass',
      presetVocal: 'Vocal',
      presetLofi: 'Lo-Fi',
      presetClub: 'Club',
      hint: 'Drag any calibrated fader (-12dB to +12dB) or pick a preset',
    },
  },
  'spectrum-audio-player': {
    vi: {
      stageLabel: 'Trình phát âm thanh để bàn với cột quang phổ 24 dải',
      heading: 'Bộ quang phổ',
      play: 'Phát nhạc',
      pause: 'Tạm dừng',
      prevTrack: 'Bài trước',
      nextTrack: 'Bài tiếp theo',
      liveBadge: 'Đang phát',
      idleBadge: 'Chờ',
      hint: '',
    },
    en: {
      stageLabel: 'Desktop audio player with 24-band spectrum analyzer',
      heading: 'Spectrum deck',
      play: 'Play track',
      pause: 'Pause track',
      prevTrack: 'Previous track',
      nextTrack: 'Next track',
      liveBadge: 'Playing',
      idleBadge: 'Standby',
      hint: '',
    },
  },
  'pixel-dissolve-reveal': {
    vi: {
      stageLabel: 'Khung ảnh triển lãm với hiệu ứng chuyển ô pixel',
      heading: 'Bộ ảnh phong cảnh chọn lọc',
      nextPlate: 'Ảnh tiếp',
      dissolveBtn: 'Chạy lại',
      hint: 'Chọn ảnh hoặc rê chuột lên khung ảnh để xem ô pixel',
    },
    en: {
      stageLabel: 'Gallery print frame with pixel dissolve transitions',
      heading: 'Selected landscape prints',
      nextPlate: 'Next plate',
      dissolveBtn: 'Replay',
      hint: 'Select a plate or hover over the photograph to inspect pixels',
    },
  },
  'pixel-ripple-grid': {
    vi: {
      stageLabel: 'Lưới nền pixel phát sáng tương tác 8-bit',
      paletteCyber: 'Xanh Cyber',
      paletteEmerald: 'GameBoy',
      paletteSunset: 'Hoàng hôn 8-bit',
      paletteMono: 'Đơn sắc CRT',
      pulseBtn: 'Phát sóng',
      hint: 'Rê hoặc bấm vào bất kỳ ô nào để phóng sóng pixel vuông 8-bit',
    },
    en: {
      stageLabel: 'Interactive 8-bit pixel ripple grid canvas',
      paletteCyber: 'Cyber Cyan',
      paletteEmerald: 'GameBoy',
      paletteSunset: 'Sunset 8-bit',
      paletteMono: 'Mono CRT',
      pulseBtn: 'Send wave',
      hint: 'Move or click anywhere to send square 8-bit pixel waves across the grid',
    },
  },
  'pixel-matrix-board': {
    vi: {
      stageLabel: 'Bảng LED ma trận điểm ảnh 5x7 kiểu ga tàu',
      heading: 'Bảng thông báo tuyến',
      inputPlaceholder: 'Nhập thông điệp hiển thị…',
      applyBtn: 'Cập nhật',
      scrollOn: 'Chạy chữ',
      scrollOff: 'Đứng yên',
      hint: 'Nhập nội dung hoặc đổi màu LED để cập nhật bảng hiển thị',
    },
    en: {
      stageLabel: 'Station 5x7 LED dot-matrix departure sign',
      heading: 'Platform ticker',
      inputPlaceholder: 'Type departure message…',
      applyBtn: 'Display',
      scrollOn: 'Scroll',
      scrollOff: 'Hold',
      hint: 'Enter a message or switch LED phosphor color to update the display',
    },
  },
  'pixel-weather-diorama': {
    vi: {
      stageLabel: 'Thẻ thời tiết hoạt cảnh pixel sống động',
      cityDefault: 'Đà Lạt',
      sunny: 'Nắng đẹp',
      rain: 'Mưa rào',
      night: 'Đêm sao',
      snow: 'Tuyết rơi',
      humidity: 'Độ ẩm',
      wind: 'Gió',
      hint: 'Chuyển đổi 4 khung cảnh thời tiết pixel 16-bit phủ hạt Bayer ở độ phân giải 160x90',
    },
    en: {
      stageLabel: 'Animated pixel-art weather diorama card',
      cityDefault: 'Da Lat',
      sunny: 'Sunny',
      rain: 'Rain',
      night: 'Starry',
      snow: 'Snow',
      humidity: 'Humidity',
      wind: 'Wind',
      hint: 'Switch between four Bayer-dithered 160x90 pixel-art skies',
    },
  },
  'pixel-retro-controls': {
    vi: {
      stageLabel: 'Bộ thành phần giao diện pixel có thể tách rời',
      heading: 'Pixel UI Kit',
      levelPrefix: 'LV',
      claimBtn: '+20 XP',
      boostBtn: '+35 XP',
      clearBtn: '-20',
      resetBtn: 'Đặt lại',
      switchLabel: 'Âm bấm',
      switchOn: 'BẬT',
      switchOff: 'TẮT',
      compactLabel: 'Nút gọn',
      compactOn: 'SM',
      compactOff: 'MD',
      sfxOn: 'BẬT',
      sfxOff: 'TẮT',
      levelUpToast: 'LÊN CẤP!',
      hint: 'Dùng trực tiếp từng component riêng lẻ',
    },
    en: {
      stageLabel: 'Composable pixel UI primitive kit preview',
      heading: 'Pixel UI Kit',
      levelPrefix: 'LV',
      claimBtn: '+20 XP',
      boostBtn: '+35 XP',
      clearBtn: '-20',
      resetBtn: 'Reset',
      switchLabel: 'Sound cues',
      switchOn: 'ON',
      switchOff: 'OFF',
      compactLabel: 'Compact size',
      compactOn: 'SM',
      compactOff: 'MD',
      sfxOn: 'ON',
      sfxOff: 'OFF',
      levelUpToast: 'LEVEL UP!',
      hint: 'Import individual primitives directly',
    },
  },
  'pixel-slide-stream': {
    vi: {
      stageLabel:
        'Dải ảnh phong cảnh trượt từ phải sang trái với hiệu ứng tụ và tan hạt pixel ở hai mép',
      heading: 'Dải ảnh biên tập',
      pause: 'Tạm dừng',
      play: 'Chạy tiếp',
      speedSlow: '0.6x',
      speedNormal: '1.0x',
      speedFast: '1.5x',
      speedUnit: 'px/s',
      speedLabel: 'Tốc độ trượt',
      cardAmberRidgeTitle: 'Thung lũng băng',
      cardAmberRidgeSubtitle: 'Núi tuyết nhìn xuống dòng sông băng',
      cardBlueHorizonTitle: 'Sóng bình minh',
      cardBlueHorizonSubtitle: 'Biển xanh ngọc vỗ bờ cát nắng',
      cardRoseCanyonTitle: 'Hẻm đá nắng',
      cardRoseCanyonSubtitle: 'Tia nắng xuyên khe đá sa thạch đỏ',
      cardJadeValleyTitle: 'Hoàng hôn thông',
      cardJadeValleySubtitle: 'Đỉnh núi rừng thông lúc chiều tà',
      cardVioletDunesTitle: 'Rừng sương mù',
      cardVioletDunesSubtitle: 'Đỉnh đồi thông chìm trong sương sớm',
    },
    en: {
      stageLabel:
        'Right-to-left landscape print strip with square pixel assembly and dissolve edges',
      heading: 'Editorial Prints',
      pause: 'Pause',
      play: 'Play',
      speedSlow: '0.6x',
      speedNormal: '1.0x',
      speedFast: '1.5x',
      speedUnit: 'px/s',
      speedLabel: 'Playback speed',
      cardAmberRidgeTitle: 'Glacial Valley',
      cardAmberRidgeSubtitle: 'Snowy peaks & braided river',
      cardBlueHorizonTitle: 'Golden Tide',
      cardBlueHorizonSubtitle: 'Turquoise surf on sand',
      cardRoseCanyonTitle: 'Sandstone Beam',
      cardRoseCanyonSubtitle: 'Red sandstone slot canyon',
      cardJadeValleyTitle: 'Alpine Dusk',
      cardJadeValleySubtitle: 'Alpine peak at sunset',
      cardVioletDunesTitle: 'Misty Pines',
      cardVioletDunesSubtitle: 'Evergreen ridge in fog',
    },
  },
}

export const GENERATED_WEB_META: Record<string, GeneratedWebMetaEntry> = {
  'rotary-knob': {
    name: 'Rotary Detent Knob',
    category: 'react-component',
    accessTier: 'pro',
    tags: ['dial', 'audio', 'knob', 'spring'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Núm suy giảm tiền khuếch đại bằng nhôm anodized gia công chính xác với vòng khía, vạch chia góc, kim chỉ đỏ son và 3 phím nhớ kênh.',
      en: 'Machined anodized aluminum preamp attenuator dial with knurled outer ring, calibrated radial tick scale, hairline vermilion pointer, and 3 channel memory keys.',
    },
    knobs: [
      {
        key: 'detents',
        label: {
          vi: 'Số khấc dừng cơ học',
          en: 'Mechanical detents',
        },
        type: 'range',
        min: 12,
        max: 36,
        step: 2,
        default: 24,
      },
      {
        key: 'knobSpring',
        label: {
          vi: 'Độ nảy lò xo núm',
          en: 'Knob spring stiffness',
        },
        type: 'range',
        min: 8,
        max: 24,
        step: 1,
        default: 16,
      },
    ],
    autoplay: {
      everyMs: 1850,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'horology-metal',
      anchor:
        'Machined Leica/B&O anodized aluminum preamp attenuator dial with knurled outer ring, calibrated radial tick marks, hairline vermilion pointer needle, and 3',
      previewTheme: 'dark',
      previewBg: '#161719',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#1e2024', '#f3f4f6', '#e85d2a', '#8c939e', '#2d3138'],
      surface:
        'brushed dark anodized aluminum chassis with concentric radial lathe sheen and recessed dial bezel',
      typography:
        'clean host-inherited sans labels with lining tabular numerals for detent readout',
      signatureDetail:
        'knurled metallic outer bezel ring with hairline vermilion indicator needle and 3 tactile channel memory buttons',
    },
  },
  'hold-to-confirm': {
    name: 'Hold-to-Confirm Detent',
    category: 'react-component',
    accessTier: 'free',
    tags: ['button', 'safety', 'audio', 'confirm'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Thẻ nút giữ xác nhận nền sáng tối giản với vòng tiến trình, quét màu tương phản và trạng thái xác nhận xanh lục.',
      en: 'Daylight-minimal hold-to-confirm card with circular progress ring, precision crimson fill sweep, early-release recoil, and emerald confirmation state.',
    },
    knobs: [
      {
        key: 'holdDuration',
        label: {
          vi: 'Thời gian giữ xác nhận (ms)',
          en: 'Hold duration (ms)',
        },
        type: 'range',
        min: 600,
        max: 2400,
        step: 100,
        default: 1200,
      },
    ],
    autoplay: {
      everyMs: 2200,
    },
    frame: {
      maxWidth: 'xl',
    },
    design: {
      archetype: 'daylight-minimal',
      anchor:
        'Stripe/Linear production destructive-action hold confirmation button card on crisp white paper with crimson fill sweep, progress ring, and confirmed reset state',
      previewTheme: 'light',
      previewBg: '#f2f3f5',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#ffffff', '#111827', '#dc2626', '#16a34a', '#e5e7eb'],
      surface:
        'crisp daylight white card with 1px architectural hairline border and subtle contact shadow',
      typography:
        'host-inherited sans-serif with lining tabular numerals for hold countdown progress',
      signatureDetail:
        'flat precision crimson hold-sweep button with integrated circular progress ring and crisp emerald confirmation state',
    },
  },
  'live-order-book': {
    name: 'Live Order Book',
    category: 'react-component',
    accessTier: 'pro',
    tags: ['stocks', 'orderbook', 'finance', 'trading'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Sổ lệnh giao dịch chuyên nghiệp với lưới kẻ mảnh, thanh độ sâu thanh khoản lũy kế mua bán, bộ chia spread trung tâm và chuyển bước giá.',
      en: 'Institutional exchange bid/ask order-book depth ladder on matte obsidian slate with 1px hairline grid, cumulative liquidity bars, centered spread divider, and tick-step switcher.',
    },
    knobs: [
      {
        key: 'tickMs',
        label: {
          vi: 'Nhịp cập nhật (ms)',
          en: 'Tick interval (ms)',
        },
        type: 'range',
        min: 250,
        max: 1200,
        step: 50,
        default: 550,
      },
      {
        key: 'levels',
        label: {
          vi: 'Số mức giá hiển thị',
          en: 'Visible depth levels',
        },
        type: 'range',
        min: 4,
        max: 8,
        step: 1,
        default: 6,
      },
    ],
    autoplay: {
      everyMs: 2800,
    },
    frame: {
      maxWidth: 'lg',
    },
    design: {
      archetype: 'pro-monolith',
      anchor:
        'Institutional exchange order-book depth ladder on matte obsidian slate with 1px hairline grid, bid emerald and ask coral cumulative depth bars, and clean',
      previewTheme: 'dark',
      previewBg: '#0c0f14',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#12161e', '#e6edf3', '#10b981', '#f43f5e', '#262d3a'],
      surface:
        'matte obsidian trading desk panel with crisp 1px hairline dividers and translucent emerald/coral cumulative depth bars',
      typography:
        'crisp host-inherited sans headers paired with lining tabular monospace price and size columns',
      signatureDetail:
        'razor-sharp cumulative bid/ask depth ladder with centered spread divider and compact pair/tick switcher',
    },
  },
  'spring-file-stack': {
    name: 'Spring File Stack',
    category: 'animation',
    accessTier: 'free',
    tags: ['stack', 'cards', 'spring', 'folder'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Xấp bìa hồ sơ lưu trữ có tai phân mục cắt khuôn, bung quạt lò xo khi rê chuột và vuốt ngang đổi tờ.',
      en: 'Archival tabbed filing folders that fan open on spring curves with pointer drag cycling and click-to-front.',
    },
    knobs: [
      {
        key: 'stackSpread',
        label: {
          vi: 'Độ xòe quạt thẻ',
          en: 'Card fan spread',
        },
        type: 'range',
        min: 6,
        max: 22,
        step: 1,
        default: 13,
      },
      {
        key: 'stackLift',
        label: {
          vi: 'Độ nâng tầng thẻ (px)',
          en: 'Deck lift (px)',
        },
        type: 'range',
        min: 10,
        max: 30,
        step: 2,
        default: 20,
      },
    ],
    autoplay: {
      everyMs: 1750,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'warm-paper',
      anchor:
        'Physical Japanese archival manila and linen tabbed filing folders stacked on a warm birch desk with kraft, linen-slate, ivory, and terracotta folder tabs',
      previewTheme: 'light',
      previewBg: '#eae4d8',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#f6f1e7', '#231f1b', '#c25934', '#5c6b73', '#d8cebd'],
      surface:
        'tactile archival manila, ivory, slate-linen, and terracotta card-stock folders with subtle paper grain and stacked contact shadows',
      typography:
        'clean host-inherited sans-serif with crisp folder tab labels and tabular archival dates',
      signatureDetail:
        'physical die-cut top folder index tabs fanning open on spring curves with pointer drag cycling',
    },
  },
  'sand-earth-globe': {
    name: '3D Sand Earth Globe',
    category: 'animation',
    accessTier: 'pro',
    tags: ['earth', 'globe', 'sand', '3d'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Quả địa cầu Trái Đất 3D bằng hạt cát thật, xoay quán tính và thổi cát bung 3D.',
      en: 'Full-bleed 3D particle Earth globe with golden coastlines, inertial orbit, and scatter reform.',
    },
    description: {
      vi: 'Dựng đường bờ biển các châu lục thật trên mặt cầu 3D từ hơn 1.800 hạt cát sáng trên nền trời đêm tràn viền. Kéo xoay 360 độ theo quán tính, xem tọa độ tâm cầu, đổi bảng màu chấm tròn hoặc thổi hạt bung 3D rồi tụ lại lục địa.',
      en: 'Plots true continental coastlines on an unframed 3D sphere using over 1,800 glowing sand particles with inertial orbit, live coordinates, corner palette dots, and 3D scatter reform.',
    },
    knobs: [
      {
        key: 'spinSpeed',
        label: {
          vi: 'Tốc độ tự xoay',
          en: 'Auto-spin speed',
        },
        type: 'range',
        min: 0,
        max: 60,
        step: 2,
        default: 18,
      },
      {
        key: 'grainSize',
        label: {
          vi: 'Kích thước hạt cát',
          en: 'Sand grain size',
        },
        type: 'range',
        min: 10,
        max: 30,
        step: 1,
        default: 18,
      },
    ],
    autoplay: {
      everyMs: 2600,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'generative-canvas',
      anchor:
        'Full-bleed celestial cartographic particle globe suspended in deep night space with golden coastline grains and floating minimal palette/disperse controls',
      previewTheme: 'dark',
      previewBg: '#0a0d12',
      previewBare: true,
      previewFullBleed: true,
      palette: ['#0a0d12', '#f5d07a', '#38bdf8', '#f4f4f5', '#1c2430'],
      surface:
        'edge-to-edge deep space particle canvas with crisp golden continental grain clusters and minimalist glass corner pills',
      typography: 'quiet host-inherited sans-serif labels with tabular coordinates',
      signatureDetail:
        'unframed full-bleed 3D rotating particle earth with floating corner palette dots and disperse trigger',
    },
  },
  'glyph-morph-cube': {
    name: 'Glyph Morph 3D Cube',
    category: 'animation',
    accessTier: 'pro',
    tags: ['cube', 'matrix', 'glyph', 'hover'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Khối lập phương 3D ma trận chấm trên nền giấy phấn ấm, rê chuột biến thành ký tự hoặc chữ số nổi đỏ son.',
      en: 'Stationary isometric 3D dot-matrix cube on warm chalk stock that morphs into vermilion-lit glyphs on hover.',
    },
    description: {
      vi: 'Khối lập phương isometric dựng từ lưới chấm mực đen tương phản cao trên cả 3 mặt. Rê trỏ chuột để mở vùng biến hình từ chấm sang ký tự (#@%*), chữ số (0-9) hoặc nhị phân (01) kèm điểm nhấn đỏ son.',
      en: 'Isometric 3D cube built from a calibrated ink-black dot lattice across three shaded faces. Hovering morphs dots into symbols (#@%*), digits (0-9), or binary (01) with a vermilion cursor highlight.',
    },
    knobs: [
      {
        key: 'morphRadius',
        label: {
          vi: 'Bán kính biến hình (px)',
          en: 'Morph radius (px)',
        },
        type: 'range',
        min: 40,
        max: 140,
        step: 4,
        default: 86,
      },
      {
        key: 'density',
        label: {
          vi: 'Mật độ chấm ma trận',
          en: 'Matrix dot density',
        },
        type: 'range',
        min: 7,
        max: 15,
        step: 1,
        default: 11,
      },
    ],
    autoplay: {
      everyMs: 110,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'swiss-editorial',
      anchor:
        'Swiss kinetic typography exhibition poster on warm chalk stock with ink-black isometric dot-to-glyph matrix and vermilion cursor morph highlight',
      previewTheme: 'light',
      previewBg: '#f1efe9',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#faf9f5', '#141413', '#d9381e', '#d6d2c8', '#57534e'],
      surface:
        'warm chalk exhibition poster board with razor 1px hairline border and flat architectural framing',
      typography:
        'crisp host-inherited sans labels paired with clean tabular monospace matrix glyphs',
      signatureDetail:
        'ink-black isometric 3D dot matrix morphing smoothly into typographic glyphs with vermilion cursor reveal highlight',
    },
  },
  'still-pond-ripple': {
    name: 'Still Pond Water Ripple',
    category: 'animation',
    accessTier: 'pro',
    tags: ['water', 'ripple', 'physics', 'refraction'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Mặt hồ đá Nhật tràn viền với sóng nước giao thoa, khúc xạ đáy sỏi và nút bật mưa nổi.',
      en: 'Full-bleed Japanese reflection pool with optical caustic ripples over wet river pebbles and a floating rain toggle.',
    },
    description: {
      vi: 'Bề mặt nước mô phỏng phương trình sóng 2D tràn viền trên nền đá sỏi sông ướt. Chạm hoặc vuốt để tạo vòng sóng khúc xạ cùng ánh sáng giao thoa, tự nghỉ về mức tối ưu khi mặt hồ phẳng lặng.',
      en: 'Edge-to-edge 2D height-field water over wet dark river pebbles. Tap or drag to cast refracted ripples and specular caustics, settling to idle when calm.',
    },
    knobs: [
      {
        key: 'damping',
        label: {
          vi: 'Độ dịu sóng nước',
          en: 'Wave damping',
        },
        type: 'range',
        min: 90,
        max: 99,
        step: 1,
        default: 97,
      },
      {
        key: 'refraction',
        label: {
          vi: 'Độ khúc xạ đáy hồ',
          en: 'Riverbed refraction',
        },
        type: 'range',
        min: 8,
        max: 32,
        step: 2,
        default: 18,
      },
    ],
    autoplay: {
      everyMs: 1250,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'optical-glass',
      anchor:
        'Full-bleed Japanese stone-garden reflection pool over wet dark river pebbles with optical caustic ripples and subtle rain toggle',
      previewTheme: 'dark',
      previewBg: '#0d1417',
      previewBare: true,
      previewFullBleed: true,
      palette: ['#0d1417', '#67e8f9', '#1e3a44', '#cbd5e1', '#142228'],
      surface:
        'edge-to-edge submerged river-pebble pool canvas with optical specular caustic shimmer and translucent floating corner pill',
      typography:
        'quiet host-inherited sans-serif micro-label for floating rain and pulse controls',
      signatureDetail:
        'full-bleed interactive water height-field refraction with subtle floating translucent rain toggle',
    },
  },
  'fluid-ink-ribbon': {
    name: 'Fluid Ink Ribbon',
    category: 'animation',
    accessTier: 'pro',
    tags: ['shader', 'fluid', 'ink', 'webgl'],
    latestVersion: '1.0.0',
    summary: {
      vi: 'Dải mực màu lụa trôi nổi trong nước sâu bằng shader WebGL2 tương tác mượt theo trỏ chuột.',
      en: 'Interactive floating silk fluid ink ribbon in deep water via GPU GLSL shader.',
    },
    description: {
      vi: 'Hiệu ứng nền mực lỏng chuyển động kiểu lụa xanh Cobalt trong nước tối bằng GLSL domain-warped shader (kèm fallback Canvas2D). Rê chuột hoặc bơm áp suất để khuấy các dải mực uốn lượn tự nhiên.',
      en: 'GPU GLSL domain-warped shader (with Canvas2D fallback) rendering floating cobalt silk ink suspended in dark water. Glide or inject pressure to swirl organic ink ribbons.',
    },
    knobs: [
      {
        key: 'flowSpeed',
        label: {
          vi: 'Tốc độ dòng mực',
          en: 'Ink flow speed',
        },
        type: 'range',
        min: 10,
        max: 100,
        step: 2,
        default: 42,
      },
      {
        key: 'swirl',
        label: {
          vi: 'Độ xoáy lụa mực',
          en: 'Ribbon swirl',
        },
        type: 'range',
        min: 20,
        max: 100,
        step: 2,
        default: 62,
      },
    ],
    autoplay: {
      everyMs: 2400,
    },
    frame: {
      maxWidth: '2xl',
    },
  },
  'mono-color-curtain': {
    name: 'Mono Color Curtain',
    category: 'animation',
    accessTier: 'free',
    tags: ['compare', 'curtain', 'editorial', 'photo'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Khung mat bảo tàng so sánh mượt giữa bản in đơn sắc tương phản cao và ảnh màu gốc qua thanh chia đồng.',
      en: 'Archival gallery mat with a brass-trimmed scrub divider comparing monochrome and color proofs smoothly.',
    },
    knobs: [
      {
        key: 'curtainPos',
        label: {
          vi: 'Vị trí màn kéo (%)',
          en: 'Curtain position (%)',
        },
        type: 'range',
        min: 10,
        max: 90,
        step: 2,
        default: 50,
      },
      {
        key: 'contrast',
        label: {
          vi: 'Tương phản trắng đen',
          en: 'B&W contrast',
        },
        type: 'range',
        min: 95,
        max: 145,
        step: 5,
        default: 116,
      },
    ],
    autoplay: {
      everyMs: 1800,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'photo-editorial',
      anchor:
        'Fine-art darkroom print comparison mat on warm gallery board with brass-trimmed scrub handle splitting monochrome and color proofs',
      previewTheme: 'light',
      previewBg: '#f5f2eb',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#fcfbf8', '#18181b', '#b45309', '#e2ddd3', '#71717a'],
      surface:
        'warm archival museum mat frame with 1px hairline bevel and crisp brass vertical scrub divider',
      typography:
        'clean host-inherited sans-serif proof labels with lining tabular percentage readout',
      signatureDetail:
        'slim warm-brass hairline comparison curtain handle splitting high-contrast monochrome and color proofs with 15/50/85% snap stops',
    },
  },
  'kinetic-otp-vault': {
    name: 'Kinetic OTP Vault',
    category: 'react-component',
    accessTier: 'free',
    tags: ['otp', 'auth', 'passcode', 'input'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Hộp thoại xác thực hai lớp nền sáng với 6 ô chữ số thẳng hàng, viền focus xanh ngọc, hiệu ứng mở khóa và quét xóa khi sai mã.',
      en: 'Daylight two-factor verification dialog with six lining tabular digit cells, teal focus ring, wave-lift unlock chime, and inline mismatch clear sweep.',
    },
    knobs: [
      {
        key: 'vaultSpeed',
        label: {
          vi: 'Nhịp hiệu ứng mở khóa',
          en: 'Unlock cadence',
        },
        type: 'range',
        min: 60,
        max: 150,
        step: 10,
        default: 100,
      },
    ],
    autoplay: {
      everyMs: 2200,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'daylight-minimal',
      anchor:
        'Production two-factor verification dialog on pure white surface with crisp lining tabular 6-digit inputs and clear inline verification feedback',
      previewTheme: 'light',
      previewBg: '#eef1f6',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#ffffff', '#0f172a', '#0d9488', '#dc2626', '#cbd5e1'],
      surface:
        'clean daylight white verification sheet with 1px architectural borders and soft layered elevation',
      typography:
        'host-inherited sans-serif throughout with lining tabular numerals inside the 6-digit cells',
      signatureDetail:
        'crisp teal focus ring across six individual digit cells with wave-lift unlock chime and inline clear/error sweep',
    },
  },
  'tactile-controls': {
    name: 'Tactile Switch Studio',
    category: 'react-component',
    accessTier: 'free',
    tags: ['switch', 'toggle', 'rocker', 'micro-ui'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Bảng công tắc cơ khí nhôm xước với bốn công tắc độc lập có thể import riêng lẻ: trượt Braun, bập bênh I/O, gạt Sáng/Tối và cầu dao chốt.',
      en: 'Brushed anodized aluminum instrument panel housing four independently importable mechanical switches with controlled and uncontrolled APIs.',
    },
    knobs: [
      {
        key: 'switchBounce',
        label: {
          vi: 'Độ nảy công tắc (%)',
          en: 'Switch spring bounce (%)',
        },
        type: 'range',
        min: 0,
        max: 30,
        step: 2,
        default: 16,
      },
    ],
    autoplay: {
      everyMs: 1200,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'industrial-hardware',
      anchor:
        'Dieter Rams / Braun SK-4 brushed anodized light-aluminum instrument panel with four real standalone mechanical switches',
      previewTheme: 'light',
      previewBg: '#e7e5e0',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#f2f0eb', '#1c1b19', '#d95d24', '#15803d', '#c8c4bc'],
      surface:
        'matte light anodized aluminum instrument plate with machined switch wells, contact shadows, and directional specular edges',
      typography:
        'clean host-inherited sans-serif instrument legends with crisp tabular state labels',
      signatureDetail:
        'four individually importable mechanical switch primitives with authentic hardware detents and controlled/uncontrolled APIs',
    },
  },
  'sculpted-buttons': {
    name: 'Sculpted Button Studio',
    category: 'react-component',
    accessTier: 'free',
    tags: ['button', 'magnetic', 'micro-ui', 'cnc'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Bảng mẫu 6 nút bấm tương tác có thể import riêng lẻ: phím lún cơ, hút từ tính, viền sáng, mực loang, trạng thái bất đồng bộ và cuộn chữ.',
      en: 'Architectural specimen sheet of six individually importable tactile buttons: CNC press, magnetic pull, spotlight rim, ink ripple, async status, and shutter roll.',
    },
    knobs: [
      {
        key: 'magnetic',
        label: {
          vi: 'Lực hút từ tính (px)',
          en: 'Magnetic pull (px)',
        },
        type: 'range',
        min: 4,
        max: 18,
        step: 1,
        default: 10,
      },
      {
        key: 'travel',
        label: {
          vi: 'Độ lún phím CNC (px)',
          en: 'CNC press travel (px)',
        },
        type: 'range',
        min: 2,
        max: 6,
        step: 1,
        default: 4,
      },
    ],
    autoplay: {
      everyMs: 1650,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'neo-brutalist',
      anchor:
        'Crisp architectural print specimen sheet on warm archival white displaying six individually reusable tactile studio buttons',
      previewTheme: 'light',
      previewBg: '#f4f1ea',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#ffffff', '#141413', '#2563eb', '#ea580c', '#16a34a'],
      surface:
        'warm archival white specimen sheet with sharp 2px ink borders and flat offset contact shadows',
      typography: 'crisp host-inherited sans-serif labels with tabular micro-captions',
      signatureDetail:
        'six individually importable tactile buttons arranged in a crisp 2x3 specimen grid with zero decorative chrome',
    },
  },
  'vietqr-transfer-pad': {
    name: 'QR Transfer Keypad',
    category: 'react-component',
    accessTier: 'free',
    tags: ['banking', 'vietqr', 'transfer', 'fintech'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Bàn phím chuyển khoản số gọn sạch chuẩn fintech với nội dung chuyển khoản và mã VietQR / NAPAS 247 thật có thể quét được.',
      en: 'Clean fintech transfer keypad with optional transfer note and real scannable EMVCo / NAPAS 247 VietQR encoding.',
    },
    knobs: [
      {
        key: 'initialAmount',
        label: {
          vi: 'Số tiền khởi tạo (VND)',
          en: 'Initial amount (VND)',
        },
        type: 'range',
        min: 100000,
        max: 5000000,
        step: 100000,
        default: 500000,
      },
      {
        key: 'accentTone',
        label: {
          vi: 'Tông màu chủ đạo',
          en: 'Accent tone',
        },
        type: 'enum',
        options: [
          {
            value: 'emerald',
            label: {
              vi: 'Xanh ngọc ngân hàng',
              en: 'Emerald',
            },
          },
          {
            value: 'cobalt',
            label: {
              vi: 'Xanh Cobalt',
              en: 'Cobalt',
            },
          },
          {
            value: 'vermilion',
            label: {
              vi: 'Đỏ Crimson',
              en: 'Crimson',
            },
          },
        ],
        default: 'emerald',
      },
    ],
    autoplay: {
      everyMs: 2600,
    },
    frame: {
      maxWidth: 'lg',
    },
    design: {
      archetype: 'daylight-minimal',
      anchor:
        'Modern instant bank transfer sheet (Wise / Revolut / MoMo) with clean host sans numerals and scannable VietQR',
      previewTheme: 'light',
      previewBg: '#eef1f4',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#ffffff', '#f4f6f8', '#047857', '#101828'],
      surface:
        'crisp white rounded card with hairline borders, segmented pill switch, and soft layered elevation',
      typography: 'host sans-serif with tight lining tabular numerals for amounts and keypad',
      signatureDetail:
        'real zero-dependency EMVCo/NAPAS 247 VietQR (CRC16-CCITT + ISO/IEC 18004 QR) with live note binding and SVG export',
    },
  },
  'balance-vault-card': {
    name: 'Spending Ledger Card',
    category: 'react-component',
    accessTier: 'free',
    tags: ['banking', 'balance', 'spending', 'fintech'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Bảng sao kê số dư ngân hàng đa tài khoản theo phong cách sổ cái Thụy Sĩ với hiệu ứng ẩn/hiện số dư và thanh phân bổ chi tiêu lọc giao dịch trực tiếp.',
      en: 'Swiss editorial private-bank account ledger sheet with scramble privacy masking and an interactive category spending bar filtering activity rows.',
    },
    knobs: [
      {
        key: 'scrambleMs',
        label: {
          vi: 'Thời gian giải mã số (ms)',
          en: 'Balance scramble duration (ms)',
        },
        type: 'range',
        min: 80,
        max: 600,
        step: 20,
        default: 280,
      },
    ],
    autoplay: {
      everyMs: 2800,
    },
    frame: {
      maxWidth: 'xl',
    },
    design: {
      archetype: 'swiss-editorial',
      anchor:
        'Swiss private-bank account ledger sheet on crisp white paper with 1px hairline rules, forest-teal/cobalt/ochre/terracotta spending allocation, and scramble',
      previewTheme: 'light',
      previewBg: '#f4f3ef',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#ffffff', '#111315', '#0f766e', '#d97706', '#e5e3dc'],
      surface:
        'crisp Swiss white ledger sheet with 1px hairline rules, quiet flat category allocation bar, and clean row separators',
      typography:
        'host-inherited sans-serif throughout with lining tabular numerals for balances, percentages, and transaction amounts',
      signatureDetail:
        'hairline-divided account switcher and interactive spending bar in teal, cobalt, ochre, and terracotta filtering ledger activity',
    },
  },
  'manga-spread-reader': {
    name: 'Comic Page Flip',
    category: 'animation',
    accessTier: 'free',
    tags: ['manga', 'comic', 'reader', '3d'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Trình đọc truyện tranh mở 2 trang đôi với ảnh mực đen trắng thật, lật tờ giấy 3D qua gáy sách và 3 chế độ ánh sáng giấy.',
      en: 'Double-page manga reader on a warm walnut desk with real inked spreads, 3D spine leaf flip, corner drag, and paper lighting modes.',
    },
    knobs: [
      {
        key: 'turnDurationMs',
        label: {
          vi: 'Tốc độ lật trang (ms)',
          en: 'Page turn duration (ms)',
        },
        type: 'range',
        min: 220,
        max: 760,
        step: 20,
        default: 420,
      },
      {
        key: 'paperTone',
        label: {
          vi: 'Ánh sáng trang đọc',
          en: 'Paper lighting',
        },
        type: 'enum',
        options: [
          {
            value: 'dark',
            label: {
              vi: 'Tối ban đêm',
              en: 'Night Dark',
            },
          },
          {
            value: 'sepia',
            label: {
              vi: 'Giấy ngà Sepia',
              en: 'Warm Sepia',
            },
          },
          {
            value: 'crisp',
            label: {
              vi: 'Trắng sáng',
              en: 'Crisp Light',
            },
          },
        ],
        default: 'dark',
      },
    ],
    autoplay: {
      everyMs: 2600,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'warm-paper',
      anchor:
        'Late-night Japanese tankobon open flat on a dark walnut reading desk with stacked cream page edges, inked halftone spreads, and crimson cloth trim',
      previewTheme: 'dark',
      previewBg: '#191715',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#1f1c19', '#f4eedf', '#c8372d', '#35302a', '#b0a79a'],
      surface:
        'warm walnut reading desk framing stacked cream paper edges, center spine crease, and ink-multiplied monochrome pages',
      typography:
        'clean host-inherited sans-serif with tabular numerals for folio numbers and spread counters',
      signatureDetail:
        'two-sided 3D turning leaf anchored at the center spine with corner peel cue and subtle stacked page thickness',
    },
  },
  'manga-volume-shelf': {
    name: '3D Comic Bookshelf',
    category: 'animation',
    accessTier: 'free',
    tags: ['manga', 'comic', 'shelf', '3d'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Kệ bìa truyện tranh 3D phong cách hiệu sách với ảnh bìa minh họa thật, nếp gáy sách, bộ lọc tủ truyện và thanh đọc tiếp.',
      en: 'Bookstore-grade 3D manga tankobon shelf with illustrated covers, spine grooves, saved-title filters, and resume footer.',
    },
    knobs: [
      {
        key: 'tiltStrength',
        label: {
          vi: 'Độ nghiêng bìa 3D (độ)',
          en: '3D cover tilt (deg)',
        },
        type: 'range',
        min: 4,
        max: 20,
        step: 2,
        default: 12,
      },
    ],
    autoplay: {
      everyMs: 2400,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'photo-editorial',
      anchor:
        'Japanese Kinokuniya bookstore tankobon display shelf on warm birch paper with laminated 2:3 book covers, spine grooves, and vermilion ribbon tabs',
      previewTheme: 'light',
      previewBg: '#efeae1',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#faf7f1', '#1a1816', '#c8372d', '#dfd8cc', '#645e55'],
      surface:
        'warm birch paper shelf with subtle wooden ledge, laminated 2:3 covers, physical spine creases, and stacked cream page edges',
      typography:
        'clean host-inherited sans-serif with tabular numerals for chapter tags and progress percentages',
      signatureDetail:
        'laminated 2:3 book volumes with physical right-edge paper thickness, pointer glare tilt, and vermilion bookmark ribbons',
    },
  },
  'tactile-volume-slider': {
    name: 'Tactile Volume Slider',
    category: 'tool',
    accessTier: 'free',
    tags: ['audio', 'volume', 'slider', 'tactile'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Bộ giảm âm kiểm âm bằng nhôm phay xước tông bạc ấm với dải LED dB chia vạch xanh lục sang đỏ thẫm, phím tắt tiếng/tối đa và âm tham chiếu tùy chọn.',
      en: 'Matte warm-silver aluminum studio monitor attenuator with a graduated dB LED ladder, tactile mute and max keys, tabular readout, and optional reference tone.',
    },
    knobs: [
      {
        key: 'defaultValue',
        label: {
          vi: 'Âm lượng khởi tạo (%)',
          en: 'Initial volume (%)',
        },
        type: 'range',
        min: 0,
        max: 100,
        step: 2,
        default: 64,
      },
      {
        key: 'barCount',
        label: {
          vi: 'Số cột đo âm lượng',
          en: 'Meter bar count',
        },
        type: 'range',
        min: 16,
        max: 32,
        step: 2,
        default: 24,
      },
    ],
    autoplay: {
      everyMs: 2200,
    },
    frame: {
      maxWidth: 'xl',
    },
    design: {
      archetype: 'industrial-hardware',
      anchor:
        'Dieter Rams / Teenage Engineering matte warm-silver aluminum studio monitor attenuator with recessed charcoal dB LED ladder and machined mute/max keys',
      previewTheme: 'light',
      previewBg: '#e8e6e1',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#f4f2ed', '#1b1c1e', '#16a34a', '#d97706', '#dc2626'],
      surface:
        'warm matte silver anodized aluminum face plate with recessed dark acoustic LED ladder and crisp machined buttons',
      typography: 'host-inherited sans-serif paired with lining tabular percentage and dB readouts',
      signatureDetail:
        'graduated emerald-to-amber-to-crimson dB LED meter track with elastic edge stretch and tactile mute/max keys',
    },
  },
  'studio-eq-mixer': {
    name: 'Studio EQ Mixer',
    category: 'tool',
    accessTier: 'pro',
    tags: ['audio', 'equalizer', 'mixer', 'studio'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Bộ chỉnh âm tham số phòng thu 5 dải tần (60Hz–16kHz) với bộ lọc BiquadFilterNode thật, đường cong đáp tuyến hiệu chuẩn và 5 preset.',
      en: '5-band parametric studio equalizer (60Hz to 16kHz) with live BiquadFilterNode shaping, calibrated frequency response curve, and studio presets.',
    },
    knobs: [
      {
        key: 'qFactor',
        label: {
          vi: 'Độ sắc nét bộ lọc (Q)',
          en: 'Filter resonance (Q)',
        },
        type: 'range',
        min: 0.5,
        max: 3,
        step: 0.1,
        default: 1.1,
      },
      {
        key: 'defaultPreset',
        label: {
          vi: 'Preset khởi tạo',
          en: 'Initial EQ preset',
        },
        type: 'enum',
        options: [
          {
            value: 'flat',
            label: {
              vi: 'Cân bằng (Flat)',
              en: 'Flat',
            },
          },
          {
            value: 'bass',
            label: {
              vi: 'Tăng Bass',
              en: 'Bass',
            },
          },
          {
            value: 'vocal',
            label: {
              vi: 'Giọng hát (Vocal)',
              en: 'Vocal',
            },
          },
          {
            value: 'lofi',
            label: {
              vi: 'Lo-Fi ấm',
              en: 'Lo-Fi',
            },
          },
          {
            value: 'club',
            label: {
              vi: 'Sôi động (Club)',
              en: 'Club',
            },
          },
        ],
        default: 'flat',
      },
    ],
    autoplay: {
      everyMs: 2200,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'pro-monolith',
      anchor:
        'SSL / mastering console 5-band parametric EQ rack module on matte obsidian aluminum with calibrated dB scale, recessed fader slots, and emerald frequency curve',
      previewTheme: 'dark',
      previewBg: '#121417',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#181b20', '#eef1f5', '#10b981', '#f59e0b', '#2a3039'],
      surface:
        'matte obsidian aluminum rack faceplate with crisp 1px calibrated dB gridlines, recessed fader tracks, and machined caps',
      typography:
        'clean host-inherited sans labels with lining tabular dB and Hz frequency readouts',
      signatureDetail:
        'live emerald frequency response curve above five mechanical calibrated -12/+12 dB fader columns with subtle studio presets',
    },
  },
  'spectrum-audio-player': {
    name: 'Audio Spectrum Player',
    category: 'react-component',
    accessTier: 'free',
    tags: ['audio', 'music', 'visualizer', 'spectrum'],
    latestVersion: '1.2.0',
    summary: {
      vi: 'Bộ giải mã Hi-Fi để bàn bằng titan phay xước với dải quang phổ 24 cột hổ phách ấm, đỉnh giữ trọng lực và cụm phím điều khiển chính xác.',
      en: 'Brushed titanium desktop Hi-Fi audio player with a 24-band warm amber phosphor spectrum analyzer, gravity peak-hold caps, and machined transport controls.',
    },
    knobs: [
      {
        key: 'barCount',
        label: {
          vi: 'Số cột quang phổ',
          en: 'Spectrum bar count',
        },
        type: 'range',
        min: 14,
        max: 32,
        step: 2,
        default: 24,
      },
      {
        key: 'palette',
        label: {
          vi: 'Tông đèn quang phổ',
          en: 'Phosphor palette',
        },
        type: 'enum',
        options: [
          {
            value: 'amber',
            label: {
              vi: 'Hổ phách',
              en: 'Champagne Amber',
            },
          },
          {
            value: 'emerald',
            label: {
              vi: 'Xanh ngọc',
              en: 'Phosphor Emerald',
            },
          },
          {
            value: 'sunset',
            label: {
              vi: 'Đồng ấm',
              en: 'Warm Copper',
            },
          },
        ],
        default: 'amber',
      },
    ],
    autoplay: {
      everyMs: 450,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'horology-metal',
      anchor:
        'Brushed titanium desktop Hi-Fi DAC & spectrum analyzer with warm champagne-amber phosphor peak meters and hairline machined transport controls',
      previewTheme: 'dark',
      previewBg: '#141518',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#1c1e22', '#f4f1ea', '#d99b38', '#10b981', '#2f333b'],
      surface:
        'brushed gunmetal titanium Hi-Fi deck with dark recessed meter glass, subtle grain sheen, and machined transport keys',
      typography:
        'clean host-inherited sans-serif track metadata paired with lining tabular elapsed time',
      signatureDetail:
        '24-band champagne-amber phosphor spectrum analyzer with gravity-falling peak caps and precision playback controls',
    },
  },
  'pixel-dissolve-reveal': {
    name: 'Pixel Dissolve Reveal',
    category: 'animation',
    accessTier: 'pro',
    tags: ['pixel', 'photo', 'gallery', 'transition'],
    latestVersion: '1.1.0',
    summary: {
      vi: 'Hiệu ứng chuyển ảnh vỡ thành lưới ô pixel vuông sắc nét kèm cọ pixel hóa vùng ảnh theo trỏ chuột.',
      en: 'Quantized square-pixel mosaic dissolve between real photographs with a live pointer pixel-lens brush.',
    },
    knobs: [
      {
        key: 'pixelSize',
        label: {
          vi: 'Cỡ ô pixel tối đa (px)',
          en: 'Max pixel block size (px)',
        },
        type: 'range',
        min: 8,
        max: 32,
        step: 2,
        default: 18,
      },
      {
        key: 'durationMs',
        label: {
          vi: 'Thời lượng tan rã (ms)',
          en: 'Dissolve duration (ms)',
        },
        type: 'range',
        min: 320,
        max: 1200,
        step: 40,
        default: 680,
      },
    ],
    autoplay: {
      everyMs: 3200,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'photo-editorial',
      anchor:
        'Contemporary photo gallery print frame on warm archival cotton board displaying real landscape photographs with crisp pixel-dissolve transitions',
      previewTheme: 'light',
      previewBg: '#f0ede6',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#faf8f4', '#18181b', '#0f766e', '#dfd9ce', '#646058'],
      surface:
        'warm archival cotton gallery print mat with 1px hairline border and subtle ambient depth',
      typography:
        'clean host-inherited sans-serif photo titles and captions with lining tabular slide counter',
      signatureDetail:
        'crisp square pixel-dissolve photo transitions framed inside a sunlit museum print border',
    },
    showcase: {
      layout: 'editorial-magazine',
      mockDomain: 'ateliersora.co/editions',
      brand: 'Atelier Sora',
      accent: '#0f766e',
      copy: {
        vi: {
          kicker: 'Ấn phẩm ảnh phong cảnh',
          title: 'Ba bức ảnh phong cảnh chuyển cảnh bằng lưới ô pixel vuông',
          subtitle:
            'Chuyển giữa bờ biển nắng sớm, hồ thông hoàng hôn và thung lũng sông băng tuyết phủ.',
          nav: ['Bộ ảnh', 'Ấn phẩm', 'Triển lãm'],
          ctaPrimary: 'Đặt bản in',
          ctaSecondary: 'Xem danh mục',
          highlights: ['Bờ biển bình minh', 'Hoàng hôn rừng thông', 'Thung lũng núi tuyết'],
        },
        en: {
          kicker: 'Landscape edition',
          title: 'Three landscape plates revealed through crisp square pixels',
          subtitle:
            'Move between coastal surf, alpine dusk, and a braided glacial valley with quantized dissolves.',
          nav: ['Series', 'Editions', 'Exhibition'],
          ctaPrimary: 'Order print',
          ctaSecondary: 'View index',
          highlights: ['Golden tide shore', 'Alpine pine dusk', 'Glacial valley ridge'],
        },
      },
    },
  },
  'pixel-ripple-grid': {
    name: 'Pixel Ripple Grid',
    category: 'animation',
    accessTier: 'free',
    tags: ['pixel', 'background', 'grid', 'interactive'],
    latestVersion: '1.1.0',
    summary: {
      vi: 'Lưới nền pixel phát sáng theo sóng ô vuông Manhattan 8-bit khi rê và bấm chuột, tự ngủ 0% CPU lúc đứng yên.',
      en: 'Interactive full-bleed 8-bit Manhattan square-wave pixel grid with quantized brightness steps and 0% idle CPU.',
    },
    knobs: [
      {
        key: 'cellSize',
        label: {
          vi: 'Cỡ ô lưới pixel (px)',
          en: 'Pixel cell size (px)',
        },
        type: 'range',
        min: 14,
        max: 32,
        step: 2,
        default: 20,
      },
      {
        key: 'waveSpeed',
        label: {
          vi: 'Tốc độ sóng lan truyền',
          en: 'Wave propagation speed',
        },
        type: 'range',
        min: 8,
        max: 28,
        step: 2,
        default: 16,
      },
    ],
    autoplay: {
      everyMs: 2200,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'generative-canvas',
      anchor:
        'Full-bleed 8-bit phosphor interactive pixel matrix canvas with minimal corner palette swatches and zero heavy card wrapper',
      previewTheme: 'dark',
      previewBg: '#0d1117',
      previewBare: true,
      previewFullBleed: true,
      palette: ['#0d1117', '#22c55e', '#f59e0b', '#38bdf8', '#1f2937'],
      surface:
        'edge-to-edge dark obsidian phosphor canvas with stepped Manhattan-distance square pixel ripples and quiet floating corner swatches',
      typography:
        'quiet host-inherited sans-serif micro-labels inside floating translucent swatch pill',
      signatureDetail:
        'full-bleed interactive square pixel wave grid sleeping at 0% CPU when idle with minimal floating palette dots',
    },
    showcase: {
      layout: 'full-bleed-hero',
      mockDomain: 'voxellab.gg',
      brand: 'Voxel Lab',
      accent: '#f97316',
      copy: {
        vi: {
          kicker: 'XƯỞNG GAME INDIE & SÁNG TẠO',
          title: 'Xây dựng thế giới 8-bit sống động trên nền web hiện đại',
          subtitle:
            'Voxel Lab thiết kế công cụ đồ họa pixel và sân chơi tương tác nhẹ mượt cho trình duyệt.',
          nav: ['Sản phẩm', 'Phòng lab', 'Cộng đồng'],
          ctaPrimary: 'Mở bản dựng thử',
          ctaSecondary: 'Xem kho dự án',
          highlights: [
            'Sóng pixel thời gian thực',
            'Nghỉ 0% CPU khi đứng yên',
            '4 bảng màu retro tùy chọn',
          ],
        },
        en: {
          kicker: 'INDIE GAME & INTERACTIVE STUDIO',
          title: 'Build living 8-bit worlds right inside the modern browser',
          subtitle:
            'Voxel Lab crafts playful pixel-art tools and tactile web playgrounds with zero bloat.',
          nav: ['Works', 'Playground', 'Community'],
          ctaPrimary: 'Launch sandbox',
          ctaSecondary: 'Browse archive',
          highlights: [
            'Realtime square-wave grid',
            '0% idle CPU at rest',
            '4 retro color palettes',
          ],
        },
      },
    },
  },
  'pixel-matrix-board': {
    name: 'Pixel Matrix Board',
    category: 'tool',
    accessTier: 'free',
    tags: ['pixel', 'typography', 'board', 'retro'],
    latestVersion: '1.1.0',
    summary: {
      vi: 'Bảng LED ma trận điểm ảnh 5x7 vỏ nhôm đúc kiểu ga tàu Nhật Bản, chữ chạy mượt, 4 màu đèn báo và thanh nhập thông điệp trực tiếp.',
      en: 'Extruded aluminum 5x7 LED dot-matrix station departure sign with smooth pixel-column scrolling, 4 phosphor colors, and a compact live message bar.',
    },
    knobs: [
      {
        key: 'scrollSpeed',
        label: {
          vi: 'Tốc độ chạy chữ (cột/giây)',
          en: 'Scroll speed (cols/sec)',
        },
        type: 'range',
        min: 4,
        max: 24,
        step: 2,
        default: 12,
      },
    ],
    autoplay: {
      everyMs: 3600,
    },
    frame: {
      maxWidth: '2xl',
    },
    design: {
      archetype: 'industrial-hardware',
      anchor:
        'Japanese train-station extruded dark-aluminum 5x7 amber LED dot-matrix departure sign with compact live message bar',
      previewTheme: 'dark',
      previewBg: '#18191b',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#202226', '#f59e0b', '#22c55e', '#ef4444', '#111214'],
      surface:
        'extruded dark anodized aluminum transit enclosure framing a recessed tinted acrylic LED lens with subtle pitch grid',
      typography:
        'crisp 5x7 dot-matrix LED bitmap display paired with clean host-inherited sans input controls',
      signatureDetail:
        'recessed station departure sign lens with warm amber default LEDs, smooth pixel-column scrolling, and tactile palette pips',
    },
    showcase: {
      layout: 'dev-docs-landing',
      mockDomain: 'status.ekisignal.jp',
      brand: 'Eki Signal',
      accent: '#f59e0b',
      copy: {
        vi: {
          kicker: 'Trạng thái tuyến tàu',
          title: 'Bảng LED báo giờ tàu và tình trạng vận hành',
          subtitle:
            'Hiển thị thông báo trực tiếp trên bảng ma trận điểm ảnh vỏ nhôm tương phản cao.',
          nav: ['Bảng giờ', 'Sự cố', 'Lịch sử'],
          ctaPrimary: 'Đăng ký nhận tin',
          ctaSecondary: 'Xem API',
          highlights: [
            'Hiển thị tức thời không cần ảnh ngoài',
            'Bốn màu bóng LED tiêu chuẩn',
            'Hỗ trợ tiếng Việt không dấu',
          ],
        },
        en: {
          kicker: 'Transit line status',
          title: 'Live platform departure and status ticker',
          subtitle:
            'Broadcast live schedule updates on a high-contrast extruded aluminum dot-matrix sign.',
          nav: ['Departures', 'Incidents', 'History'],
          ctaPrimary: 'Subscribe updates',
          ctaSecondary: 'Status API',
          highlights: [
            'Crisp 5x7 vector-free bitmap font',
            'Four transit LED phosphor colors',
            'Instant live message updates',
          ],
        },
      },
    },
  },
  'pixel-weather-diorama': {
    name: 'Pixel Weather Diorama',
    category: 'react-component',
    accessTier: 'pro',
    tags: ['pixel', 'card', 'weather', 'ambient'],
    latestVersion: '1.1.0',
    summary: {
      vi: 'Khung thời tiết để bàn bằng sứ trắng đặt hoạt cảnh pixel 16-bit 160x90 phủ hạt Bayer, số đo nhiệt độ rõ nét và 4 phím chuyển bầu trời.',
      en: 'Porcelain-white desk weather frame showcasing a crisp 160x90 Bayer-dithered 16-bit sky diorama with clean sans temperature readout and four tactile sky tabs.',
    },
    knobs: [
      {
        key: 'defaultWeather',
        label: {
          vi: 'Thời tiết mặc định',
          en: 'Default weather',
        },
        type: 'enum',
        options: [
          {
            value: 'sunny',
            label: {
              vi: 'Nắng đẹp',
              en: 'Sunny',
            },
          },
          {
            value: 'rain',
            label: {
              vi: 'Mưa rào',
              en: 'Rain',
            },
          },
          {
            value: 'night',
            label: {
              vi: 'Đêm sao',
              en: 'Starry night',
            },
          },
          {
            value: 'snow',
            label: {
              vi: 'Tuyết rơi',
              en: 'Snow',
            },
          },
        ],
        default: 'sunny',
      },
    ],
    autoplay: {
      everyMs: 3000,
    },
    frame: {
      maxWidth: 'xl',
    },
    design: {
      archetype: 'tactile-toy',
      anchor:
        'Porcelain-white desk weather frame showcasing a crisp 160x90 Bayer-dithered 16-bit sky diorama with clean sans temperature readout and 4 compact sky tabs',
      previewTheme: 'light',
      previewBg: '#e9eef2',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#ffffff', '#182026', '#0284c7', '#f59e0b', '#d8e0e6'],
      surface:
        'porcelain-white sculpted desk weather station frame with soft matte bevel, recessed pixel viewport, and tactile condition keys',
      typography:
        'clean host-inherited sans-serif city and weather labels with lining tabular temperature readout',
      signatureDetail:
        'crisp nearest-neighbor 160x90 Bayer-dithered animated diorama framed inside a clean daylight porcelain desk shell',
    },
    showcase: {
      layout: 'auth-checkout-split',
      mockDomain: 'tabiweather.jp/tokyo',
      brand: 'Tabi Weather',
      accent: '#0284c7',
      copy: {
        vi: {
          kicker: 'TABI WEATHER · LỊCH TRÌNH DU LỊCH',
          title: 'Thời tiết trực tiếp tại Tokyo',
          subtitle: 'Theo dõi bầu trời điểm dừng chân sắp tới trước giờ khởi hành.',
          nav: ['Hôm nay', '7 ngày', 'Điểm đến'],
          ctaPrimary: 'Lưu thành phố',
          ctaSecondary: 'Xem radar mưa',
          highlights: [
            'Cập nhật 4 trạng thái bầu trời',
            'Hiển thị sắc nét trên màn hình Retina',
            'Nhẹ mượt không cần ảnh GIF',
          ],
        },
        en: {
          kicker: 'TABI WEATHER · TRIP FORECAST',
          title: 'Live sky forecast in Tokyo',
          subtitle: 'Check current sky conditions at your next destination before boarding.',
          nav: ['Today', '7-Day', 'Cities'],
          ctaPrimary: 'Save city',
          ctaSecondary: 'Rain radar',
          highlights: [
            '4 live pixel skies',
            'Nearest-neighbor Retina crispness',
            'Zero external GIF assets',
          ],
        },
      },
    },
  },
  'pixel-retro-controls': {
    name: 'Pixel Retro Controls',
    category: 'react-component',
    accessTier: 'free',
    tags: ['pixel', 'button', 'switch', 'controls'],
    latestVersion: '1.1.0',
    summary: {
      vi: 'Bộ UI pixel có thể tách rời gồm PixelButton, PixelSwitch, PixelProgress và PixelBadge đầy đủ props chuẩn để cài vào app game hoặc gamification.',
      en: 'Composable 8-bit pixel UI primitive kit exporting PixelButton, PixelSwitch, PixelProgress, and PixelBadge with standard React props.',
    },
    knobs: [
      {
        key: 'initialXp',
        label: {
          vi: 'Điểm XP khởi đầu',
          en: 'Starting XP',
        },
        type: 'range',
        min: 0,
        max: 90,
        step: 10,
        default: 40,
      },
    ],
    autoplay: {
      everyMs: 2600,
    },
    frame: {
      maxWidth: 'xl',
    },
    design: {
      archetype: 'retro-lcd-eink',
      anchor:
        'Crisp 16-bit HUD UI primitive kit with stepped 2px pixel borders, beveled press states, segmented bars, and tactile switches',
      previewTheme: 'dark',
      previewBg: '#14161a',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#1a1d24', '#f4f4f5', '#22c55e', '#f59e0b', '#e11d48'],
      surface:
        'matte carbon pixel surface with crisp 2px ink borders, flat 0-blur offset shadows, and beveled press states',
      typography: 'tabular monospace labels and counters inherited from host theme',
      signatureDetail:
        'individually importable button, switch, segmented progress, and badge primitives without any decorative toy shell',
    },
    showcase: {
      layout: 'dev-docs-landing',
      mockDomain: 'app.questly.dev/daily',
      brand: 'Questly',
      accent: '#22c55e',
      copy: {
        vi: {
          kicker: 'QUESTLY / NHIỆM VỤ HẰNG NGÀY',
          title: 'Hoàn thành chuỗi bài học với bộ nút bấm pixel',
          subtitle:
            'Cài đặt và kết hợp trực tiếp PixelButton, PixelSwitch, PixelProgress và PixelBadge vào màn hình của bạn.',
          nav: ['Nhiệm vụ', 'Lộ trình', 'Bảng xếp hạng'],
          ctaPrimary: 'Tiếp tục bài học',
          ctaSecondary: 'Xem huy hiệu',
          highlights: [
            'Import riêng từng primitive',
            'Hỗ trợ controlled & uncontrolled',
            'Tương thích dark và light mode',
          ],
        },
        en: {
          kicker: 'QUESTLY / DAILY CODING QUESTS',
          title: 'Track lesson streaks with composable pixel controls',
          subtitle:
            'Import PixelButton, PixelSwitch, PixelProgress, and PixelBadge directly into your own screens.',
          nav: ['Quests', 'Paths', 'Leaderboard'],
          ctaPrimary: 'Continue lesson',
          ctaSecondary: 'View badges',
          highlights: [
            'Standalone primitive exports',
            'Controlled and uncontrolled API',
            'Dark and light theme tokens',
          ],
        },
      },
    },
  },
  'pixel-slide-stream': {
    name: 'Pixel Slide Stream',
    category: 'animation',
    accessTier: 'free',
    tags: ['pixel', 'marquee', 'gallery', 'transition'],
    latestVersion: '1.1.0',
    summary: {
      vi: 'Dải thẻ ảnh phong cảnh trượt liên tục từ phải sang trái: mỗi tấm ảnh tụ từ hạt pixel vuông ở mép phải, hiện sắc nét ở giữa rồi phân rã khi trượt sang trái.',
      en: 'Continuous right-to-left landscape print strip that materializes from crisp square pixels on entry and disperses into pixel particles on exit.',
    },
    knobs: [
      {
        key: 'pixelSize',
        label: {
          vi: 'Cỡ hạt pixel (px)',
          en: 'Pixel particle size (px)',
        },
        type: 'range',
        min: 5,
        max: 16,
        step: 1,
        default: 8,
      },
      {
        key: 'speed',
        label: {
          vi: 'Tốc độ trượt (px/giây)',
          en: 'Slide speed (px/sec)',
        },
        type: 'range',
        min: 24,
        max: 140,
        step: 8,
        default: 66,
      },
    ],
    autoplay: {
      everyMs: 3200,
    },
    frame: {
      maxWidth: 'xl',
    },
    design: {
      archetype: 'photo-editorial',
      anchor:
        'Sunlit editorial photography showcase strip with real landscape cards assembling from and dissolving into crisp square pixels',
      previewTheme: 'light',
      previewBg: '#f2efe9',
      previewBare: false,
      previewFullBleed: false,
      palette: ['#faf8f4', '#18181b', '#0f766e', '#e2dcd1', '#645f57'],
      surface:
        'sunlit warm gallery strip with 1px architectural borders, calm editorial typography, and crisp pixel-dissolve entry/exit edges',
      typography:
        'clean host-inherited sans-serif card titles and compact controls with lining tabular speed readout',
      signatureDetail:
        'continuous right-to-left landscape print strip materializing from crisp square pixels on entry and dispersing on exit',
    },
    showcase: {
      layout: 'editorial-magazine',
      mockDomain: 'fieldmonograph.co/prints',
      brand: 'Field Monograph',
      accent: '#0f766e',
      copy: {
        vi: {
          kicker: 'Tuyển tập ảnh in 2026',
          title: 'Dòng ảnh phong cảnh trưng bày liên tục',
          subtitle:
            'Mỗi bản in trượt nhẹ qua khung gallery, tụ từ hạt pixel vuông ở biên phải và tan dần khi rời mép trái.',
          nav: ['Bộ sưu tập', 'Tác giả', 'Triển lãm'],
          ctaPrimary: 'Xem toàn bộ bản in',
          ctaSecondary: 'Đặt bản lưu trữ',
          highlights: [
            'Lấy mẫu sắc tố trực tiếp từ ảnh chụp thật',
            'Giảm tốc êm khi rê chuột để ngắm chi tiết',
            'Chuyển động mượt mà trên bề mặt sáng và tối',
          ],
        },
        en: {
          kicker: '2026 Print Edition',
          title: 'A sunlit landscape reel in motion',
          subtitle:
            'Archival prints glide across a warm gallery window, coalescing from crisp square pixels on entry and dispersing on exit.',
          nav: ['Collection', 'Photographers', 'Exhibitions'],
          ctaPrimary: 'Browse full edition',
          ctaSecondary: 'Order archival prints',
          highlights: [
            'Samples live color directly from real photographs',
            'Eases slower on pointer hover for close inspection',
            'Balanced daylight and dark gallery surfaces',
          ],
        },
      },
    },
  },
}
