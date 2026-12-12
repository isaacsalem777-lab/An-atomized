import { expect, test, type Page } from '@playwright/test'

const storageKey = 'an-atomized-progress'

async function storedProgress(page: Page) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{}'), storageKey)
}

async function openLesson(page: Page, lesson = 'Skull') {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Unseal archive', exact: true })).toHaveCount(1)
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'CHAPTERS:' })).toBeVisible()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Atlas reference', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: `Open ${lesson} lesson`, exact: true }).click()
  const challenge = page.getByRole('region', { name: `${lesson} identification challenge` })
  await expect(challenge.getByRole('heading', { name: 'Name this bone' })).toBeVisible()
  await expect(challenge.getByRole('textbox', { name: 'Your answer' })).toBeEnabled({ timeout: 20_000 })
  return challenge
}

async function finishPelvis(page: Page) {
  const input = page.getByRole('textbox', { name: 'Your answer' })
  await expect(input).toBeEnabled({ timeout: 20_000 })
  await input.fill('hip bone')
  await input.press('Enter')
  await expect(page.getByRole('heading', { name: 'Pelvis Challenge Complete' })).toBeVisible()
  await expect(page.locator('.challenge-complete-summary')).toContainText('1 / 1')
}

test('uses the single approved route from the terminal title to Skull identification', async ({ page }) => {
  const challenge = await openLesson(page)
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open Atlas', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Progress', exact: true })).toHaveCount(0)
  await expect(challenge.getByRole('group', { name: 'On-screen keyboard' })).toBeVisible()
  expect((await storedProgress(page)).chapters?.['1']?.lessons?.skull).toBeUndefined()
})

test('physical Enter, submit button, and on-screen Enter submit without reloading', async ({ page }) => {
  const challenge = await openLesson(page, 'Spine')
  const startingUrl = page.url()
  await page.evaluate(() => {
    (window as Window & { milestoneMarker?: string }).milestoneMarker = 'preserved'
  })
  const input = challenge.getByRole('textbox', { name: 'Your answer' })
  const feedback = challenge.locator('#challenge-feedback')
  const submitters = [
    () => input.press('Enter'),
    () => challenge.getByRole('button', { name: 'Submit answer' }).click(),
    () => challenge.getByRole('button', { name: 'Enter', exact: true }).click(),
  ]
  for (const [index, submit] of submitters.entries()) {
    await input.fill(`incorrect attempt ${index + 1}`)
    await submit()
    await expect(feedback).toContainText(`You answered: incorrect attempt ${index + 1}`)
    await expect(challenge.locator('.challenge-kicker')).toContainText('TARGET 01 /')
    await expect(input).toBeEnabled()
  }
  expect(page.url()).toBe(startingUrl)
  expect(await page.evaluate(() => (window as Window & { milestoneMarker?: string }).milestoneMarker)).toBe('preserved')
})

test('a wrong answer reveals the current structure and requires a correct retry to advance', async ({ page }) => {
  const challenge = await openLesson(page, 'Spine')
  const input = challenge.getByRole('textbox', { name: 'Your answer' })
  await input.fill('not an anatomical structure')
  await input.press('Enter')
  const feedback = challenge.locator('#challenge-feedback')
  await expect(feedback).toContainText('Expected:')
  await expect(feedback).toContainText('Identification cue')
  await expect(challenge.locator('.challenge-kicker')).toContainText('TARGET 01 /')
  await feedback.getByRole('button', { name: 'Try again' }).click()
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()
  await input.fill('Atlas (C1)')
  await input.press('Enter')
  await expect(challenge.locator('.challenge-kicker')).toContainText('TARGET 02 /')
})

test('announces a correct answer before automatically advancing to the next target', async ({ page }) => {
  const challenge = await openLesson(page, 'Spine')
  const input = challenge.getByRole('textbox', { name: 'Your answer' })
  await input.fill('Atlas (C1)')
  await input.press('Enter')
  const feedback = challenge.locator('#challenge-feedback')
  await expect(feedback).toHaveAttribute('aria-live', 'polite')
  await expect(feedback).toContainText('Correct. Moving to the next structure…')
  await expect(challenge.locator('.challenge-kicker')).toContainText('TARGET 02 /')
  await expect(input).toHaveValue('')
})

test('a completed identification records an attempt and displays the earned summary', async ({ page }) => {
  await openLesson(page, 'Pelvis')
  await finishPelvis(page)
  const record = (await storedProgress(page)).chapters['1'].lessons.pelvis
  expect(record.attemptCount).toBe(1)
  expect(record.bestAttempt.accuracy).toBe(1)
  expect(record.bestAttempt.total).toBeGreaterThan(0)
  expect(record.bestAttempt.averageTimePerAnswer).toBeGreaterThanOrEqual(0)
  await expect(page.locator('.challenge-complete-summary')).toContainText('Source structures highlighted')
})

test('Play again records a separate attempt while preserving mastery', async ({ page }) => {
  await openLesson(page, 'Pelvis')
  await finishPelvis(page)
  const first = (await storedProgress(page)).chapters['1'].lessons.pelvis
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(page.getByRole('heading', { name: 'Name this bone' })).toBeVisible()
  await finishPelvis(page)
  const second = (await storedProgress(page)).chapters['1'].lessons.pelvis
  expect(first.attemptCount).toBe(1)
  expect(second.attemptCount).toBe(2)
  expect(second.bestAttempt.accuracy).toBe(1)
  await page.getByRole('button', { name: 'Return to lessons' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
})
