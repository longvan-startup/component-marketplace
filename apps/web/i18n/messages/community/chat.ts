/** UI copy of the Community chat. */
import type { Locale } from '@marketplace/web-kit/i18n/config'

const vi = {
  metaTitle: 'Chat trực tiếp | Luva UI',
  metaDescription:
    'Trao đổi realtime theo kênh về UI motion, cài đặt component và góp ý nhanh cùng cộng đồng Luva UI.',
  viewThread: 'Xem bài viết',
  placeholder: (name: string) => `Nhắn vào ${name}`,
  send: 'Gửi',
  empty: 'Chưa có tin nhắn nào.',
  deletedMessage: 'Tin nhắn đã được thu hồi.',
  previewOnly: 'Bản xem thử: tin nhắn chỉ lưu trên máy này.',
  signInToChat: 'Đăng nhập để nhắn tin.',
}

type ChatMessages = typeof vi

const en: ChatMessages = {
  metaTitle: 'Live Chat | Luva UI',
  metaDescription:
    'Real-time channels for UI motion questions, component setups, and quick feedback in the Luva UI community.',
  viewThread: 'View post',
  placeholder: (name: string) => `Message ${name}`,
  send: 'Send',
  empty: 'No messages yet.',
  deletedMessage: 'Message removed.',
  previewOnly: 'Preview: messages are only saved on this device.',
  signInToChat: 'Sign in to send a message.',
}

export const communityChat: Record<Locale, ChatMessages> = { vi, en }
