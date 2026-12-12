/** Admin overview page. */
const vi = {
  greetMorning: 'Chào buổi sáng',
  greetAfternoon: 'Chào buổi chiều',
  greetEvening: 'Chào buổi tối',
  intro: 'Tình hình thư viện component hôm nay.',
  statTotal: 'Tổng số',
  statPublished: 'Đã đăng',
  statDrafts: 'Bản nháp',
  statPro: 'Gói Pro',
  shareOfTotal: (percent: number) => `${percent}% tổng số`,
  publishedShare: 'Tỉ lệ đã đăng',
  publishedOf: (published: number, total: number) => `${published} trên ${total} component`,
  byCategory: 'Theo danh mục',
  publishedCount: (count: number) => `${count} đã đăng`,
  tierSplit: 'Free và Pro',
  drafts: 'Bản nháp chờ đăng',
  draftsEmpty: 'Không còn bản nháp nào.',
  viewAll: 'Xem tất cả',
}

const en: typeof vi = {
  greetMorning: 'Good morning',
  greetAfternoon: 'Good afternoon',
  greetEvening: 'Good evening',
  intro: 'How the component library looks today.',
  statTotal: 'Total',
  statPublished: 'Published',
  statDrafts: 'Drafts',
  statPro: 'Pro tier',
  shareOfTotal: (percent: number) => `${percent}% of all`,
  publishedShare: 'Published share',
  publishedOf: (published: number, total: number) => `${published} of ${total} components`,
  byCategory: 'By category',
  publishedCount: (count: number) => `${count} published`,
  tierSplit: 'Free and Pro',
  drafts: 'Drafts waiting',
  draftsEmpty: 'No drafts left.',
  viewAll: 'View all',
}

export const adminOverview = { vi, en }
