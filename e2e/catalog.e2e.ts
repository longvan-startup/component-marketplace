import { expect } from '@playwright/test'
import { text } from './support/account'
import { test } from './support/test'

const { catalog, craft, demo } = text

test('open a component from the catalog and run its demo', async ({ page }) => {
  await page.goto('/components')
  await page.getByRole('button', { name: demo.open('Stone Skip') }).click()

  const popup = page.getByRole('dialog')
  await expect(popup).toBeVisible()
  await expect(page).toHaveURL(/[?&]open=stone-skip/)

  // The demo runs in a sandboxed iframe. Throwing the stone must raise the best score.
  const frame = popup.frameLocator('iframe')
  const best = frame.locator('dl > div', { hasText: craft.stoneSkip.labels.best }).locator('dd')
  await expect(best).toHaveText('0')
  await frame.getByRole('button', { name: craft.stoneSkip.labels.throwLabel }).click()
  await expect(best).not.toHaveText('0')

  await popup.getByRole('button', { name: demo.popup.close, exact: true }).click()
  await expect(popup).toBeHidden()
})

test('the Pro filter shows only Pro components', async ({ page }) => {
  await page.goto('/components')
  const card = (name: string) => page.getByRole('button', { name: demo.open(name) })
  await expect(card('Stone Skip')).toBeVisible()

  await page.getByRole('button', { name: catalog.tierPro, exact: true }).click()
  await expect(card('Split-Flap Board')).toBeVisible()
  await expect(card('Stone Skip')).toBeHidden()
})
