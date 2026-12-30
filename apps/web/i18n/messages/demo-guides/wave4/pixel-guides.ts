/** Bilingual usage guides for the 5 Wave 4 Pixel Craft components. */
import type { DemoGuide } from '../../../../features/demo/demo-manifest'

export const pixelDissolveGuide: { vi: DemoGuide; en: DemoGuide } = {
  vi: {
    requirements: ['React 19', 'Tailwind CSS v4', 'Ảnh thật của dự án (JPG/WebP/PNG)'],
    install: 'bunx luva-ui add pixel-dissolve-reveal',
    usage: `import { PixelDissolveReveal } from '@/components/luva/pixel-dissolve-reveal'

export function Lookbook() {
  return <PixelDissolveReveal pixelSize={18} durationMs={680} />
}`,
    props: [
      {
        name: 'slides',
        type: 'readonly PixelPhotoSlide[]',
        defaultValue: 'Mảng ảnh mẫu',
        description: 'Danh sách ảnh thật kèm tiêu đề và chú thích.',
      },
      {
        name: 'pixelSize',
        type: 'number',
        defaultValue: '18',
        description: 'Kích thước ô pixel tối đa khi tan rã (8–32px).',
      },
      {
        name: 'durationMs',
        type: 'number',
        defaultValue: '680',
        description: 'Thời lượng chuyển ảnh tính bằng mili-giây.',
      },
      {
        name: 'bare',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Bỏ khung viền demo để nhúng thẳng vào trang.',
      },
    ],
    behavior: [
      'Chuyển ảnh bằng sóng vỡ pixel vuông 60fps trên Canvas 2D.',
      'Rê chuột trực tiếp lên ảnh để mở kính pixel hóa cục bộ.',
      'Tôn trọng prefers-reduced-motion và tự ngủ 0% CPU khi đứng yên.',
    ],
    license: 'Pro',
  },
  en: {
    requirements: ['React 19', 'Tailwind CSS v4', 'Project photography assets (JPG/WebP/PNG)'],
    install: 'bunx luva-ui add pixel-dissolve-reveal',
    usage: `import { PixelDissolveReveal } from '@/components/luva/pixel-dissolve-reveal'

export function Lookbook() {
  return <PixelDissolveReveal pixelSize={18} durationMs={680} />
}`,
    props: [
      {
        name: 'slides',
        type: 'readonly PixelPhotoSlide[]',
        defaultValue: 'Sample plates',
        description: 'Array of photographs with title, caption, and imageUrl.',
      },
      {
        name: 'pixelSize',
        type: 'number',
        defaultValue: '18',
        description: 'Maximum square mosaic block size during dissolve (8–32px).',
      },
      {
        name: 'durationMs',
        type: 'number',
        defaultValue: '680',
        description: 'Dissolve duration in milliseconds.',
      },
      {
        name: 'bare',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Renders chromeless for seamless full-page integration.',
      },
    ],
    behavior: [
      'Quantizes transition frames into crisp 60fps square mosaic blocks.',
      'Hovering at rest opens an interactive square pixel-lens brush.',
      'Honors prefers-reduced-motion and sleeps at 0% idle CPU.',
    ],
    license: 'Pro',
  },
}

