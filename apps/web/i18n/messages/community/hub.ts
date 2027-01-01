/** UI copy of the Community menu and the component groups. */
import type { Locale } from '@marketplace/web-kit/i18n/config'

const vi = {
  navLabel: 'Cộng đồng',
  openMenu: 'Mở menu Cộng đồng',
  closeMenu: 'Đóng menu Cộng đồng',
  feed: 'Bảng tin',
  announcements: 'Thông báo',
  findGroups: 'Tìm nhóm',
  groupsOf: (kind: string) => `Nhóm ${kind}`,
  noneJoined: 'Nhóm bạn tham gia sẽ nằm ở đây.',
  searchComponents: 'Tìm component',
  noComponents: 'Không có component nào khớp.',
  join: 'Tham gia',
  joinGroup: (name: string) => `Tham gia ${name}`,
  joined: 'Đã tham gia',
  members: 'Thành viên',
  closeMembers: 'Đóng danh sách thành viên',
  membersNote: 'Người khác hiện ở đây khi họ đăng bài hoặc chat trong nhóm.',
  you: 'Bạn',
  copyLink: 'Chép link',
  linkCopied: 'Đã chép link',
  turnIntoPost: 'Mở thành bài viết',
  copy: 'Chép',
  copied: 'Đã chép',
  groupTabs: {
    guide: 'Cài đặt',
    help: 'Hỏi đáp',
    showcase: 'Khoe sản phẩm',
    ideas: 'Ý tưởng',
    chat: 'Chat',
  },
  channelNames: {
    general: 'Chat chung',
    'frontend-help': 'Hỏi nhanh',
    showcase: 'Khoe demo',
    feedback: 'Góp ý',
  } as Record<string, string>,
}

export type CommunityHubMessages = typeof vi

const en: CommunityHubMessages = {
  navLabel: 'Community',
  openMenu: 'Open the Community menu',
  closeMenu: 'Close the Community menu',
  feed: 'Feed',
  announcements: 'Announcements',
  findGroups: 'Find groups',
  groupsOf: (kind: string) => `${kind} groups`,
  noneJoined: 'Groups you join show up here.',
  searchComponents: 'Search components',
  noComponents: 'No component matches.',
  join: 'Join',
  joinGroup: (name: string) => `Join ${name}`,
  joined: 'Joined',
  members: 'Members',
  closeMembers: 'Close the member list',
  membersNote: 'Other people show up here once they post or chat in the group.',
  you: 'You',
  copyLink: 'Copy link',
  linkCopied: 'Link copied',
  turnIntoPost: 'Turn into a post',
  copy: 'Copy',
  copied: 'Copied',
  groupTabs: {
    guide: 'Install',
    help: 'Q&A',
    showcase: 'Showcase',
    ideas: 'Ideas',
    chat: 'Chat',
  },
  channelNames: {
    general: 'General chat',
    'frontend-help': 'Quick help',
    showcase: 'Demos',
    feedback: 'Feedback',
  },
}

export const communityHub: Record<Locale, CommunityHubMessages> = { vi, en }
