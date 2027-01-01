/** UI copy of the Community chat, same wording as the web. */
import type { Locale } from '../dictionary'

const vi = {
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
  viewThread: 'View post',
  placeholder: (name: string) => `Message ${name}`,
  send: 'Send',
  empty: 'No messages yet.',
  deletedMessage: 'Message removed.',
  previewOnly: 'Preview: messages are only saved on this device.',
  signInToChat: 'Sign in to send a message.',
}

export const communityChat: Record<Locale, ChatMessages> = { vi, en }
