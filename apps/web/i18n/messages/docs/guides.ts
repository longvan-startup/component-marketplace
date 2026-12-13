/** /guides: how to install a component with the shadcn CLI, Free and Pro. */
const vi = {
  metaTitle: 'Hướng dẫn cài đặt',
  metaDescription: 'Cài component Luva UI bằng shadcn CLI: một lệnh cho Free, thêm token cho Pro.',
  title: 'Cài component vào dự án của bạn',
  lead: 'Mọi component cài bằng shadcn CLI. Bản Free chỉ cần một lệnh, bản Pro cần thêm token cá nhân.',
  needsTitle: 'Trước khi cài',
  needs: [
    'Dự án React 19 dùng Tailwind CSS v4.',
    'Đã chạy npx shadcn@latest init để có components.json.',
    'Với component Pro: tài khoản đang có gói Pro.',
  ],
  freeTitle: 'Cài component Free',
  freeBody: 'Chạy lệnh trong thư mục dự án. Ví dụ với Image Accordion:',
  proTitle: 'Cài component Pro',
  proSteps: {
    token: 'Tạo token ở trang Bảo mật. Token chỉ hiện một lần, hãy lưu ngay.',
    env: 'Đặt token vào biến LUVA_TOKEN, ví dụ trong file .env.local:',
    config: 'Thêm registry @luva vào components.json:',
    add: 'Cài bằng tên trong registry. Ví dụ với Glass Bubble:',
  },
  tokenLink: 'Mở trang Bảo mật',
  updateTitle: 'Cập nhật component',
  updateBody: 'Chạy lại lệnh cài để lấy bản mới nhất. CLI hỏi trước khi ghi đè file.',
  faqLink: 'Xem câu hỏi thường gặp',
  copyCommand: 'Sao chép lệnh',
  copyConfig: 'Sao chép cấu hình',
  copyEnv: 'Sao chép dòng biến',
}

const en: typeof vi = {
  metaTitle: 'Install guide',
  metaDescription:
    'Install Luva UI components with the shadcn CLI: one command for Free, plus a token for Pro.',
  title: 'Add a component to your project',
  lead: 'Every component installs with the shadcn CLI. Free needs one command, Pro also needs a personal token.',
  needsTitle: 'Before you install',
  needs: [
    'A React 19 project that uses Tailwind CSS v4.',
    'Run npx shadcn@latest init so components.json exists.',
    'For Pro components: an account on the Pro plan.',
  ],
  freeTitle: 'Install a Free component',
  freeBody: 'Run the command in your project folder. For example, Image Accordion:',
  proTitle: 'Install a Pro component',
  proSteps: {
    token: 'Create a token on the Security page. It shows only once, so save it now.',
    env: 'Put the token in the LUVA_TOKEN variable, for example in .env.local:',
    config: 'Add @luva to components.json:',
    add: 'Install by its registry name. For example, Glass Bubble:',
  },
  tokenLink: 'Open the Security page',
  updateTitle: 'Update a component',
  updateBody:
    'Run the install command again to get the latest version. The CLI asks before it overwrites.',
  faqLink: 'Read the FAQ',
  copyCommand: 'Copy command',
  copyConfig: 'Copy config',
  copyEnv: 'Copy variable line',
}

export const guides = { vi, en }
