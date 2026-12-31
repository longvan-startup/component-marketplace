/** Comparison table rows and FAQ entries for the redesigned /pricing page. */

export interface PricingCompareRow {
  label: string
  free: string | boolean
  pro: string | boolean
}

export interface PricingFaqItem {
  id: string
  question: string
  answer: string
}

const vi = {
  compareHeading: 'Bạn nhận được gì',
  includedLabel: 'Có',
  notIncludedLabel: 'Không bao gồm',
  compareRows: [
    { label: 'Mã nguồn trọn vẹn', free: 'Nhóm Free', pro: 'Tất cả 23+' },
    { label: 'Xem trước & chỉnh trực tiếp trong Studio', free: 'Tất cả 23+', pro: 'Tất cả 23+' },
    { label: 'Cài bằng lệnh CLI vào dự án', free: 'Nhóm Free', pro: 'Tất cả 23+' },
    { label: 'Dùng cho dự án thương mại & khách hàng', free: true, pro: true },
    { label: 'Nhận mọi component Pro mới phát hành', free: false, pro: true },
    { label: 'Giao diện Sáng / Tối & song ngữ VI / EN', free: true, pro: true },
    { label: 'Code đã cài vẫn chạy khi gói hết hạn', free: true, pro: true },
  ] satisfies readonly PricingCompareRow[],
  faqHeading: 'Câu hỏi thường gặp',
  faqs: [
    {
      id: 'free',
      question: 'Gói Free bao gồm những gì?',
      answer:
        'Bạn có thể xem trước, chỉnh thông số trực tiếp trong Studio cho toàn bộ thư viện và cài không giới hạn các component mang nhãn Free với giấy phép MIT.',
    },
    {
      id: 'pro',
      question: 'Gói Pro mở khóa thêm quyền lợi nào?',
      answer:
        'Pro mở khóa cài đặt toàn bộ component nhãn Pro cùng mọi phiên bản và component Pro mới được phát hành trong thời gian gói còn hiệu lực.',
    },
    {
      id: 'expiry',
      question: 'Khi gói Pro hết hạn, code đã cài có bị khóa không?',
      answer:
        'Không. Mã nguồn đã cài được dùng và chạy mãi trong dự án của bạn. Chỉ cài mới hoặc cập nhật Pro tạm dừng.',
    },
    {
      id: 'commercial',
      question: 'Có dùng được cho dự án thương mại và khách hàng không?',
      answer:
        'Có. Cả component Free lẫn Pro đều được tự do chỉnh sửa và dùng cho sản phẩm thương mại hay dự án khách hàng. Riêng mã nguồn các bản Pro theo giấy phép Luva Pro thì không được bán lại hay chia sẻ.',
    },
    {
      id: 'billing',
      question: 'Thanh toán hoạt động thế nào?',
      answer:
        'Các mức giá theo tháng và năm đang hiển thị là bảng giá tham khảo ở chế độ mô phỏng. Nút nâng cấp Pro hiện chạy bản thử nghiệm và không thu tiền thật.',
    },
  ] satisfies readonly PricingFaqItem[],
}

const en: typeof vi = {
  compareHeading: 'What you get',
  includedLabel: 'Included',
  notIncludedLabel: 'Not included',
  compareRows: [
    { label: 'Full source code', free: 'Free tier', pro: 'All 23+' },
    { label: 'Live preview & tuning in Studio', free: 'All 23+', pro: 'All 23+' },
    { label: 'One-command CLI install into codebase', free: 'Free tier', pro: 'All 23+' },
    { label: 'Commercial & client projects', free: true, pro: true },
    { label: 'Every new Pro component release', free: false, pro: true },
    { label: 'Light / Dark themes & VI / EN copy', free: true, pro: true },
    { label: 'Installed code keeps running after expiry', free: true, pro: true },
  ],
  faqHeading: 'Frequently asked questions',
  faqs: [
    {
      id: 'free',
      question: 'What stays free?',
      answer:
        'You can preview and tune every component live in Studio and install every Free-labeled component under the MIT license at no cost.',
    },
    {
      id: 'pro',
      question: 'What does Pro unlock?',
      answer:
        'Pro unlocks installing every Pro component along with all new Pro releases and updates published while your membership is active.',
    },
    {
      id: 'expiry',
      question: 'What happens to installed code when Pro ends?',
      answer:
        'No. Installed code stays in your project and keeps running forever. Only new Pro installs and pulls pause.',
    },
    {
      id: 'commercial',
      question: 'Can I use components for commercial client work?',
      answer:
        'Yes. You can customize Free and Pro components and ship them in commercial and client projects. The source of Pro releases under the Luva Pro License may not be resold or shared.',
    },
    {
      id: 'billing',
      question: 'How does billing work now?',
      answer:
        'Monthly and yearly prices shown here are demo reference rates. Upgrading runs in simulation mode with no real charge.',
    },
  ],
}

export const pricingDetails = { vi, en }
