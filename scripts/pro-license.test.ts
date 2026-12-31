import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { LUVA_PRO_LICENSE_TEXT as mobileText } from '../apps/mobile/src/i18n/pages/pro-license-text'
import { LUVA_PRO_LICENSE_TEXT as webText } from '../apps/web/i18n/messages/docs/pro-license-text'

test('web and mobile show the Pro license that ships with releases', () => {
  const text = readFileSync(resolve(import.meta.dir, '../licenses/LUVA-PRO-LICENSE.txt'), 'utf8')
  expect(webText).toBe(text.trimEnd())
  expect(mobileText).toBe(text.trimEnd())
})
