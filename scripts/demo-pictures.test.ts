import { expect, test } from 'bun:test'
import { Glob } from 'bun'

/* The catalog art in packages/web-kit draws these pictures in both apps. */
test('the admin app serves the same demo pictures as the marketplace', async () => {
  const root = new URL('../apps/', import.meta.url)
  const web = new URL('web/public/demo/', root)
  const admin = new URL('admin/public/demo/', root)
  const list = (dir: URL) => [...new Glob('**/*').scanSync(Bun.fileURLToPath(dir))].sort()

  expect(list(web).length).toBeGreaterThan(0)
  expect(list(admin)).toEqual(list(web))
  for (const path of list(web)) {
    expect(await Bun.file(new URL(path, admin)).text()).toBe(
      await Bun.file(new URL(path, web)).text(),
    )
  }
})
