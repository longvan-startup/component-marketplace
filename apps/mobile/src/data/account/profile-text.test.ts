import { expect, test } from 'bun:test'

import { profileInitials, safeAvatarUrl } from './profile-text'

test('initials come from the name, then the email', () => {
  expect(profileInitials('Văn Đào', 'a@b.co')).toBe('VĐ')
  expect(profileInitials('  luva ', 'a@b.co')).toBe('L')
  expect(profileInitials('', 'zed@b.co')).toBe('Z')
})

test('only https photos are shown', () => {
  expect(safeAvatarUrl('https://a.b/c.png')).toBe('https://a.b/c.png')
  expect(safeAvatarUrl('http://a.b/c.png')).toBeNull()
  expect(safeAvatarUrl('javascript:alert(1)')).toBeNull()
  expect(safeAvatarUrl(null)).toBeNull()
})
