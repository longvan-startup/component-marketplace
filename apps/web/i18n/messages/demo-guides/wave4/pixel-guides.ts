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
    license: 'Luva Pro License',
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
    license: 'Luva Pro License',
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

export function CityWeather({ data }: { data: { city: string; kind: 'sunny' | 'rain' | 'night' | 'snow'; tempC: number; humidity: number; windKmh: number } }) {
  return (
    <PixelWeatherDiorama
      city={data.city}
      weather={data.kind}
      tempOverride={data.tempC}
      humidity={data.humidity}
      windKmh={data.windKmh}
      hideControls
    />
  )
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
    license: 'Luva Pro License',
  },
  en: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-weather-diorama',
    usage: `import { PixelWeatherDiorama } from '@/components/luva/pixel-weather-diorama'

export function CityWeather({ data }: { data: { city: string; kind: 'sunny' | 'rain' | 'night' | 'snow'; tempC: number; humidity: number; windKmh: number } }) {
  return (
    <PixelWeatherDiorama
      city={data.city}
      weather={data.kind}
      tempOverride={data.tempC}
      humidity={data.humidity}
      windKmh={data.windKmh}
      hideControls
    />
  )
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
    license: 'Luva Pro License',
  },
}

export const pixelRetroControlsGuide: { vi: DemoGuide; en: DemoGuide } = {
  vi: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-retro-controls',
    usage: `import { PixelBadge, PixelButton, PixelProgress, PixelSwitch } from '@/components/luva/pixel-retro-controls'

export function QuestPanel({ xp, onClaim }: { xp: number; onClaim: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <PixelBadge tone="emerald">LV 07</PixelBadge>
      <PixelProgress value={xp} max={100} segments={10} />
      <PixelButton variant="primary" onClick={onClaim} sfx>
        Nhận thưởng
      </PixelButton>
      <PixelSwitch defaultChecked label="Âm bấm" />
    </div>
  )
}`,
    props: [
      {
        name: 'PixelButton',
        type: "{ variant?: 'primary' | 'amber' | 'danger' | 'secondary'; size?: 'sm' | 'md'; sfx?: boolean }",
        defaultValue: "variant='primary'",
        description:
          'Nút bấm viền pixel nhận đầy đủ ButtonHTMLAttributes (onClick, disabled, className).',
      },
      {
        name: 'PixelSwitch',
        type: '{ checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (v: boolean) => void; label?: string }',
        defaultValue: 'defaultChecked=false',
        description: 'Công tắc role="switch" hỗ trợ cả controlled và uncontrolled.',
      },
      {
        name: 'PixelProgress',
        type: "{ value: number; max?: number; segments?: number; tone?: 'emerald' | 'amber' | 'crimson' }",
        defaultValue: 'max=100, segments=10',
        description: 'Thanh tiến trình chia đốt với đầy đủ thuộc tính progressbar accessible.',
      },
      {
        name: 'PixelBadge',
        type: "{ tone?: 'neutral' | 'emerald' | 'amber' | 'crimson'; children: ReactNode }",
        defaultValue: "tone='neutral'",
        description: 'Nhãn trạng thái viền pixel sắc nét cho cả giao diện tối và sáng.',
      },
    ],
    behavior: [
      'Export tách rời từng primitive để nhúng thẳng vào màn hình thật thay vì đóng cứng trong vỏ máy.',
      'Hỗ trợ dark/light theme tokens, prefers-reduced-motion và phản hồi âm bấm tùy chọn.',
    ],
    license: 'MIT',
  },
  en: {
    requirements: ['React 19', 'Tailwind CSS v4'],
    install: 'bunx luva-ui add pixel-retro-controls',
    usage: `import { PixelBadge, PixelButton, PixelProgress, PixelSwitch } from '@/components/luva/pixel-retro-controls'

export function QuestPanel({ xp, onClaim }: { xp: number; onClaim: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <PixelBadge tone="emerald">LV 07</PixelBadge>
      <PixelProgress value={xp} max={100} segments={10} />
      <PixelButton variant="primary" onClick={onClaim} sfx>
        Claim reward
      </PixelButton>
      <PixelSwitch defaultChecked label="Sound cues" />
    </div>
  )
}`,
    props: [
      {
        name: 'PixelButton',
        type: "{ variant?: 'primary' | 'amber' | 'danger' | 'secondary'; size?: 'sm' | 'md'; sfx?: boolean }",
        defaultValue: "variant='primary'",
        description:
          'Pixel-bordered button forwarding standard ButtonHTMLAttributes (onClick, disabled, className).',
      },
      {
        name: 'PixelSwitch',
        type: '{ checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (v: boolean) => void; label?: string }',
        defaultValue: 'defaultChecked=false',
        description: 'Accessible role="switch" supporting both controlled and uncontrolled usage.',
      },
      {
        name: 'PixelProgress',
        type: "{ value: number; max?: number; segments?: number; tone?: 'emerald' | 'amber' | 'crimson' }",
        defaultValue: 'max=100, segments=10',
        description: 'Segmented progress bar with proper ARIA progressbar attributes.',
      },
      {
        name: 'PixelBadge',
        type: "{ tone?: 'neutral' | 'emerald' | 'amber' | 'crimson'; children: ReactNode }",
        defaultValue: "tone='neutral'",
        description: 'Crisp pixel-bordered status badge tuned for dark and light themes.',
      },
    ],
    behavior: [
      'Exports individually importable primitives so buyers can wire them into real app screens.',
      'Ships dark/light theme tokens, prefers-reduced-motion support, and optional press sound cues.',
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
