/** The wording of the Pro plan emails in both web languages. The layout is the auth one. */
import type { MembershipBillingInterval } from '@marketplace/shared'
import { BRAND_NAME, type EmailCopy, type EmailLocale } from '../auth/email-copy'

export type MembershipEmailKind = 'pro-activated' | 'pro-canceled'

type PlanEmail = {
  /** `date` is the last day of the current period, `interval` only matters on activation. */
  copy: (date: string, interval?: MembershipBillingInterval) => EmailCopy
  hint: string
}

const vi: Record<MembershipEmailKind, PlanEmail> = {
  'pro-activated': {
    hint: 'Bản mô phỏng, không thu tiền thật.',
    copy: (date, interval) => ({
      subject: `Gói Pro ${BRAND_NAME} đã kích hoạt`,
      heading: ['Gói Pro', 'đã kích hoạt.'],
      intro: `gói Pro theo ${interval === 'year' ? 'năm' : 'tháng'} của bạn dùng được đến ${date}. Bạn cài được mọi component trong thư viện ngay bây giờ.`,
      button: 'Xem component',
      perksTitle: 'Với gói Pro, bạn có thể',
      perks: [
        { title: 'Cài mọi component', body: 'Cả nhóm Free lẫn nhóm Pro.' },
        { title: 'Nhận bản mới', body: 'Component Pro mới và các bản cập nhật.' },
        { title: 'Giữ code mãi mãi', body: 'Code đã cài vẫn dùng được khi gói hết hạn.' },
        { title: 'Hủy lúc nào cũng được', body: 'Vẫn dùng được đến hết kỳ hiện tại.' },
      ],
      note: 'Bạn xem và hủy gói ở trang Tài khoản.',
    }),
  },
  'pro-canceled': {
    hint: 'Bạn đăng ký lại được khi kỳ này kết thúc.',
    copy: (date) => ({
      subject: `Đã hủy gia hạn gói Pro ${BRAND_NAME}`,
      heading: ['Đã hủy', 'gói Pro.'],
      intro: `gói Pro của bạn sẽ không gia hạn. Bạn vẫn dùng được đến ${date}.`,
      button: 'Xem gói của tôi',
      perksTitle: 'Khi Pro hết hạn',
      perks: [
        { title: 'Vẫn chạy', body: 'Code Pro đã cài vẫn dùng được.' },
        { title: 'Tạm dừng', body: 'Không cài hay kéo bản Pro mới.' },
        { title: 'Component Free', body: 'Vẫn cài được như bình thường.' },
        { title: 'Danh sách yêu thích', body: 'Component đã lưu vẫn còn trong tài khoản.' },
      ],
      note: 'Nếu bạn không yêu cầu hủy, hãy đặt lại mật khẩu ngay.',
    }),
  },
}

const en: typeof vi = {
  'pro-activated': {
    hint: 'A simulation, no real charge.',
    copy: (date, interval) => ({
      subject: `Your ${BRAND_NAME} Pro plan is active`,
      heading: ['Your Pro plan', 'is active.'],
      intro: `your ${interval === 'year' ? 'yearly' : 'monthly'} Pro plan runs until ${date}. You can install every component in the library now.`,
      button: 'Browse components',
      perksTitle: 'With Pro you can',
      perks: [
        { title: 'Install everything', body: 'Free and Pro components alike.' },
        { title: 'Get new releases', body: 'New Pro components and updates.' },
        { title: 'Keep the code', body: 'Installed code stays yours to use after Pro ends.' },
        { title: 'Cancel anytime', body: 'You keep access until the period ends.' },
      ],
      note: 'You can view or cancel the plan on your Account page.',
    }),
  },
  'pro-canceled': {
    hint: 'You can subscribe again once this period ends.',
    copy: (date) => ({
      subject: `Your ${BRAND_NAME} Pro plan will not renew`,
      heading: ['Pro plan', 'canceled.'],
      intro: `your Pro plan will not renew. You keep access until ${date}.`,
      button: 'View my plan',
      perksTitle: 'When Pro ends',
      perks: [
        { title: 'Keeps working', body: 'Pro code you already installed.' },
        { title: 'Pauses', body: 'New Pro installs and Pro updates.' },
        { title: 'Free components', body: 'You can still install them as usual.' },
        { title: 'Favorites', body: 'Saved components stay in your account.' },
      ],
      note: 'If you did not cancel, reset your password right away.',
    }),
  },
}

export const PLAN_COPY: Record<EmailLocale, typeof vi> = { vi, en }
