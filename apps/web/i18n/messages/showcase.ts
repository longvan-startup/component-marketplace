/** Bilingual copy for the In-Page preview tab and per-component fullscreen showcase pages. */
import { showcaseChrome } from './showcase-chrome'
import { showcaseCustomProps } from './showcase-custom-props'
import { type SceneCopyEntry, showcaseScenesA } from './showcase-scenes-a'
import { showcaseScenesB } from './showcase-scenes-b'

const vi = {
  metaTitle: 'Trang mẫu ứng dụng',
  metaDescription:
    'Trải nghiệm từng component Luva UI đặt trực tiếp trong bối cảnh một trang web sản phẩm hoàn chỉnh.',
  backToCatalog: 'Quay lại danh mục',
  openFullscreen: 'Mở toàn màn hình',
  openFullscreenLabel: (title: string) => `Mở toàn màn hình trang mẫu ${title}`,
  openSource: 'Xem mã nguồn & lệnh cài',
  prevScene: 'Trang trước',
  nextScene: 'Trang tiếp',
  loadingWidget: 'Đang tải component tương tác…',
  previewNotice: 'Mọi thành phần tương tác trong trang mẫu chạy trực tiếp bằng mã nguồn thật.',
  fallbackScene: (name: string): SceneCopyEntry => ({
    kicker: 'TRANG SẢN PHẨM MẪU',
    title: `Trải nghiệm ${name} trong giao diện thật`,
    subtitle: 'Bố cục sản phẩm minh họa cách đặt component vào một trang hoàn chỉnh.',
    nav: ['Tổng quan', 'Tương tác', 'Tài liệu'],
    ctaPrimary: 'Bắt đầu ngay',
    ctaSecondary: 'Tìm hiểu thêm',
    highlights: [
      'Hỗ trợ Sáng và Tối',
      'Phản hồi mượt trên mọi thiết bị',
      'Cài đặt qua một dòng lệnh',
    ],
  }),
  scenes: { ...showcaseScenesA.vi, ...showcaseScenesB.vi },
  chrome: showcaseChrome.vi,
  custom: showcaseCustomProps.vi,
}

const en: typeof vi = {
  metaTitle: 'Live Page Showcase',
  metaDescription:
    'Experience every Luva UI component seamlessly integrated inside a real interactive website.',
  backToCatalog: 'Back to catalog',
  openFullscreen: 'Open fullscreen',
  openFullscreenLabel: (title: string) => `Open fullscreen ${title} sample page`,
  openSource: 'Source & install',
  prevScene: 'Previous',
  nextScene: 'Next',
  loadingWidget: 'Loading interactive widget…',
  previewNotice: 'Every interactive element on this page runs live using actual component source.',
  fallbackScene: (name: string): SceneCopyEntry => ({
    kicker: 'LIVE PRODUCT PAGE',
    title: `${name} inside a real website layout`,
    subtitle:
      'A realistic product page demonstrating how this component blends into production UI.',
    nav: ['Overview', 'Interactive', 'Docs'],
    ctaPrimary: 'Start building',
    ctaSecondary: 'Read docs',
    highlights: ['Light and Dark ready', 'Responsive across breakpoints', 'Single-command install'],
  }),
  scenes: { ...showcaseScenesA.en, ...showcaseScenesB.en },
  chrome: showcaseChrome.en,
  custom: showcaseCustomProps.en,
}

export const showcase = { vi, en }
