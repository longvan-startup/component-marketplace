/** Bilingual UI copy for the Community Live Chat (/chat) workspace. */
import type { Locale } from '@marketplace/web-kit/i18n/config'

const vi = {
  metaTitle: 'Chat trực tiếp | Luva UI',
  metaDescription:
    'Trao đổi realtime theo kênh về UI motion, cài đặt component và góp ý nhanh cùng cộng đồng Luva UI.',
  eyebrow: 'PHÒNG TRAO ĐỔI TRỰC TIẾP',
  title: 'Live Chat',
  subtitle: 'Hỏi nhanh theo thời gian thực. Chủ đề dài có kết luận hãy mở bài bên Diễn đàn.',
  channelsLabel: 'Kênh chat',
  onlineCount: (n: number) => `${n} đang hoạt động`,
  promoteToForum: 'Mở chủ đề ở Diễn đàn',
  viewThread: 'Xem chủ đề liên kết',
  viewComponent: 'Mở component',
  placeholder: (channel: string) => `Nhắn tin vào ${channel}... (Enter để gửi)`,
  send: 'Gửi',
  deletedMessage: 'Tin nhắn đã được thu hồi.',
  channelDescriptions: {
    general: 'Trò chuyện chung về UI craft, thiết kế tương tác và cập nhật Luva UI.',
    'frontend-help': 'Hỏi đáp nhanh về GSAP, Tailwind v4, React Native Reanimated và CLI.',
    showcase: 'Chia sẻ nhanh demo, GIF và màn hình bạn vừa dựng bằng Luva UI.',
    feedback: 'Báo lỗi nhanh, góp ý hiệu ứng và trải nghiệm Sáng/Tối.',
  },
  autoReply:
    'Tin nhắn của bạn đã được lưu cục bộ ở chế độ xem trước. Khi API WebSocket theo RFC-01 hoàn tất, mọi người trong kênh sẽ nhận tin tức thời!',
  wsConnected: 'Trực tuyến (WebSocket)',
  wsConnecting: 'Đang kết nối...',
  wsReconnecting: 'Đang kết nối lại...',
  wsOffline: 'Ngoại tuyến',
  signInToChat: 'Đăng nhập để tham gia trò chuyện trực tiếp trong kênh này.',
}

type ChatMessages = typeof vi

const en: ChatMessages = {
  metaTitle: 'Live Chat | Luva UI',
  metaDescription:
    'Real-time channels for UI motion questions, component setups, and quick feedback in the Luva UI community.',
  eyebrow: 'REAL-TIME LOUNGE',
  title: 'Live Chat',
  subtitle: 'Quick real-time discussions. Move deeper questions with answers into the Forum.',
  channelsLabel: 'Channels',
  onlineCount: (n: number) => `${n} active`,
  promoteToForum: 'Promote to Forum',
  viewThread: 'Open linked thread',
  viewComponent: 'Open component',
  placeholder: (channel: string) => `Message ${channel}... (Press Enter to send)`,
  send: 'Send',
  deletedMessage: 'Message removed.',
  channelDescriptions: {
    general: 'General chat on UI craft, interaction design, and Luva UI updates.',
    'frontend-help': 'Quick help with GSAP, Tailwind v4, React Native Reanimated, and CLI.',
    showcase: 'Drop quick demos, clips, and screens built with Luva UI.',
    feedback: 'Quick bug reports, motion tweaks, and Light/Dark polish ideas.',
  },
  autoReply:
    'Saved locally in preview mode. Once the RFC-01 WebSocket API goes live, everyone in this channel receives messages instantly!',
  wsConnected: 'Live (WebSocket)',
  wsConnecting: 'Connecting...',
  wsReconnecting: 'Reconnecting...',
  wsOffline: 'Offline',
  signInToChat: 'Sign in to join the live chat in this channel.',
}

export const communityChat: Record<Locale, ChatMessages> = { vi, en }
