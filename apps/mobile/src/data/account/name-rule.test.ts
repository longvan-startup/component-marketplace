import { expect, test } from 'bun:test'

import { NAME_MAX, nameProblem } from './name-rule'

test('a name must have 1 to 100 characters after trimming', () => {
  expect(nameProblem('   ')).toBe('empty')
  expect(nameProblem(` ${'a'.repeat(NAME_MAX)} `)).toBeNull()
  expect(nameProblem('a'.repeat(NAME_MAX + 1))).toBe('too-long')
})
