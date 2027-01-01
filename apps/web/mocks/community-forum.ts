/**
 * Curated mock fixtures for the Luva UI Community Forum threads and replies.
 */
import type { ThreadDetail } from '../features/community/community-types'
import { COMMUNITY_AUTHORS } from './community-chat'
import { SEED_REPLIES } from './community-replies'

export const AUTHORS = COMMUNITY_AUTHORS
export { SEED_REPLIES }

const countReplies = (threadId: string) =>
  SEED_REPLIES.filter((r) => r.threadId === threadId && !r.isDeleted).length

const RAW_SEED_THREADS: readonly ThreadDetail[] = [
  {
    id: '20000000-0000-4000-8000-000000000001',
    slug: 'luva-ui-community-welcome',
    title: 'Chào mừng đến với Cộng đồng Luva UI: Thảo luận, Showcase & Đề xuất Component',
    excerpt:
      'Nơi chia sẻ bản dựng thực tế, hỏi đáp kỹ thuật về GSAP / Web Audio / Shader và bình chọn component tiếp theo cho thư viện.',
    body: 'Chào cả nhà! Cộng đồng Luva UI là không gian chính thức để mọi người kết nối xoay quanh thư viện component:\n\n- Hỏi đáp kỹ thuật khi tích hợp vào Next.js, Tailwind v4 hoặc tùy biến physics/shader.\n- Khoe sản phẩm thực tế trong mục Showcase kèm slug component đã dùng.\n- Đề xuất & bình chọn ý tưởng component mới, đội ngũ cập nhật trạng thái từ Đã lên kế hoạch đến Đã ra mắt.\n- Cần hỏi nhanh realtime? Ghé phòng Live Chat ngay trên thanh chuyển chế độ.',
    categorySlug: 'announcements',
    threadType: 'announcement',
    author: AUTHORS.van,
    componentSlug: null,
    tags: ['announcement', 'roadmap'],
    ideaStatus: null,
    isLocked: false,
    isPinned: true,
    replyCount: 2,
    upvoteCount: 42,
    reactionCounts: { like: 24, love: 11, wow: 7 },
    lastActivityAt: '2026-12-21T09:15:00Z',
    createdAt: '2026-12-18T08:00:00Z',
    updatedAt: '2026-12-18T08:00:00Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    slug: 'vinyl-sleeve-audio-autoplay-safari',
    title: 'Cách xử lý âm thanh Vinyl Sleeve mượt ngay lần chạm đầu tiên trên Safari iOS?',
    excerpt:
      'Mình cài Vinyl Sleeve vào trang portfolio âm nhạc nhưng trên iOS cần chạm thêm 1 lần nữa mới nghe tiếng hạ kim.',
    body: 'Mình vừa cài vinyl-sleeve cho hero của trang album. Trên Chrome desktop chạy rất êm, nhưng trên Safari iOS AudioContext ở trạng thái suspended sau lần chạm đầu.\n\nCó cách nào unlock đồng bộ ngay trong sự kiện onPointerDown của tay kim mà không bị delay một nhịp không?',
    categorySlug: 'help',
    threadType: 'question',
    author: AUTHORS.linh,
    componentSlug: 'vinyl-sleeve',
    tags: ['web-audio', 'safari', 'ios'],
    ideaStatus: null,
    acceptedReplyId: '30000000-0000-4000-8000-000000000003',
    isLocked: false,
    isPinned: false,
    replyCount: 3,
    upvoteCount: 19,
    reactionCounts: { like: 12, care: 4, sad: 3 },
    lastActivityAt: '2026-12-21T08:40:00Z',
    createdAt: '2026-12-20T14:20:00Z',
    updatedAt: '2026-12-20T14:20:00Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    slug: 'idea-magnetic-dock-navigation',
    title: 'Đề xuất: Thanh Dock nam châm cong theo con trỏ (Magnetic Curvature Dock)',
    excerpt:
      'Một thanh dock có hiệu ứng phóng đại mượt kiểu đường cong Gaussian, kéo được trên mobile và hỗ trợ phím tắt.',
    body: 'Mình rất thích cảm giác thanh dock dưới khu vực Component nổi bật ở trang chủ. Nếu tách thành một component độc lập hỗ trợ icon tùy biến, badge thông báo và phản hồi rung nhẹ trên mobile thì cực kỳ hữu ích cho các app SaaS và dashboard.',
    categorySlug: 'ideas',
    threadType: 'idea',
    author: AUTHORS.khanh,
    componentSlug: null,
    tags: ['navigation', 'motion', 'dock'],
    ideaStatus: 'in_progress',
    isLocked: false,
    isPinned: false,
    replyCount: 2,
    upvoteCount: 37,
    reactionCounts: { love: 20, like: 15, wow: 2 },
    lastActivityAt: '2026-12-21T07:50:00Z',
    createdAt: '2026-12-19T11:30:00Z',
    updatedAt: '2026-12-21T07:50:00Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000004',
    slug: 'showcase-fintech-terminal-order-book',
    title: 'Showcase: Màn hình giao dịch dùng Live Order Book và Market Candle Chart',
    excerpt:
      'Kết hợp biểu đồ nến và sổ lệnh thời gian thực trong dashboard nội bộ, tốc độ 60fps ổn định ở cả Light/Dark.',
    body: 'Team mình vừa hoàn thiện giao diện trading desk mini bằng live-order-book và market-candle-chart. Điểm ưng nhất là cả hai đều tự pause vòng lặp khi tab ẩn nên CPU gần như về 0% khi mở nhiều cửa sổ.',
    categorySlug: 'showcase',
    threadType: 'showcase',
    author: AUTHORS.khanh,
    componentSlug: 'live-order-book',
    tags: ['fintech', 'showcase', 'charts'],
    ideaStatus: null,
    isLocked: false,
    isPinned: false,
    replyCount: 1,
    upvoteCount: 28,
    reactionCounts: { like: 16, haha: 9, love: 3 },
    lastActivityAt: '2026-12-20T19:10:00Z',
    createdAt: '2026-12-20T16:00:00Z',
    updatedAt: '2026-12-20T16:00:00Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000005',
    slug: 'feedback-rotary-knob-touch-drag',
    title: 'Góp ý: Thêm tùy chọn xoay theo cung tròn trực tiếp trên cảm ứng cho Rotary Knob',
    excerpt:
      'Kéo dọc để vặn núm trên điện thoại khá chuẩn, nhưng thêm tùy chọn xoay theo cung tròn quanh tâm sẽ tự nhiên hơn.',
    body: 'Khi thử rotary-knob trên iPhone, kéo lên/xuống rất chính xác không bị che ngón tay. Mình đề xuất thêm prop dragMode="vertical" | "radial" để dev tự chọn tùy ngữ cảnh.',
    categorySlug: 'feedback',
    threadType: 'feedback',
    author: AUTHORS.minh,
    componentSlug: 'rotary-knob',
    tags: ['touch', 'ux', 'rotary-knob'],
    ideaStatus: null,
    isLocked: false,
    isPinned: false,
    replyCount: 1,
    upvoteCount: 15,
    reactionCounts: { like: 13, angry: 2 },
    lastActivityAt: '2026-12-20T13:05:00Z',
    createdAt: '2026-12-20T10:15:00Z',
    updatedAt: '2026-12-20T10:15:00Z',
  },
  {
    id: '20000000-0000-4000-8000-000000000006',
    slug: 'idea-3d-sand-globe-interactive',
    title: 'Đề xuất: Quả địa cầu 3D hạt cát xoay mượt theo tay và chạm tạo sóng',
    excerpt:
      'Tạo địa cầu chấm hạt 3D phản hồi quán tính tay kéo đúng chiều tự nhiên cho landing page sản phẩm toàn cầu.',
    body: 'Ý tưởng dựng quả địa cầu bằng hàng nghìn hạt cát sáng nổi khối 3D, kéo trái xoay trái, kéo lên xoay lên thuận tay và tự giảm tốc êm khi thả chuột.',
    categorySlug: 'ideas',
    threadType: 'idea',
    author: AUTHORS.linh,
    componentSlug: 'sand-earth-globe',
    tags: ['3d', 'canvas', 'globe'],
    ideaStatus: 'released',
    releasedComponentSlug: 'sand-earth-globe',
    isLocked: false,
    isPinned: false,
    replyCount: 1,
    upvoteCount: 51,
    reactionCounts: { love: 27, like: 18, wow: 6 },
    lastActivityAt: '2026-12-19T18:00:00Z',
    createdAt: '2026-12-15T09:00:00Z',
    updatedAt: '2026-12-19T18:00:00Z',
  },
]

export const SEED_THREADS: readonly ThreadDetail[] = RAW_SEED_THREADS.map((thread) => ({
  ...thread,
  replyCount: countReplies(thread.id),
}))
