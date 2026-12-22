/**
 * Curated mock fixtures for the Luva UI Live Chat channels and seed messages.
 */
import type { ChatChannel, ChatMessage, PublicAuthor } from '../features/community/community-types'

export const COMMUNITY_AUTHORS: Record<string, PublicAuthor> = {
  van: { id: '10000000-0000-4000-8000-000000000001', name: 'Dao Dung Van', badge: 'core' },
  long: { id: '10000000-0000-4000-8000-000000000002', name: 'Nguyen Tu Minh Long', badge: 'core' },
  linh: { id: '10000000-0000-4000-8000-000000000003', name: 'Ha My Linh', badge: 'pro' },
  khanh: { id: '10000000-0000-4000-8000-000000000004', name: 'Tran Quoc Khanh', badge: 'pro' },
  minh: { id: '10000000-0000-4000-8000-000000000005', name: 'Le Gia Minh' },
}

export const SEED_CHANNELS: readonly ChatChannel[] = [
  {
    id: '40000000-0000-4000-8000-000000000001',
    slug: 'general',
    displayName: '#general',
    description: 'Trò chuyện chung về UI craft, thiết kế tương tác và cập nhật Luva UI.',
    sortOrder: 1,
    isActive: true,
    onlineCount: 18,
    unreadCount: 2,
  },
  {
    id: '40000000-0000-4000-8000-000000000002',
    slug: 'frontend-help',
    displayName: '#frontend-help',
    description: 'Hỏi đáp nhanh về GSAP, Tailwind v4, React Native Reanimated và CLI.',
    sortOrder: 2,
    isActive: true,
    onlineCount: 11,
    unreadCount: 0,
  },
  {
    id: '40000000-0000-4000-8000-000000000003',
    slug: 'showcase',
    displayName: '#showcase',
    description: 'Chia sẻ nhanh demo, GIF và màn hình bạn vừa dựng bằng Luva UI.',
    sortOrder: 3,
    isActive: true,
    onlineCount: 9,
    unreadCount: 1,
  },
  {
    id: '40000000-0000-4000-8000-000000000004',
    slug: 'feedback',
    displayName: '#feedback',
    description: 'Báo lỗi nhanh, góp ý hiệu ứng và trải nghiệm Sáng/Tối.',
    sortOrder: 4,
    isActive: true,
    onlineCount: 6,
    unreadCount: 0,
  },
]

export const SEED_MESSAGES: readonly ChatMessage[] = [
  {
    id: '50000000-0000-4000-8000-000000000001',
    channelId: '40000000-0000-4000-8000-000000000001',
    seq: '101',
    author: COMMUNITY_AUTHORS.van,
    body: 'Chào mọi người! Khu vực Component nổi bật 3D và nhạc nền kalimba đã lên bản mới nhất rồi, mọi người trải nghiệm thử xem mượt chưa nhé.',
    createdAt: '2026-12-21T08:10:00Z',
    isDeleted: false,
  },
  {
    id: '50000000-0000-4000-8000-000000000002',
    channelId: '40000000-0000-4000-8000-000000000001',
    seq: '102',
    author: COMMUNITY_AUTHORS.linh,
    body: 'Nút nhạc nổi góc dưới phải gọn hẳn! Mở Vinyl Sleeve là nhạc nền tự dừng, đóng popup lại chạy tiếp rất tinh tế.',
    linkedComponentSlug: 'vinyl-sleeve',
    createdAt: '2026-12-21T08:14:00Z',
    isDeleted: false,
  },
  {
    id: '50000000-0000-4000-8000-000000000003',
    channelId: '40000000-0000-4000-8000-000000000002',
    seq: '201',
    author: COMMUNITY_AUTHORS.minh,
    body: 'Mọi người ơi, khi cài component qua CLI Pro thì xác thực bằng device flow phải không?',
    createdAt: '2026-12-21T08:30:00Z',
    isDeleted: false,
  },
  {
    id: '50000000-0000-4000-8000-000000000004',
    channelId: '40000000-0000-4000-8000-000000000002',
    seq: '202',
    author: COMMUNITY_AUTHORS.long,
    body: 'Đúng rồi Minh, backend OAuth 2.0 Device Flow vừa merge xong (#428/#429). Chi tiết lâu dài mình tổng hợp ở thread chào mừng bên Forum nhé.',
    linkedThreadId: '20000000-0000-4000-8000-000000000001',
    createdAt: '2026-12-21T08:33:00Z',
    isDeleted: false,
  },
  {
    id: '50000000-0000-4000-8000-000000000005',
    channelId: '40000000-0000-4000-8000-000000000003',
    seq: '301',
    author: COMMUNITY_AUTHORS.khanh,
    body: 'Vừa đăng showcase màn hình trading dùng Live Order Book bên Forum, anh em vào xem góp ý giúp mình!',
    linkedThreadId: '20000000-0000-4000-8000-000000000004',
    linkedComponentSlug: 'live-order-book',
    createdAt: '2026-12-21T09:00:00Z',
    isDeleted: false,
  },
  {
    id: '50000000-0000-4000-8000-000000000006',
    channelId: '40000000-0000-4000-8000-000000000004',
    seq: '401',
    author: COMMUNITY_AUTHORS.linh,
    body: 'Bảng giá mới theo năm hiện rõ mức tiết kiệm 658k nhìn dễ chốt hơn hẳn.',
    createdAt: '2026-12-21T09:12:00Z',
    isDeleted: false,
  },
]
