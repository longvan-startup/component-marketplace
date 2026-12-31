/** Why the Control Room refuses something, and what to do about it. */
const vi = {
  problems: {
    'github-account': 'Tài khoản này chưa có GitHub.',
    'no-access': 'GitHub của bạn chưa có quyền trên repo.',
    'not-configured': 'Control Room chưa được nối với GitHub.',
    github: 'GitHub không trả lời hoặc từ chối token. Thử lại sau ít phút.',
    'in-progress': 'Đang có một lần release chạy rồi.',
    changed: 'Vừa có bản dựng mới hơn. Xem lại danh sách rồi release.',
    'up-to-date': 'Bản này đã chạy trên production.',
    retry: 'Lần release trước của bản này bị lỗi. Tải lại rồi bấm Release lại.',
    'not-rerunnable': 'Việc này không chạy lại từ đây được.',
    'not-waiting': 'Việc này không còn chờ duyệt. Bấm Làm mới để xem trạng thái.',
    'not-approver': 'Bạn không nằm trong danh sách người duyệt trên GitHub.',
    'approval-setup': 'Máy chủ chưa được phép duyệt thay. Bấm Mở GitHub để duyệt ở đó.',
    unavailable: 'Chưa kết nối được máy chủ. Thử lại.',
  },
  openMarketplace: 'Mở Luva UI',
  help: {
    'github-account': {
      body: 'Trang này chỉ mở cho người có quyền Write trên repo GitHub, nên cần biết GitHub của bạn.',
      steps: [
        'Mở Luva UI, đăng xuất rồi đăng nhập lại bằng nút GitHub. GitHub phải dùng cùng email với tài khoản admin này.',
        'Quay lại đây và bấm Thử lại.',
      ],
    },
    'no-access': {
      body: 'Bạn là admin của Luva UI, nhưng trang này còn cần quyền Write trên repo GitHub.',
      steps: [
        'Nhờ người quản lý repo thêm GitHub của bạn vào repo với quyền Write.',
        'Nhận lời mời trong email của GitHub, rồi quay lại đây bấm Thử lại.',
      ],
    },
    'not-configured': {
      body: 'Người quản lý Vercel làm ba bước này một lần. Đừng gửi token qua chat.',
      steps: [
        'Trên GitHub, tạo fine-grained token chỉ cho repo này, quyền Actions và Deployments: Read and write. Chủ token phải là người duyệt của production.',
        'Trên Vercel, thêm token vào dự án web và API với tên GITHUB_RELEASE_TOKEN, rồi release lại.',
        'Để xem trước được, bật Protection Bypass for Automation ở cả hai dự án. Khóa của dự án admin lưu ở dự án web và API với tên VERCEL_ADMIN_BYPASS_SECRET.',
      ],
    },
  },
}

const en: typeof vi = {
  problems: {
    'github-account': 'This account has no GitHub yet.',
    'no-access': 'Your GitHub account has no access to the repository.',
    'not-configured': 'The Control Room is not connected to GitHub.',
    github: 'GitHub did not answer, or refused the token. Try again in a few minutes.',
    'in-progress': 'A release is already running.',
    changed: 'A newer build just arrived. Check the list, then release.',
    'up-to-date': 'This version is already live.',
    retry: 'The last release of this version failed. Refresh, then release again.',
    'not-rerunnable': 'This cannot be run again from here.',
    'not-waiting': 'This no longer waits for approval. Refresh to see its state.',
    'not-approver': 'You are not on the list of reviewers on GitHub.',
    'approval-setup': 'The server may not approve yet. Open GitHub to approve it there.',
    unavailable: 'Cannot reach the server. Try again.',
  },
  openMarketplace: 'Open Luva UI',
  help: {
    'github-account': {
      body: 'This page opens only for people with write access to the GitHub repository, so it needs to know your GitHub account.',
      steps: [
        'Open Luva UI, sign out, then sign in again with the GitHub button. GitHub must use the same email as this admin account.',
        'Come back here and choose Try again.',
      ],
    },
    'no-access': {
      body: 'You are an admin of Luva UI, but this page also needs write access to the GitHub repository.',
      steps: [
        'Ask whoever manages the repository to add your GitHub account with write access.',
        'Accept the invitation in the email from GitHub, then come back and choose Try again.',
      ],
    },
    'not-configured': {
      body: 'Whoever manages Vercel does these three steps once. Never send the token in a chat.',
      steps: [
        'On GitHub, create a fine-grained token for this repository only, with Actions and Deployments: Read and write. Its owner must be a reviewer of production.',
        'On Vercel, add it to the web and API project as GITHUB_RELEASE_TOKEN, then release again.',
        'For previews, turn on Protection Bypass for Automation in both projects. Store the admin project key in the web and API project as VERCEL_ADMIN_BYPASS_SECRET.',
      ],
    },
  },
}

export const controlRoomProblems = { vi, en }
