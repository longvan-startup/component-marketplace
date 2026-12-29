/** Bilingual copy for the In-Page preview tab and per-component fullscreen showcase pages. */
import { type SceneCopyEntry, showcaseScenesA } from './showcase-scenes-a'
import { showcaseScenesB } from './showcase-scenes-b'

const vi = {
  metaTitle: 'Trang mẫu ứng dụng',
  metaDescription:
    'Trải nghiệm từng component Luva UI đặt trực tiếp trong ngữ cảnh trang sản phẩm thật.',
  backToCatalog: 'Quay lại danh mục',
  openFullscreen: 'Mở toàn màn hình',
  openFullscreenLabel: (title: string) => `Mở toàn màn hình trang mẫu ${title}`,
  openSource: 'Xem mã nguồn & lệnh cài',
  prevScene: 'Trang trước',
  nextScene: 'Trang tiếp',
  focusedBadge: 'Component đang xem',
  companionBadge: 'Đi kèm trong trang',
  loadingWidget: 'Đang tải component tương tác…',
  previewNotice:
    'Mọi thành phần trong trang mẫu đều chạy tương tác trực tiếp bằng mã nguồn Luva UI.',
  fallbackScene: (name: string): SceneCopyEntry => ({
    title: `Ứng dụng ${name} trong trang thật`,
    subtitle: 'Bố cục sản phẩm minh họa cách đặt component vào giao diện hoàn chỉnh.',
    nav: ['Tổng quan', 'Tương tác', 'Tài liệu'],
    note: 'Tương tác trực tiếp với component ngay trong khung trang mẫu.',
  }),
  scenes: { ...showcaseScenesA.vi, ...showcaseScenesB.vi },
}

const en: typeof vi = {
  metaTitle: 'Live Page Showcase',
  metaDescription:
    'Experience every Luva UI component composed inside its own real interactive product page.',
  backToCatalog: 'Back to catalog',
  openFullscreen: 'Open fullscreen',
  openFullscreenLabel: (title: string) => `Open fullscreen ${title} sample page`,
  openSource: 'Source & install',
  prevScene: 'Previous',
  nextScene: 'Next',
  focusedBadge: 'Focused component',
  companionBadge: 'Paired on page',
  loadingWidget: 'Loading interactive widget…',
  previewNotice: 'Every widget on this sample page runs live using actual Luva UI component code.',
  fallbackScene: (name: string): SceneCopyEntry => ({
    title: `${name} inside a live product page`,
    subtitle: 'Contextual product layout demonstrating how this component fits in production.',
    nav: ['Overview', 'Interactive', 'Docs'],
    note: 'Interact directly with the live component inside the sample page.',
  }),
  scenes: { ...showcaseScenesA.en, ...showcaseScenesB.en },
}

export const showcase = { vi, en }
