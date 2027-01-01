/** Auth pages: titles, links and the headline of the showcase panel. */
const vi = {
  login: {
    title: 'Đăng nhập',
    noAccount: 'Chưa có tài khoản?',
    register: 'Đăng ký',
  },
  register: {
    metaTitle: 'Đăng ký',
    title: 'Tạo tài khoản miễn phí',
    haveAccount: 'Đã có tài khoản?',
    login: 'Đăng nhập',
  },
  forgot: {
    title: 'Quên mật khẩu',
    hint: 'Nhập email đã đăng ký, chúng tôi sẽ gửi link đặt lại mật khẩu.',
    back: 'Quay lại đăng nhập',
  },
  reset: {
    title: 'Đặt lại mật khẩu',
    expired: 'Link đã hết hạn hoặc không hợp lệ — yêu cầu link mới.',
    requestNew: 'Yêu cầu link mới →',
  },
  showcase: {
    login: 'Chào mừng quay lại',
    forgot: 'Lấy lại quyền truy cập',
    reset: 'Sắp xong rồi',
    register: 'Component UI chất lượng, sẵn dùng ngay',
  },
  verify: {
    title: 'Xác minh email',
    expired: 'Link đã hết hạn hoặc không hợp lệ. Hãy đăng nhập để nhận link xác minh mới.',
    toLogin: 'Đến trang đăng nhập',
    done: 'Tài khoản đã được xác minh. Bạn đã đăng nhập.',
    redirect: (seconds: number) => `Chuyển về trang chủ sau ${seconds} giây.`,
    closing: (seconds: number) =>
      `Trang bạn đang mở lúc nãy đã về trang chủ. Tab này tự đóng sau ${seconds} giây.`,
    closeNow: 'Đóng tab này',
    goHome: 'Về trang chủ ngay',
  },
}

const en: typeof vi = {
  login: {
    title: 'Sign in',
    noAccount: 'No account yet?',
    register: 'Sign up',
  },
  register: {
    metaTitle: 'Sign up',
    title: 'Create a free account',
    haveAccount: 'Already have an account?',
    login: 'Sign in',
  },
  forgot: {
    title: 'Forgot password',
    hint: 'Enter your email and we will send a link to reset your password.',
    back: 'Back to sign in',
  },
  reset: {
    title: 'Reset password',
    expired: 'This link has expired or is invalid. Request a new one.',
    requestNew: 'Request a new link →',
  },
  showcase: {
    login: 'Welcome back',
    forgot: 'Get back in',
    reset: 'Almost done',
    register: 'Quality UI components, ready to use',
  },
  verify: {
    title: 'Verify email',
    expired: 'This link has expired or is invalid. Sign in to get a new verification link.',
    toLogin: 'Go to sign in',
    done: 'Your account is verified. You are signed in.',
    redirect: (seconds: number) => `Going to the home page in ${seconds} seconds.`,
    closing: (seconds: number) =>
      `The page you left open has gone to the home page. This tab closes in ${seconds} seconds.`,
    closeNow: 'Close this tab',
    goHome: 'Go home now',
  },
}

export const auth = { vi, en }
