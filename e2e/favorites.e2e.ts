import { expect, type Page } from '@playwright/test'
import { signInNewUser, text } from './support/account'
import { test } from './support/test'

const { catalog } = text
const saveButton = (page: Page) =>
  page.getByRole('button', { name: catalog.saveComponent('Stone Skip') })
const unsaveButton = (page: Page) =>
  page.getByRole('button', { name: catalog.unsaveComponent('Stone Skip') })

test('a signed-in favorite is stored on the account', async ({ page, browser }) => {
  await signInNewUser(page.context(), 'favorite')
  await page.goto('/components')
  const saved = page.waitForResponse(
    (response) =>
      response.url().endsWith('/me/favorites/stone-skip') && response.request().method() === 'PUT',
  )
  await saveButton(page).click()
  expect((await saved).ok()).toBe(true)

  // Another browser with only the session cookie: nothing can come from localStorage.
  const other = await browser.newContext()
  await other.addCookies(await page.context().cookies())
  const otherPage = await other.newPage()
  await otherPage.goto('/components')
  await expect(unsaveButton(otherPage)).toBeVisible()
  await other.close()
})

test('a guest favorite moves to the account after sign-in', async ({ page }) => {
  await page.goto('/components')
  await saveButton(page).click()
  await expect(unsaveButton(page)).toBeVisible()

  await signInNewUser(page.context(), 'guest')
  await page.goto('/components')
  await expect(unsaveButton(page)).toBeVisible()
  await expect
    .poll(async () => (await page.request.get('/api/me/favorites')).json())
    .toMatchObject({ slugs: ['stone-skip'] })
})
