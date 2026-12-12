import { expect, test } from '@playwright/test'

const realWebcamEnabled = process.env.ANATOMIZED_REAL_WEBCAM === '1'

test.skip(!realWebcamEnabled, 'Set ANATOMIZED_REAL_WEBCAM=1 to run physical webcam verification.')

test('physical webcam initializes local MediaPipe and releases every resource on disable', async ({ page }) => {
  test.setTimeout(120000)
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))

  await page.goto('/')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Muscular System' }).click()
  await page.getByRole('button', { name: /^Open .+ lesson$/ }).first().click()
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-ready', 'true', { timeout: 30000 })

  const toggle = page.getByTestId('gesture-toggle-button')
  await toggle.click()
  await page.waitForFunction(() => {
    const snap = window.__ANATOMIZED_GESTURE_DEBUG__?.getSnapshot()
    return snap && snap.state !== 'initializing' && snap.state !== 'camera-error' && snap.activeCamera
  }, undefined, { timeout: 90000 })

  const snap = await page.evaluate(() => window.__ANATOMIZED_GESTURE_DEBUG__!.getSnapshot())
  expect(snap.state).not.toBe('camera-error')
  expect(snap.telemetry.workerMode === 'worker' || snap.telemetry.workerMode === 'main-thread').toBe(true)
  expect(pageErrors).toEqual([])

  await toggle.click()
  await expect(page.getByTestId('gesture-tracker-panel')).toHaveCount(0)
  const after = await page.evaluate(() => window.__ANATOMIZED_GESTURE_DEBUG__?.getSnapshot())
  expect(after?.activeCamera).toBe(false)
})
