import { expect, test, type Page } from '@playwright/test'

const storageKey = 'an-atomized-progress'

async function openSkeleton(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'CHAPTERS:' })).toBeVisible()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
}

test('shows the approved terminal reconstruction and a single entry action', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page).toHaveTitle('AN-ATOMIZED')
  await expect(page.getByRole('heading', { name: 'AN-ATOMIZED' })).toBeVisible()
  const terminal = page.getByRole('main')
  await expect(terminal).toHaveClass('terminal-opening')
  await expect(terminal).toHaveAttribute('data-ready', 'true')
  await expect(terminal.locator('.terminal-matrix pre')).toHaveCount(3)
  await expect(terminal.locator('.terminal-boot span.terminal-sync')).toContainText('matrix')
  await expect(terminal.getByRole('button')).toHaveCount(1)
  await expect(terminal.getByRole('button', { name: 'Unseal archive', exact: true })).toBeVisible()
  await expect(terminal.locator('canvas')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('locks unavailable chapters and provides back navigation through lessons and title', async ({ page }) => {
  await openSkeleton(page)
  await page.getByRole('button', { name: 'Back to chapters' }).click()
  await expect(page.getByRole('button', { name: ', not available yet', exact: false })).toHaveCount(8)
  const locked = page.getByRole('button', { name: 'Nervous System, not available yet' })
  await expect(locked).toBeDisabled()
  await expect(locked).toContainText('Locked')
  await expect(page.getByRole('button', { name: 'Open Muscular System' })).toBeEnabled()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  await expect(page.getByRole('heading', { name: 'Name this bone' })).toBeVisible()
  await page.getByRole('button', { name: 'Exit challenge' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Back to chapters' }).click()
  await page.getByRole('button', { name: 'Back to title' }).click()
  await expect(page.getByRole('heading', { name: 'AN-ATOMIZED' })).toBeVisible()
})

test('omits fabricated dashboard content and shows real source attribution in the challenge', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Dashboard', exact: true })).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toHaveCount(0)
  await expect(page.locator('.stat-tile, .system-status, .profile-card, .session-chip')).toHaveCount(0)
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await expect(page.getByRole('button', { name: 'Atlas reference', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  await expect(page.locator('.challenge-attribution')).toContainText('adult-male reference model')
  await expect(page.getByRole('link', { name: /BodyParts3D.*CC BY-SA 2\.1 JP/ })).toHaveAttribute(
    'href', 'https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en',
  )
})

test('opens Skull through the lesson route without recording an uncompleted attempt', async ({ page }) => {
  await openSkeleton(page)
  const snapshot = () => page.evaluate(key => localStorage.getItem(key), storageKey)
  const before = await snapshot()
  await expect(page.getByRole('button', { name: 'Progress', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  const answer = page.getByRole('textbox', { name: 'Your answer' })
  await expect(answer).toBeEnabled({ timeout: 20_000 })
  await expect(page.getByRole('button', { name: 'Challenge', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Exit challenge' }).click()
  expect(await snapshot()).toBe(before)
})

test('exposes identification cues and anatomy feedback at desktop width and restores input focus', async ({ page }) => {
  await page.setViewportSize({ width: 896, height: 900 })
  await openSkeleton(page)
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  const answer = page.getByRole('textbox', { name: 'Your answer' })
  await expect(answer).toBeEnabled({ timeout: 20_000 })
  await answer.fill('mandible')
  await answer.press('Enter')
  const feedback = page.getByRole('status', { name: 'Incorrect answer for Frontal bone' })
  await expect(feedback).toContainText('Expected: Frontal bone')
  await expect(feedback).toContainText('You answered: mandible')
  await expect(feedback).toContainText('Identification cue')
  await expect(feedback).toContainText('Location')
  await feedback.getByRole('button', { name: 'Try again' }).click()
  await expect(feedback).toHaveCount(0)
  await expect(answer).toBeFocused()
  await expect(answer).toHaveValue('')
})

test('the mobile lesson grid lists the supported regions without console errors or overflow', async ({ page }) => {
  const errors: string[] = []
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('pageerror', error => errors.push(error.message))
  await page.setViewportSize({ width: 390, height: 844 })
  await openSkeleton(page)
  await expect(page.getByRole('button', { name: /^Open .+ lesson$/ })).toHaveText([
    '01Skull', '02Spine', '03Ribs', '04Arms', '05Legs', '06Pelvis', '07Hands', '08Feet',
  ])
  await expect(page.getByRole('button', { name: 'Progress', exact: true })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  expect(errors).toEqual([])
})

test('keeps keyboard focus visible and honors reduced-motion preferences', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByRole('main')).toHaveAttribute('data-ready', 'true')
  const start = page.getByRole('button', { name: 'Unseal archive', exact: true })
  await page.keyboard.press('Tab')
  await expect(start).toBeFocused()
  await expect(start).toHaveCSS('outline-style', 'solid')
  await expect(start).toHaveCSS('transition-duration', '0s')
})

test('announces the deferred challenge until the module and its model are available', async ({ page }) => {
  let release = () => {}
  const moduleReady = new Promise<void>(resolve => { release = resolve })
  await page.route(/\/SkullChallenge(?:\.tsx|-[\w-]+\.js)/, async route => {
    await moduleReady
    await route.continue()
  })
  await openSkeleton(page)
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  try {
    await expect(page.getByRole('status')).toHaveText('Preparing identification…')
  } finally {
    release()
  }
  await expect(page.getByRole('textbox', { name: 'Your answer' })).toBeEnabled({ timeout: 20_000 })
})