export const pixelRippleGridGuide: { vi: DemoGuide; en: DemoGuide } = {
  vi: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-ripple-grid',
    usage: `import { PixelRippleGrid } from '@/components/luva/pixel-ripple-grid'

export function HeroBackdrop() {
  return <PixelRippleGrid defaultPalette="sunset" cellSize={24} bare />
}`,
    props: [
      {
        name: 'cellSize',
        type: 'number',
        defaultValue: '20',
        description: 'Kích thước cạnh mỗi ô lưới pixel (px).',
      },
      {
        name: 'waveSpeed',
        type: 'number',
        defaultValue: '16',
        description: 'Tốc độ lan truyền sóng ô vuông (ô/giây).',
      },
      {
        name: 'defaultPalette',
        type: "'cyber' | 'emerald' | 'sunset' | 'mono'",
        defaultValue: "'cyber'",
        description: 'Bảng màu 8-bit khởi đầu.',
      },
      {
        name: 'bare',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Trải toàn khung làm nền hero không viền.',
      },
    ],
    behavior: [
      'Rê chuột để vẽ vệt sáng pixel; bấm xuống để phóng sóng vuông Manhattan.',
      'Phân bậc độ sáng thành 5 nấc rời rạc chuẩn retro 8-bit.',
      'Tự dừng vòng lặp về 0% CPU ngay khi sóng tắt.',
    ],
    license: 'MIT',
  },
  en: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-ripple-grid',
    usage: `import { PixelRippleGrid } from '@/components/luva/pixel-ripple-grid'

export function HeroBackdrop() {
  return <PixelRippleGrid defaultPalette="sunset" cellSize={24} bare />
}`,
    props: [
      {
        name: 'cellSize',
        type: 'number',
        defaultValue: '20',
        description: 'Pixel grid cell size in CSS pixels.',
      },
      {
        name: 'waveSpeed',
        type: 'number',
        defaultValue: '16',
        description: 'Manhattan wave propagation speed in cells per second.',
      },
      {
        name: 'defaultPalette',
        type: "'cyber' | 'emerald' | 'sunset' | 'mono'",
        defaultValue: "'cyber'",
        description: 'Initial retro color palette.',
      },
      {
        name: 'bare',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Full-bleed chromeless hero canvas mode.',
      },
    ],
    behavior: [
      'Pointer hover paints quantized pixel trails; clicking fires square ripples.',
      'Steps luminance into 5 crisp 8-bit brightness tiers.',
      'Sleeps automatically at 0% idle CPU once settled.',
    ],
    license: 'MIT',
  },
}

export const pixelMatrixBoardGuide: { vi: DemoGuide; en: DemoGuide } = {
  vi: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-matrix-board',
    usage: `import { PixelMatrixBoard } from '@/components/luva/pixel-matrix-board'

export function StatusTicker() {
  return <PixelMatrixBoard initialText="API 99.98 OK" defaultPalette="amber" bare />
}`,
    props: [
      {
        name: 'initialText',
        type: 'string',
        defaultValue: "'PIXEL MATRIX'",
        description: 'Chuỗi chữ hiển thị (tự chuyển tiếng Việt không dấu).',
      },
      {
        name: 'defaultPalette',
        type: "'gameboy' | 'amber' | 'cyan' | 'arcade'",
        defaultValue: "'gameboy'",
        description: 'Màu bóng LED phần cứng.',
      },
      {
        name: 'scrollSpeed',
        type: 'number',
        defaultValue: '12',
        description: 'Tốc độ chạy chữ theo số cột pixel mỗi giây.',
      },
      {
        name: 'bare',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Ẩn ô nhập demo khi đặt làm bảng trạng thái thật.',
      },
    ],
    behavior: [
      'Vẽ từng ký tự từ bộ font bitmap 5x7 chuẩn không cần tải font ngoài.',
      'Tự động giữ tĩnh ở giữa bảng khi thiết bị bật giảm chuyển động.',
    ],
    license: 'MIT',
  },
  en: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-matrix-board',
    usage: `import { PixelMatrixBoard } from '@/components/luva/pixel-matrix-board'

export function StatusTicker() {
  return <PixelMatrixBoard initialText="API 99.98 OK" defaultPalette="amber" bare />
}`,
    props: [
      {
        name: 'initialText',
        type: 'string',
        defaultValue: "'PIXEL MATRIX'",
        description: 'Message rendered on the 5x7 LED matrix.',
      },
      {
        name: 'defaultPalette',
        type: "'gameboy' | 'amber' | 'cyan' | 'arcade'",
        defaultValue: "'gameboy'",
        description: 'Retro LED hardware color scheme.',
      },
      {
        name: 'scrollSpeed',
        type: 'number',
        defaultValue: '12',
        description: 'Ticker scroll speed in pixel columns per second.',
      },
      {
        name: 'bare',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Hides demo input bar for clean production mounting.',
      },
    ],
    behavior: [
      'Rasterizes characters from an embedded 5x7 bitmap font with zero font fetches.',
      'Centers static text cleanly when prefers-reduced-motion is active.',
    ],
    license: 'MIT',
  },
}

