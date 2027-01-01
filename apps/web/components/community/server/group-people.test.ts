import { expect, test } from 'bun:test'
import type { PublicAuthor } from '../../../features/community/community-types'
import { addPeople } from './group-people'

const person = (id: string, badge: PublicAuthor['badge'] = null) =>
  ({ id, name: id, badge }) as PublicAuthor

test('lists each writer of the group once, team first', () => {
  const known = new Map<string, PublicAuthor>()
  const people = addPeople(
    known,
    'stone-skip',
    [
      { author: person('linh', 'pro'), linkedComponentSlug: 'stone-skip' },
      { author: person('khanh'), linkedComponentSlug: 'other' },
      { author: null, linkedComponentSlug: 'stone-skip' },
    ],
    [
      { author: person('an'), componentSlug: 'stone-skip' },
      { author: person('linh', 'pro'), componentSlug: 'stone-skip' },
      { author: person('van', 'core'), componentSlug: 'stone-skip' },
    ],
  )
  expect(people.map(({ id }) => id)).toEqual(['van', 'linh', 'an'])
  expect(addPeople(known, 'stone-skip', [], [])).toHaveLength(3)
})
