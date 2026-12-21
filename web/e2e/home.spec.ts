import { test, expect } from '@playwright/test'

test('home renders within viewport', async ({ page }, info) => {
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'AquaTrace' })).toBeVisible()
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true)
  expect(errors).toEqual([])
  await page.screenshot({ path: info.outputPath('home.png') })
})