export const pixelWeatherGuide: { vi: DemoGuide; en: DemoGuide } = {
  vi: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-weather-diorama',
    usage: `import { PixelWeatherDiorama } from '@/components/luva/pixel-weather-diorama'

export function CityWeather() {
  return <PixelWeatherDiorama city="Tokyo" defaultWeather="rain" tempOverride={14} />
}`,
    props: [
      {
        name: 'city',
        type: 'string',
        defaultValue: "'Đà Lạt'",
        description: 'Tên thành phố hiển thị trên thẻ.',
      },
      {
        name: 'defaultWeather',
        type: "'sunny' | 'rain' | 'night' | 'snow'",
        defaultValue: "'sunny'",
        description: 'Trạng thái bầu trời khởi tạo.',
      },
      {
        name: 'tempOverride',
        type: 'number',
        defaultValue: 'Theo preset',
        description: 'Ghi đè nhiệt độ hiển thị (°C).',
      },
    ],
    behavior: [
      'Vẽ khung cảnh pixel 16-bit độ phân giải 160x90 phủ hạt Bayer sắc nét với imageRendering pixelated.',
      'Chuyển mượt giữa 4 thời tiết Nắng đẹp, Mưa rào, Đêm sao và Tuyết rơi.',
    ],
    license: 'Pro',
  },
  en: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-weather-diorama',
    usage: `import { PixelWeatherDiorama } from '@/components/luva/pixel-weather-diorama'

export function CityWeather() {
  return <PixelWeatherDiorama city="Tokyo" defaultWeather="rain" tempOverride={14} />
}`,
    props: [
      {
        name: 'city',
        type: 'string',
        defaultValue: "'Da Lat'",
        description: 'City label rendered on the sky badge.',
      },
      {
        name: 'defaultWeather',
        type: "'sunny' | 'rain' | 'night' | 'snow'",
        defaultValue: "'sunny'",
        description: 'Initial animated sky state.',
      },
      {
        name: 'tempOverride',
        type: 'number',
        defaultValue: 'Preset temp',
        description: 'Custom temperature readout in Celsius.',
      },
    ],
    behavior: [
      'Renders a crisp 160x90 Bayer-dithered 16-bit pixel-art scene scaled nearest-neighbor with zero GIF assets.',
      'Switches live between sunny, rain, starry night, and snow skies.',
    ],
    license: 'Pro',
  },
}

export const pixelRetroControlsGuide: { vi: DemoGuide; en: DemoGuide } = {
  vi: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-retro-controls',
    usage: `import { PixelRetroControls } from '@/components/luva/pixel-retro-controls'

export function DailyQuest() {
  return <PixelRetroControls initialLevel={7} initialXp={60} accentColor="#10b981" />
}`,
    props: [
      { name: 'initialLevel', type: 'number', defaultValue: '3', description: 'Cấp độ khởi đầu.' },
      {
        name: 'initialXp',
        type: 'number',
        defaultValue: '40',
        description: 'Điểm XP khởi đầu (0–99).',
      },
      {
        name: 'accentColor',
        type: 'string',
        defaultValue: "'#22c55e'",
        description: 'Màu chủ đạo cho nút chính và thanh XP.',
      },
    ],
    behavior: [
      'Dùng viền bóng đổ bậc thang CSS thuần, không dùng ảnh PNG hay SVG nền.',
      'Tổng hợp tiếng blip, ăn xu và lên cấp 8-bit trực tiếp bằng Web Audio API.',
    ],
    license: 'MIT',
  },
  en: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-retro-controls',
    usage: `import { PixelRetroControls } from '@/components/luva/pixel-retro-controls'

export function DailyQuest() {
  return <PixelRetroControls initialLevel={7} initialXp={60} accentColor="#10b981" />
}`,
    props: [
      {
        name: 'initialLevel',
        type: 'number',
        defaultValue: '3',
        description: 'Starting level number.',
      },
      {
        name: 'initialXp',
        type: 'number',
        defaultValue: '40',
        description: 'Starting XP progress (0–99).',
      },
      {
        name: 'accentColor',
        type: 'string',
        defaultValue: "'#22c55e'",
        description: 'Accent color for the primary button and XP bar.',
      },
    ],
    behavior: [
      'Uses pure CSS stepped pixel borders with zero raster sprites.',
      'Synthesizes square-wave 8-bit blip, coin, and level-up chimes via Web Audio.',
    ],
    license: 'MIT',
  },
}

