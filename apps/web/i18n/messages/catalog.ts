/** Catalog list, component cards and the details shown in the card popup. */
import { catalogCollectionsCopy } from './catalog-collections'
import { catalogTagsCopy } from './catalog-tags'
import { wave1CatalogCopy } from './craft/wave1-catalog'
import { favoritesCopy } from './favorites'

const vi = {
  ...favoritesCopy.vi,
  ...catalogTagsCopy.vi,
  ...catalogCollectionsCopy.vi,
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
  copyLink: 'Sao chép link',
  copyLinkLabel: (name: string) => `Sao chép link tới ${name}`,
  linkCopied: 'Đã sao chép',
  copyLinkFailed: 'Chưa sao chép được',
  byAuthor: (author: string) => `bởi ${author}`,
  details: 'Chi tiết',
  author: 'Tác giả',
  category: 'Danh mục',
  loadingList: 'Đang tải danh sách component…',
  revealTitle: (count: number) => `Còn ${count} component nữa`,
  revealProTitle: (count: number) => `Còn ${count} component Pro đang ẩn`,
  revealHint: 'Tải theo từng đợt để trang danh mục luôn mở nhanh và mượt.',
  revealProHint: 'Xem trước mọi component Pro trong Studio.',
  loadMore: (count: number) => `Xem thêm (+${count})`,
  loadMorePro: (count: number) => `Mở xem Pro (+${count})`,
  showAll: (total: number) => `Hiện tất cả (${total})`,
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
        'Biểu đồ cột chồng so sánh tỷ trọng từng nhóm theo thời gian. Bấm chú thích để ẩn nhóm, đổi giữa giá trị và tỷ lệ, đọc từng cột bằng chuột hoặc bàn phím.',
    },
    'glass-bubble': {
      summary: 'Di chuyển quả cầu để khúc xạ ảnh và tinh chỉnh hiệu ứng theo giao diện.',
      description:
        'Một quả cầu kính làm biến dạng vùng ảnh bên dưới khi được kéo. Đổi kích thước, độ khúc xạ và độ bo góc để phù hợp với ảnh sản phẩm hoặc portfolio.',
    },
    'vernier-ruler': {
      summary: 'Thước đo cơ học Thụy Sĩ với quán tính trượt, vạch Gaussian và chữ số lăn.',
      description:
        'Thước đo quang học mô phỏng vòng xoay ống kính bằng nhôm phay. Kéo ngang hoặc cuộn chuột để trượt theo đà quán tính kèm vạch phóng đại dưới kim đỏ và click cơ học 2ms.',
    },
    'vinyl-sleeve': {
      summary: 'Kệ đĩa than bìa giấy Bauhaus với đĩa trượt lên khi rê và cần kim cơ học.',
      description:
        'Lấy cảm hứng từ máy đĩa Braun của Dieter Rams: rê vào từng bìa giấy để kéo đĩa than trượt lên, bấm đặt lên mâm quay nhôm phay kèm cần kim xoay mượt.',
    },
    'paper-fold': {
      summary: 'Tờ giấy gấp ba nếp 3D có đổ bóng theo góc chiếu sáng khi kéo mép mở.',
      description:
        'Phiếu chi tiết bằng giấy ngà gấp ba nếp thật trên không gian 3D. Kéo trực tiếp mép dưới lên hoặc xuống để độ tối mặt giấy thay đổi theo góc gập thực tế.',
    },
    'command-vault': {
      summary: 'Thanh lệnh CLI giải mã tiền tố cơ học kèm nút giữ soi token bảo mật.',
      description:
        'Thanh cài lệnh cho lập trình viên với nền than chì tối giản: trượt gạch chân chuyển bun/pnpm/npm/yarn, giải mã riêng phần tiền tố lệnh và giữ nút để tạm gỡ mờ token.',
    },
    'split-flap': {
      summary: 'Bảng lật cơ học Solari có bản lề xẻ giữa, gõ chữ bất kỳ để lật từng lá.',
      description:
        'Bảng hiển thị trạng thái bằng các lá thép đen nhám xẻ đôi bản lề giữa. Chọn preset hoặc nhập dòng chữ bất kỳ để từng nửa lá trên lật 3D theo dây chuyền.',
    },
    'market-candle-chart': {
      summary: 'Biểu đồ nến chứng khoán OHLCV kèm đường MA7, soi crosshair và khớp lệnh live.',
      description:
        'Biểu đồ tài chính nền đen nhám trên Canvas Retina 2x: nến Nhật kèm cột khối lượng, rê chuột xem OHLCV và đổi khung 1D/1W/1M/1Y.',
    },
    'metallic-card': {
      summary: 'Thẻ ngân hàng Titanium & thẻ ID Studio nghiêng 3D bắt sáng kim loại, lật soi CVV.',
      description:
        'Thẻ kim loại 3D với lò xo quán tính và ánh phản chiếu theo góc nhìn. Chuyển đổi Titanium, thẻ ID Studio hoặc Private Gold, bấm lật 180 độ và giữ nút để soi CVV.',
    },
    ...wave1CatalogCopy.vi,
    'pixel-dissolve-reveal': {
      summary:
        'Hiệu ứng chuyển ảnh vỡ thành lưới ô pixel vuông sắc nét 60fps kèm cọ pixel hóa vùng ảnh theo trỏ chuột.',
      description:
        'Chuyển mượt giữa các bức ảnh thật qua sóng vỡ ô vuông pixel 60fps trên Canvas 2D kèm cọ pixel hóa cục bộ khi rê chuột.',
    },
    'pixel-ripple-grid': {
      summary:
        'Lưới nền pixel phát sáng theo sóng ô vuông Manhattan 8-bit khi rê và bấm chuột, tự ngủ 0% CPU lúc đứng yên.',
      description:
        'Lưới điểm ảnh phủ toàn khung phản hồi theo con trỏ với sóng vuông 8-bit phân 5 nấc sáng rời rạc và 4 bảng màu retro.',
    },
    'pixel-matrix-board': {
      summary:
        'Bảng hiển thị ma trận điểm ảnh LED 5x7 cổ điển hỗ trợ chạy chữ mượt, đổi 4 bảng màu phần cứng và gõ nội dung trực tiếp.',
      description:
        'Bảng LED 5x7 dựng bằng bộ font bitmap nhúng sẵn, hỗ trợ chạy chữ mượt theo cột pixel, 4 màu đèn phần cứng và chuẩn hóa tiếng Việt không dấu.',
    },
    'pixel-weather-diorama': {
      summary:
        'Thẻ thời tiết hoạt cảnh pixel 64x36 sắc nét với mây trôi, mưa rơi, tuyết và bầu trời sao chuyển đổi trực tiếp.',
      description:
        'Khung cảnh thời tiết pixel vẽ sắc nét theo chế độ nearest-neighbor với 4 bầu trời Nắng đẹp, Mưa rào, Đêm sao và Tuyết rơi.',
    },
    'pixel-retro-controls': {
      summary:
        'Bộ UI pixel có thể tách rời gồm PixelButton, PixelSwitch, PixelProgress và PixelBadge đầy đủ props chuẩn.',
      description:
        'Bộ primitive giao diện 8-bit gồm nút bấm vát cạnh, công tắc accessible, thanh tiến trình chia đốt và badge trạng thái với props chuẩn controlled/uncontrolled.',
    },
  } as Record<string, { summary: string; description: string }>,
}

