/**
 * Curated mock nested replies (including one tombstone row per RFC-01).
 */
import type { ForumReply } from '../features/community/community-types'
import { COMMUNITY_AUTHORS } from './community-chat'

export const SEED_REPLIES: readonly ForumReply[] = [
  {
    id: '30000000-0000-4000-8000-000000000001',
    threadId: '20000000-0000-4000-8000-000000000001',
    parentReplyId: null,
    author: COMMUNITY_AUTHORS.long,
    body: 'Backend API cho Forum & Live Chat sẽ dùng chung schema RFC-01 để web và app mobile đồng bộ mượt mà. Mọi người cứ góp ý thêm về luồng trải nghiệm nhé!',
    depth: 0,
    createdAt: '2026-12-18T09:10:00Z',
    updatedAt: '2026-12-18T09:10:00Z',
    isDeleted: false,
  },
  {
    id: '30000000-0000-4000-8000-000000000002',
    threadId: '20000000-0000-4000-8000-000000000001',
    parentReplyId: '30000000-0000-4000-8000-000000000001',
    author: COMMUNITY_AUTHORS.linh,
    body: 'Mong sớm có thêm app mobile native để duyệt và test cảm giác chạm component trực tiếp trên điện thoại!',
    depth: 1,
    createdAt: '2026-12-21T09:15:00Z',
    updatedAt: '2026-12-21T09:15:00Z',
    isDeleted: false,
  },
  {
    id: '30000000-0000-4000-8000-000000000003',
    threadId: '20000000-0000-4000-8000-000000000002',
    parentReplyId: null,
    author: COMMUNITY_AUTHORS.van,
    body: 'Trên Safari iOS, bạn hãy khởi tạo hoặc gọi ctx.resume() trực tiếp bên trong onPointerDown, sau đó kích hoạt phát nhạc trong callback .then() khi ctx.state === "running".',
    depth: 0,
    createdAt: '2026-12-20T15:05:00Z',
    updatedAt: '2026-12-20T15:05:00Z',
    isDeleted: false,
  },
  {
    id: '30000000-0000-4000-8000-000000000004',
    threadId: '20000000-0000-4000-8000-000000000002',
    parentReplyId: '30000000-0000-4000-8000-000000000003',
    author: COMMUNITY_AUTHORS.linh,
    body: 'Chuẩn luôn! Chuyển sang ctx.resume().then(...) ngay trong onPointerDown là nghe tiếng hạ kim lập tức trên iPhone.',
    depth: 1,
    createdAt: '2026-12-20T15:40:00Z',
    updatedAt: '2026-12-20T15:40:00Z',
    isDeleted: false,
  },
  {
    id: '30000000-0000-4000-8000-000000000005',
    threadId: '20000000-0000-4000-8000-000000000002',
    parentReplyId: null,
    author: null,
    body: '',
    depth: 0,
    createdAt: '2026-12-21T08:40:00Z',
    updatedAt: '2026-12-21T08:40:00Z',
    isDeleted: true,
  },
  {
    id: '30000000-0000-4000-8000-000000000006',
    threadId: '20000000-0000-4000-8000-000000000003',
    parentReplyId: null,
    author: COMMUNITY_AUTHORS.van,
    body: 'Cảm ơn Khanh! Bản đầu tiên của công thức phóng đại Gaussian đã hoạt động ở trang chủ, tụi mình đang hoàn thiện bản tách rời để đưa lên danh mục.',
    depth: 0,
    createdAt: '2026-12-21T07:50:00Z',
    updatedAt: '2026-12-21T07:50:00Z',
    isDeleted: false,
  },
]