export const pixelSlideStreamGuide: { vi: DemoGuide; en: DemoGuide } = {
  vi: {
    requirements: ['React 19', 'Tailwind CSS v4', 'Ảnh thật của dự án (JPG/WebP/PNG)'],
    install: 'bunx luva-ui add pixel-slide-stream',
    usage: `import { PixelSlideStream } from '@/components/luva/pixel-slide-stream'

export function ReelMarquee() {
  return <PixelSlideStream pixelSize={8} speed={66} bare />
}`,
    props: [
      {
        name: 'cards',
        type: 'readonly PixelSlideCard[]',
        defaultValue: '5 ảnh mẫu',
        description: 'Danh sách thẻ ảnh kèm tiêu đề, phụ đề và đường dẫn ảnh.',
      },
      {
        name: 'pixelSize',
        type: 'number',
        defaultValue: '8',
        description: 'Kích thước cạnh mỗi hạt pixel phân rã (5–16px).',
      },
      {
        name: 'speed',
        type: 'number',
        defaultValue: '66',
        description: 'Tốc độ trượt liên tục từ phải sang trái (px/giây).',
      },
      {
        name: 'bare',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Ẩn thanh điều khiển demo để đặt thẳng vào bố cục trang.',
      },
    ],
    behavior: [
      'Thẻ ảnh tự gom sắc tố ảnh thật để hình thành từ hạt pixel ở biên phải.',
      'Giữa khung giữ nguyên ảnh độ phân giải đầy đủ; mép trái phân rã thành hạt pixel bay tán.',
      'Tự giảm tốc nhẹ khi rê chuột lên dải thẻ và hỗ trợ nút tạm dừng / đổi tốc độ.',
    ],
    license: 'MIT',
  },
  en: {
    requirements: ['React 19', 'Tailwind CSS v4', 'Project photography assets (JPG/WebP/PNG)'],
    install: 'bunx luva-ui add pixel-slide-stream',
    usage: `import { PixelSlideStream } from '@/components/luva/pixel-slide-stream'

export function ReelMarquee() {
  return <PixelSlideStream pixelSize={8} speed={66} bare />
}`,
    props: [
      {
        name: 'cards',
        type: 'readonly PixelSlideCard[]',
        defaultValue: '5 sample cards',
        description: 'Array of photo cards with title, subtitle, and imageUrl.',
      },
      {
        name: 'pixelSize',
        type: 'number',
        defaultValue: '8',
        description: 'Edge pixel particle block size in pixels (5–16px).',
      },
      {
        name: 'speed',
        type: 'number',
        defaultValue: '66',
        description: 'Continuous right-to-left slide speed in px/sec.',
      },
      {
        name: 'bare',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Hides demo toolbar for clean full-bleed page embedding.',
      },
    ],
    behavior: [
      'Samples real card photography colors so cards assemble from pixel particles on the right edge.',
      'Keeps center frames razor-sharp while disintegrating leading columns into drifting pixels on the left.',
      'Gently decelerates on pointer hover and honors prefers-reduced-motion.',
    ],
    license: 'MIT',
  },
}
