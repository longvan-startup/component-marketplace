/** Why the Control Room refuses something, and what to do about it. */
const vi = {
  problems: {
    connect: 'Kết nối GitHub để dùng Control Room.',
    'no-access': 'GitHub của bạn chưa có quyền trên repo.',
    'not-configured': 'Control Room chưa được nối với GitHub.',
    'app-access': 'GitHub App chưa đủ quyền trên repo.',
    github: 'GitHub không trả lời hoặc từ chối yêu cầu. Thử lại sau ít phút.',
    'in-progress': 'Đang có một lần release chạy rồi.',
    changed: 'Vừa có bản dựng mới hơn. Xem lại danh sách rồi release.',
    'up-to-date': 'Bản này đã chạy trên production.',
    retry: 'Lần release trước của bản này bị lỗi. Tải lại rồi bấm Release lại.',
    'not-rerunnable': 'Việc này không chạy lại từ đây được.',
    'not-waiting': 'Việc này không còn chờ duyệt. Bấm Làm mới để xem trạng thái.',
    'not-approver': 'Bạn không nằm trong danh sách người duyệt trên GitHub.',
    'approval-setup': 'GitHub App chưa được phép duyệt. Bấm Mở GitHub để duyệt ở đó.',
    unavailable: 'Chưa kết nối được máy chủ. Thử lại.',
  },
  connect: 'Kết nối GitHub',
  connectFailed: 'Kết nối chưa xong. Bấm Kết nối GitHub để làm lại.',
  switchAccount: 'Dùng tài khoản GitHub khác',
  help: {
    connect: {
      body: 'Release và duyệt sẽ mang tên bạn trên GitHub. Kết nối này chỉ dùng cho repo của Luva UI và hết hạn sau 8 tiếng, lúc đó bấm kết nối lại.',
      steps: [] as string[],
    },
    'no-access': {
      body: 'Bạn là admin của Luva UI, nhưng trang này còn cần tài khoản GitHub có quyền Write trên repo.',
      steps: [
        'Nếu bạn có tài khoản GitHub khác đã ở trong repo, bấm Dùng tài khoản GitHub khác.',
        'Nếu chưa có, nhờ người quản lý repo thêm GitHub của bạn với quyền Write, nhận lời mời trong email rồi bấm Thử lại.',
      ],
    },
    'app-access': {
      body: 'Người quản lý tổ chức trên GitHub sửa một lần là xong.',
      steps: [
        'Mở phần cài đặt của GitHub App, đặt quyền Actions và Deployments thành Read and write.',
        'Cài app vào repo này, hoặc chấp nhận quyền mới nếu app đã cài.',
        'Quay lại đây và bấm Thử lại.',
      ],
    },
    'not-configured': {
      body: 'Làm ba bước này một lần. Đừng gửi khóa qua chat.',
      steps: [
        'Trên GitHub, mở app marketplace-control-room có sẵn, không tạo app mới. Sửa Callback URL, đặt quyền Actions và Deployments thành Read and write. Các bước chi tiết nằm trong docs/CONTROL_ROOM_SETUP.md.',
        'Trên Vercel, thêm GITHUB_APP_CLIENT_ID và GITHUB_APP_CLIENT_SECRET của app vào dự án web và API, rồi release một bản dựng tạo sau đó.',
        'Để xem trước được, bật Protection Bypass for Automation ở cả hai dự án. Khóa của dự án admin lưu ở dự án web và API với tên VERCEL_ADMIN_BYPASS_SECRET.',
      ],
    },
  },
}

const en: typeof vi = {
  problems: {
    connect: 'Connect GitHub to use the Control Room.',
    'no-access': 'Your GitHub account has no access to the repository.',
    'not-configured': 'The Control Room is not connected to GitHub.',
    'app-access': 'The GitHub App has too few permissions on the repository.',
    github: 'GitHub did not answer, or refused the request. Try again in a few minutes.',
    'in-progress': 'A release is already running.',
    changed: 'A newer build just arrived. Check the list, then release.',
    'up-to-date': 'This version is already live.',
    retry: 'The last release of this version failed. Refresh, then release again.',
    'not-rerunnable': 'This cannot be run again from here.',
    'not-waiting': 'This no longer waits for approval. Refresh to see its state.',
    'not-approver': 'You are not on the list of reviewers on GitHub.',
    'approval-setup': 'The GitHub App may not approve yet. Open GitHub to approve it there.',
    unavailable: 'Cannot reach the server. Try again.',
  },
  connect: 'Connect GitHub',
  connectFailed: 'The connection did not finish. Choose Connect GitHub to try again.',
  switchAccount: 'Use another GitHub account',
  help: {
    connect: {
      body: 'Releases and approvals carry your name on GitHub. The connection covers only the Luva UI repository and ends after 8 hours, then you connect again.',
      steps: [],
    },
    'no-access': {
      body: 'You are an admin of Luva UI, but this page also needs a GitHub account with write access to the repository.',
      steps: [
        'If another GitHub account of yours is already in the repository, choose Use another GitHub account.',
        'If not, ask whoever manages the repository to add you with write access, accept the invitation in the email, then choose Try again.',
      ],
    },
    'app-access': {
      body: 'Whoever manages the organization on GitHub fixes this once.',
      steps: [
        'Open the settings of the GitHub App and set Actions and Deployments to Read and write.',
        'Install the app on this repository, or accept the new permissions if it is installed.',
        'Come back here and choose Try again.',
      ],
    },
    'not-configured': {
      body: 'Do these three steps once. Never send a key in a chat.',
      steps: [
        'On GitHub, open the existing app marketplace-control-room, do not create another one. Change its Callback URL and set Actions and Deployments to Read and write. docs/CONTROL_ROOM_SETUP.md has every step.',
        'On Vercel, add GITHUB_APP_CLIENT_ID and GITHUB_APP_CLIENT_SECRET of the app to the web and API project, then release a build made after that.',
        'For previews, turn on Protection Bypass for Automation in both projects. Store the admin project key in the web and API project as VERCEL_ADMIN_BYPASS_SECRET.',
      ],
    },
  },
}

export const controlRoomProblems = { vi, en }
