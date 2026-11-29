/** Auth pages: titles, links and the headline of the showcase panel. */
const vi = {
  login: {
    title: 'Đăng nhập',
    subtitle: 'Chào mừng quay lại Luva UI.',
    noAccount: 'Chưa có tài khoản?',
    register: 'Đăng ký',
  },
  register: {
    metaTitle: 'Đăng ký',
    title: 'Tạo tài khoản miễn phí',
    subtitle: 'Khám phá và tải hàng trăm component UI, miễn phí.',
    haveAccount: 'Đã có tài khoản?',
    login: 'Đăng nhập',
  },
  forgot: {
    title: 'Quên mật khẩu',
    subtitle: 'Nhập email đã đăng ký, chúng tôi sẽ gửi link đặt lại mật khẩu.',
    back: 'Quay lại đăng nhập',
  },
  reset: {
    title: 'Đặt lại mật khẩu',
    subtitle: 'Chọn mật khẩu mới cho tài khoản của bạn.',
    expired: 'Link đã hết hạn hoặc không hợp lệ — yêu cầu link mới.',
    requestNew: 'Yêu cầu link mới →',
  },
  showcase: {
    login: {
      title: 'Chào mừng quay lại',
      subtitle: 'Tiếp tục khám phá các component UI trong thư viện.',
    },
    forgot: {
      title: 'Lấy lại quyền truy cập',
      subtitle: 'Nhập email để nhận link đặt lại mật khẩu.',
    },
    reset: {
      title: 'Sắp xong rồi',
      subtitle: 'Chọn một mật khẩu mới để tiếp tục với thư viện component UI.',
    },
    register: {
      title: 'Component UI chất lượng, sẵn dùng ngay',
      subtitle: 'Khám phá các component UI trong thư viện.',
    },
  },
  verify: {
    title: 'Xác minh email',
    expired: 'Link đã hết hạn hoặc không hợp lệ. Hãy đăng nhập để nhận link xác minh mới.',
    toLogin: 'Đến trang đăng nhập',
    done: 'Tài khoản đã được xác minh. Bạn đã đăng nhập.',
    redirect: (seconds: number) => `Chuyển về trang chủ sau ${seconds} giây.`,
    goHome: 'Về trang chủ ngay',
  },
}

const en: typeof vi = {
  login: {
    title: 'Sign in',
    subtitle: 'Welcome back to Luva UI.',
    noAccount: 'No account yet?',
    register: 'Sign up',
  },
  register: {
    metaTitle: 'Sign up',
    title: 'Create a free account',
    subtitle: 'Explore and download hundreds of free components.',
    haveAccount: 'Already have an account?',
    login: 'Sign in',
  },
  forgot: {
    title: 'Forgot password',
    subtitle: 'Enter your email and we will send a link to reset your password.',
    back: 'Back to sign in',
  },
  reset: {
    title: 'Reset password',
    subtitle: 'Choose a new password for your account.',
    expired: 'This link has expired or is invalid. Request a new one.',
    requestNew: 'Request a new link →',
  },
  showcase: {
    login: {
      title: 'Welcome back',
      subtitle: 'Keep exploring the UI components in the library.',
    },
    forgot: { title: 'Get back in', subtitle: 'Enter your email to receive a reset link.' },
    reset: {
      title: 'Almost done',
      subtitle: 'Choose a new password to return to the component library.',
    },
    register: {
      title: 'Quality UI components, ready to use',
      subtitle: 'Explore the UI components in the library.',
    },
  },
  verify: {
    title: 'Verify email',
    expired: 'This link has expired or is invalid. Sign in to get a new verification link.',
    toLogin: 'Go to sign in',
    done: 'Your account is verified. You are signed in.',
    redirect: (seconds: number) => `Going to the home page in ${seconds} seconds.`,
    goHome: 'Go home now',
  },
}

export const auth = { vi, en }
