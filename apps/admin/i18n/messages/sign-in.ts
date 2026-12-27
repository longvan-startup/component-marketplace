/** Sign-in page and its errors. */
const vi = {
  title: 'Đăng nhập quản trị',
  subtitle: 'Dành cho tài khoản quản trị viên của Luva UI.',
  email: 'Email',
  password: 'Mật khẩu',
  submit: 'Đăng nhập',
  passwordHint: 'Trang này chỉ nhận email và mật khẩu, không dùng Google hoặc GitHub.',
  forgot: 'Quên hoặc chưa có mật khẩu?',
  emailMissing: 'Vui lòng nhập email.',
  emailInvalid: 'Email không hợp lệ.',
  passwordMissing: 'Vui lòng nhập mật khẩu.',
  wrongCredentials: 'Email hoặc mật khẩu không đúng.',
  notVerified: 'Email chưa được xác minh. Kiểm tra hộp thư để lấy link xác minh.',
  tooManyTries: 'Bạn đã thử quá nhiều lần. Chờ một lúc rồi thử lại.',
  genericError: 'Có lỗi xảy ra, thử lại sau.',
}

const en: typeof vi = {
  title: 'Admin sign-in',
  subtitle: 'For Luva UI administrator accounts.',
  email: 'Email',
  password: 'Password',
  submit: 'Sign in',
  passwordHint: 'This page takes email and password only, not Google or GitHub.',
  forgot: 'Forgot it, or no password yet?',
  emailMissing: 'Enter your email.',
  emailInvalid: 'This email is not valid.',
  passwordMissing: 'Enter your password.',
  wrongCredentials: 'Wrong email or password.',
  notVerified: 'Your email is not verified. Check your inbox for the verification link.',
  tooManyTries: 'Too many tries. Wait a moment, then try again.',
  genericError: 'Something went wrong. Try again later.',
}

export const signIn = { vi, en }
