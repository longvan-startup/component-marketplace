import { expect, test } from 'bun:test'

import { MAX_PHOTO_BYTES, type PickedPhoto, photoProblem } from './photo'

const photo: PickedPhoto = {
  uri: 'file:///a.png',
  width: 800,
  height: 600,
  type: 'image/png',
  bytes: MAX_PHOTO_BYTES,
}

test('a png up to 10 MB is accepted', () => {
  expect(photoProblem(photo)).toBeNull()
  expect(photoProblem({ ...photo, type: undefined, bytes: undefined })).toBeNull()
})

test('other types, larger files and empty photos are refused', () => {
  expect(photoProblem({ ...photo, type: 'image/heic' })).toBe('not-image')
  expect(photoProblem({ ...photo, bytes: MAX_PHOTO_BYTES + 1 })).toBe('too-large')
  expect(photoProblem({ ...photo, width: 0 })).toBe('unreadable')
})