const en: typeof vi = {
  ...favoritesCopy.en,
  ...catalogTagsCopy.en,
  ...catalogCollectionsCopy.en,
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
  copyLink: 'Copy link',
  copyLinkLabel: (name: string) => `Copy link to ${name}`,
  linkCopied: 'Copied',
  copyLinkFailed: 'Could not copy',
  byAuthor: (author: string) => `by ${author}`,
  details: 'Details',
  author: 'Author',
  category: 'Category',
  loadingList: 'Loading components…',
  revealTitle: (count: number) => `${count} more components`,
  revealProTitle: (count: number) => `${count} Pro components below`,
  revealHint: 'Loaded in small batches so the catalog stays fast and smooth.',
  revealProHint: 'Reveal and preview Pro components live in Studio.',
  loadMore: (count: number) => `Load more (+${count})`,
  loadMorePro: (count: number) => `Reveal Pro (+${count})`,
  showAll: (total: number) => `Show all (${total})`,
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
        'A stacked column chart that compares each group share over time. Toggle series from the legend, switch value and share, and read each column by mouse or keys.',
    },
    'glass-bubble': {
      summary: 'Drag a refractive glass orb over imagery and tune the lens to fit your layout.',
      description:
        'A draggable glass sphere that bends the scene underneath. Adjust sphere size, refraction bend, and corner radius to match product shots or portfolios.',
    },
    'vernier-ruler': {
      summary: 'Swiss mechanical dial with inertial glide, Gaussian ticks, and rolling digits.',
      description:
        'Brushed-aluminum optical scale inspired by camera focus rings. Drag or scroll with inertial momentum, Gaussian needle magnification, and an optional 2ms click.',
    },
    'vinyl-sleeve': {
      summary: 'Bauhaus vinyl sleeve shelf with hover disc slide and mechanical tonearm.',
      description:
        'Inspired by Dieter Rams Braun hardware: hover any sleeve to slide the grooved record upward, then click to drop it onto the aluminum platter with a pivoting tonearm.',
    },
    'paper-fold': {
      summary: 'Three-panel 3D folded paper sheet with angle-driven crease shading.',
      description:
        'An editorial ivory receipt folded across three real 3D panels. Drag the bottom edge up or down to scrub the fold while Lambertian crease shading tracks the angle live.',
    },
    'command-vault': {
      summary: 'Graphite CLI bar with mechanical prefix decode and hold-to-reveal token.',
      description:
        'A minimal developer command bar: slide between bun, pnpm, npm, and yarn while morphing only the prefix, copy with a crisp glint, and hold to unmask secrets safely.',
    },
    'split-flap': {
      summary: 'Solari mechanical split-flap board with hinged steel tiles and live input.',
      description:
        'Matte-steel split-hinged departure tiles that fold in 3D across intermediate wheel glyphs. Trigger status presets or type custom text to cascade the board live.',
    },
    'market-candle-chart': {
      summary:
        'OHLCV stock candlestick chart with MA7 overlay, crosshair scrubbing, and live ticks.',
      description:
        'Matte obsidian trading chart on 2x Retina Canvas: candles with volume bars, hover for OHLCV per session and switch 1D/1W/1M/1Y.',
    },
    'metallic-card': {
      summary: '3D titanium bank & studio ID card with spring tilt sheen and hold-to-reveal CVV.',
      description:
        'Physical 3D card switching between anodized Titanium, frosted Studio ID, and Private Gold. Move pointer for damped metallic sheen, click to flip 180°, and hold to inspect CVV.',
    },
    ...wave1CatalogCopy.en,
    'pixel-dissolve-reveal': {
      summary:
        '60fps quantized square-pixel mosaic dissolve between real photographs with a live pointer pixel-lens brush.',
      description:
        'Dissolves cleanly between real photographs through quantized square pixel blocks on Canvas 2D with an interactive pointer pixel brush.',
    },
    'pixel-ripple-grid': {
      summary:
        'Interactive full-bleed 8-bit Manhattan square-wave pixel grid with quantized brightness steps and 0% idle CPU.',
      description:
        'Full-bleed interactive square-wave pixel surface radiating Manhattan-distance pulses in 5 retro brightness tiers across 4 palettes.',
    },
    'pixel-matrix-board': {
      summary:
        'Authentic 5x7 LED dot-pixel matrix ticker with smooth pixel-column scrolling, 4 retro hardware palettes, and live custom text.',
      description:
        'Embedded 5x7 bitmap LED matrix display featuring pixel-column scrolling, 4 retro hardware LED schemes, and instant custom message input.',
    },
    'pixel-weather-diorama': {
      summary:
        '16-bit Bayer-dithered 160x90 pixel-art weather diorama card with rim-lit clouds, aurora skies, ringed planet, and lantern cabin.',
      description:
        '16-bit Bayer-dithered 160x90 pixel-art weather scene switching live across sunset meadow, lantern rain, aurora night, and snow skies.',
    },
    'pixel-retro-controls': {
      summary:
        'Composable 8-bit pixel UI primitive kit exporting PixelButton, PixelSwitch, PixelProgress, and PixelBadge.',
      description:
        'Standalone pixel-styled button, switch, segmented progress bar, and badge primitives with controlled/uncontrolled React props and optional sound cues.',
    },
    'pixel-slide-stream': {
      summary:
        'Continuous right-to-left photo card marquee that materializes from crisp square pixels on entry and disintegrates into pixel particles on exit.',
      description:
        'Retina Canvas 2D photo marquee sliding right to left: cards assemble from sampled square pixels on the right edge, glide sharp through center, and dissolve on the left.',
    },
  },
}

export const catalog = { vi, en }
