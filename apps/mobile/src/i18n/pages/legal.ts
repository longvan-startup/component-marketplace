/** Terms, account data and license page. Same copy as the web. */
const vi = {
  title: 'Điều khoản và giấy phép',
  updated: 'Cập nhật ngày 31/12/2026.',
  toc: 'Trên trang này',
  sections: [
    {
      id: 'terms',
      title: 'Điều khoản sử dụng',
      body: [
        'Ai cũng xem và chạy thử được mọi component. Component Free cài không cần tài khoản.',
        'Component Pro chỉ cài được khi tài khoản đang có gói Pro. Gói Pro chưa mở thanh toán thật.',
        'Giữ token của bạn bí mật. Nếu lộ token, hãy thu hồi ngay ở trang Bảo mật.',
        'Không chia sẻ token hay bán lại quyền cài. API có giới hạn tần suất để chặn lạm dụng.',
      ],
    },
    {
      id: 'privacy',
      title: 'Dữ liệu tài khoản',
      body: [
        'Khi đăng ký, chúng tôi lưu email, tên và ảnh đại diện. Mật khẩu chỉ lưu dạng băm.',
        'Mỗi phiên đăng nhập lưu địa chỉ IP và trình duyệt đã dùng.',
        'Token chỉ lưu dạng băm SHA-256, nên chúng tôi không xem lại được token của bạn.',
        'Cookie dùng cho phiên đăng nhập và ngôn ngữ. Trang không gắn công cụ quảng cáo.',
        'Email xác minh và đặt lại mật khẩu được gửi qua Resend.',
      ],
    },
    {
      id: 'license',
      title: 'Giấy phép',
      body: [
        'Component Free dùng giấy phép MIT.',
        'Bản Pro có kèm giấy phép Luva Pro thì theo giấy phép đó: dùng và sửa thoải mái trong mọi dự án, không bán lại hay chia sẻ mã nguồn. Các bản Pro khác vẫn theo MIT.',
        'Code đã cài vẫn dùng được khi Pro hết hạn.',
        'Bản gốc tiếng Anh dưới đây là bản có hiệu lực.',
      ],
    },
  ],
}

const en: typeof vi = {
  title: 'Terms of use and license',
  updated: 'Updated on 31 December 2026.',
  toc: 'On this page',
  sections: [
    {
      id: 'terms',
      title: 'Terms of use',
      body: [
        'Anyone can view and try every component. Free components install without an account.',
        'Pro components install only while the account is on Pro. Pro has no real payment yet.',
        'Keep your token secret. If a token leaks, revoke it on the Security page right away.',
        'Do not share tokens or resell install access. The API is rate limited to stop abuse.',
      ],
    },
    {
      id: 'privacy',
      title: 'Account data',
      body: [
        'When you sign up we store your email, name and avatar. Passwords are stored only hashed.',
        'Each session stores the IP address and browser it came from.',
        'Tokens are stored only as SHA-256 hashes, so we can never read your token again.',
        'Cookies keep you signed in and remember your language. There are no ad trackers.',
        'Verification and password reset emails are sent through Resend.',
      ],
    },
    {
      id: 'license',
      title: 'Licenses',
      body: [
        'Free components use the MIT license.',
        'A Pro release that ships with the Luva Pro License follows it: use and change the code in any project, but do not resell or share the source. Other Pro releases stay under MIT.',
        'Installed code stays yours to use after Pro ends.',
        'The original English text below is the binding version.',
      ],
    },
  ],
}

export const legalCopy = { vi, en }
