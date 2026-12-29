/** The wording of the auth emails in both web languages, kept apart from their layout. */

export type AuthEmailKind = 'verification' | 'password-reset'
export type EmailLocale = 'vi' | 'en'

export const BRAND_NAME = 'Luva UI'

/** How long a verification or reset link stays valid, in minutes. config.ts uses it
 * for the token lifetimes too, so the email never promises a different time. */
export const AUTH_LINK_TTL_MINUTES = 15

export type EmailCopy = {
  subject: string
  /** Two lines; the second one is violet, like the home page heading. */
  heading: [string, string]
  intro: string
  button: string
  perksTitle: string
  /** Four items, filled left to right, top to bottom. */
  perks: { title: string; body: string }[]
  note: string
}

const vi: Record<AuthEmailKind, EmailCopy> = {
  verification: {
    subject: `Xác minh email tài khoản ${BRAND_NAME}`,
    heading: ['Xác minh email', 'của bạn.'],
    intro: `cảm ơn bạn đã tạo tài khoản ${BRAND_NAME}. Bấm nút bên dưới để xác minh email và đăng nhập luôn.`,
    button: 'Xác minh email',
    perksTitle: 'Có tài khoản, bạn có thể',
    perks: [
      { title: 'Lưu component', body: 'Danh sách yêu thích đi theo bạn trên web và app.' },
      { title: 'Chỉnh trực tiếp', body: 'Thử component và đổi thông số ngay trong popup.' },
      { title: 'Cài gọn vào dự án', body: 'Chép mã nguồn hoặc cài bằng một lệnh.' },
      { title: 'Vào Cộng đồng', body: 'Hỏi đáp, góp ý và chia sẻ với mọi người.' },
    ],
    note: 'Nếu bạn không đăng ký tài khoản này, hãy bỏ qua email này.',
  },
  'password-reset': {
    subject: `Đặt lại mật khẩu ${BRAND_NAME}`,
    heading: ['Đặt lại', 'mật khẩu.'],
    intro:
      'chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Bấm nút bên dưới để chọn mật khẩu mới.',
    button: 'Đặt lại mật khẩu',
    perksTitle: 'Khi đổi mật khẩu',
    perks: [
      { title: 'Độ dài', body: 'Mật khẩu mới từ 8 đến 128 ký tự.' },
      { title: 'Thiết bị khác', body: 'Mọi thiết bị đang đăng nhập sẽ đăng xuất.' },
      { title: 'Link hết hạn', body: 'Quá hạn thì yêu cầu link mới ở trang quên mật khẩu.' },
      { title: 'Giữ kín link', body: 'Không gửi link này cho bất kỳ ai.' },
    ],
    note: 'Nếu bạn không yêu cầu, hãy bỏ qua email này. Mật khẩu của bạn sẽ không thay đổi.',
  },
}

const en: typeof vi = {
  verification: {
    subject: `Verify your ${BRAND_NAME} email`,
    heading: ['Verify', 'your email.'],
    intro: `thanks for creating a ${BRAND_NAME} account. Use the button below to verify your email and sign in right away.`,
    button: 'Verify email',
    perksTitle: 'With an account you can',
    perks: [
      { title: 'Save components', body: 'Your favorites follow you on the web and in the app.' },
      { title: 'Tune them live', body: 'Try a component and change its settings in the popup.' },
      { title: 'Install in one step', body: 'Copy the source or run a single command.' },
      { title: 'Join the Community', body: 'Ask, give feedback and share with others.' },
    ],
    note: 'If you did not create this account, ignore this email.',
  },
  'password-reset': {
    subject: `Reset your ${BRAND_NAME} password`,
    heading: ['Reset', 'your password.'],
    intro:
      'we received a request to reset the password of your account. Use the button below to choose a new one.',
    button: 'Reset password',
    perksTitle: 'When you change it',
    perks: [
      { title: 'Length', body: 'The new password has 8 to 128 characters.' },
      { title: 'Other devices', body: 'Every signed-in device is signed out.' },
      { title: 'Expired link', body: 'Request a new one on the forgot password page.' },
      { title: 'Keep it private', body: 'Do not send this link to anyone.' },
    ],
    note: 'If you did not ask for this, ignore this email. Your password stays the same.',
  },
}

export const COPY: Record<EmailLocale, Record<AuthEmailKind, EmailCopy>> = { vi, en }

/** Words every email shares. The tagline and blurb are the ones on the web. */
export const SHARED = {
  vi: {
    greeting: (name?: string) => (name ? `Chào ${name},` : 'Chào bạn,'),
    validity: `Link có hiệu lực trong ${AUTH_LINK_TTL_MINUTES} phút.`,
    thanks: 'Cảm ơn bạn, từ đội ngũ Luva UI',
    team: 'Đội ngũ Luva UI',
    tagline: 'Giao diện có hồn. Chạm là cảm nhận.',
    blurb: 'Khám phá các component UI trong thư viện cho dự án của bạn.',
    automatic: 'Đây là email tự động về tài khoản của bạn, vui lòng không trả lời.',
    privacy: 'Bảo mật',
    terms: 'Điều khoản',
    account: 'Tài khoản',
  },
  en: {
    greeting: (name?: string) => (name ? `Hi ${name},` : 'Hi there,'),
    validity: `The link works for ${AUTH_LINK_TTL_MINUTES} minutes.`,
    thanks: 'Thank you, from the Luva UI team',
    team: 'The Luva UI team',
    tagline: 'Interfaces alive. Built to be felt.',
    blurb: 'Discover the UI components in our library and use them in your project.',
    automatic: 'This is an automatic email about your account. Please do not reply.',
    privacy: 'Privacy',
    terms: 'Terms',
    account: 'Account',
  },
} as const

/** The language picked on the web, from its cookie. Vietnamese is the default there too. */
export function emailLocale(cookieHeader: string | null | undefined): EmailLocale {
  return /(?:^|;\s*)luva-locale=en(?:;|$)/.test(cookieHeader ?? '') ? 'en' : 'vi'
}
