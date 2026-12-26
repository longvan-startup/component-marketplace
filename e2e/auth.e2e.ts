import { expect } from '@playwright/test'
import { newEmail, PASSWORD, text, verificationLink } from './support/account'
import { test } from './support/test'

const { authForms, layout } = text

test('register, verify the email, sign out and sign in again', async ({ page }) => {
  const email = newEmail('register')

  await page.goto('/register')
  await page.getByLabel(authForms.name).fill('E2E Register')
  await page.getByLabel(authForms.email, { exact: true }).fill(email)
  await page.getByLabel(authForms.password, { exact: true }).fill(PASSWORD)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: authForms.createAccount }).click()
  await expect(page.getByText(authForms.created(email))).toBeVisible()

  await page.goto(await verificationLink(email))
  await page.goto('/')
  const accountMenu = page.getByRole('button', { name: layout.accountMenu })
  await accountMenu.click()
  await page.getByRole('menuitem', { name: layout.signOut }).click()
  await expect(accountMenu).toBeHidden()

  await page.goto('/login')
  await page.getByLabel(authForms.email, { exact: true }).fill(email)
  await page.getByLabel(authForms.password, { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: authForms.signIn, exact: true }).click()
  await expect(page).toHaveURL('/')
  await expect(accountMenu).toContainText('E2E Register')
})

test('a wrong password shows an error and does not sign in', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel(authForms.email, { exact: true }).fill(newEmail('nobody'))
  await page.getByLabel(authForms.password, { exact: true }).fill('not-the-password')
  await page.getByRole('button', { name: authForms.signIn, exact: true }).click()
  await expect(page.getByText(authForms.wrongCredentials)).toBeVisible()
  await expect(page).toHaveURL('/login')
})
