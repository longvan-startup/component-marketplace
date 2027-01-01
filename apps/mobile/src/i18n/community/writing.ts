/** UI copy of reactions, pictures and the emoji picker, same wording as the web. */
import type { ReactionKind } from '@marketplace/shared'
import type { EmojiGroupId } from '@marketplace/shared/emoji'

import type { Locale } from '../dictionary'

const reactionsVi: Record<ReactionKind, string> = {
  like: 'Thích',
  love: 'Yêu thích',
  care: 'Thương thương',
  haha: 'Haha',
  wow: 'Wow',
  sad: 'Buồn',
  angry: 'Phẫn nộ',
}
const reactionsEn: Record<ReactionKind, string> = {
  like: 'Like',
  love: 'Love',
  care: 'Care',
  haha: 'Haha',
  wow: 'Wow',
  sad: 'Sad',
  angry: 'Angry',
}
const groupsVi: Record<EmojiGroupId, string> = {
  faces: 'Mặt cười và con người',
  nature: 'Động vật và thiên nhiên',
  food: 'Đồ ăn và thức uống',
  play: 'Hoạt động',
  travel: 'Du lịch và địa điểm',
  things: 'Đồ vật',
  signs: 'Biểu tượng',
}
const groupsEn: Record<EmojiGroupId, string> = {
  faces: 'Smileys and people',
  nature: 'Animals and nature',
  food: 'Food and drink',
  play: 'Activities',
  travel: 'Travel and places',
  things: 'Objects',
  signs: 'Symbols',
}

const vi = {
  closeBar: 'Đóng',
  closeEmoji: 'Đóng bảng biểu tượng',
  reactions: reactionsVi,
  reactionBar: 'Chọn cảm xúc',
  reactionCount: (n: number) => `${n} lượt bày tỏ cảm xúc`,
  addPicture: 'Thêm ảnh',
  removePicture: 'Bỏ ảnh',
  sendingPicture: 'Đang gửi ảnh',
  picture: (n: number, total: number) => `Ảnh ${n} trên ${total}`,
  closePicture: 'Đóng ảnh',
  pictureProblems: {
    unreadable: 'Không đọc được ảnh này. Hãy thử ảnh JPG, PNG hoặc WebP.',
    unavailable: 'Chưa gửi được ảnh lúc này. Bạn vẫn có thể đăng chữ.',
  },
  addEmoji: 'Thêm biểu tượng cảm xúc',
  searchEmoji: 'Tìm biểu tượng cảm xúc',
  noEmoji: 'Không có biểu tượng nào khớp.',
  recentEmoji: 'Dùng gần đây',
  emojiGroups: groupsVi,
}

const en: typeof vi = {
  closeBar: 'Close',
  closeEmoji: 'Close emoji',
  reactions: reactionsEn,
  reactionBar: 'Choose a reaction',
  reactionCount: (n: number) => (n === 1 ? '1 reaction' : `${n} reactions`),
  addPicture: 'Add pictures',
  removePicture: 'Remove picture',
  sendingPicture: 'Sending picture',
  picture: (n: number, total: number) => `Picture ${n} of ${total}`,
  closePicture: 'Close picture',
  pictureProblems: {
    unreadable: 'This picture could not be read. Try a JPG, PNG or WebP.',
    unavailable: 'Pictures cannot be sent right now. You can still post text.',
  },
  addEmoji: 'Add emoji',
  searchEmoji: 'Search emoji',
  noEmoji: 'No emoji match.',
  recentEmoji: 'Recently used',
  emojiGroups: groupsEn,
}

export const communityWriting: Record<Locale, typeof vi> = { vi, en }
