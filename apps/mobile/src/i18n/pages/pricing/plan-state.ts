/** What the plan buttons say for each plan state. Same copy as the web. */
const vi = {
  checking: 'Đang kiểm tra gói…',
  inPro: 'Đã gồm trong Pro',
  upgrade: 'Nâng cấp lên Pro',
  upgrading: 'Đang nâng cấp…',
  upgradeNote: 'Bản mô phỏng, không thu tiền thật.',
  proUntil: (date: string) => `Pro đến ${date}`,
  canceledUntil: (date: string) => `Đã hủy, còn dùng đến ${date}`,
  sessionExpired: 'Phiên đã hết hạn. Hãy đăng nhập lại.',
  planConflict: 'Gói đang dùng chu kỳ khác nên chưa đổi được.',
  actionFailed: 'Chưa thực hiện được. Vui lòng thử lại.',
}

const en: typeof vi = {
  checking: 'Checking your plan…',
  inPro: 'Included in Pro',
  upgrade: 'Upgrade to Pro',
  upgrading: 'Upgrading…',
  upgradeNote: 'A simulation, no real charge.',
  proUntil: (date) => `Pro until ${date}`,
  canceledUntil: (date) => `Canceled, active until ${date}`,
  sessionExpired: 'Your session has expired. Sign in again.',
  planConflict: 'Your plan uses a different billing cycle, so it cannot change yet.',
  actionFailed: 'That did not go through. Please try again.',
}

export const planState = { vi, en }
