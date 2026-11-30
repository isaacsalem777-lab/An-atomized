import { expect, test, type Page } from '@playwright/test'

const STORAGE_KEY = 'an-atomized-progress'

async function readStoredProgress(page: Page) {
  const raw = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)
  return JSON.parse(raw ?? '{}')
}

async function completeGenericChallenge(page: Page) {
  const stageText = await page.locator('.challenge-stage-count').textContent()
  const total = Number(stageText?.split('/')[1]?.trim() ?? '0')
  expect(total).toBeGreaterThan(1)

  for (let index = 0; index < total; index += 1) {
    await page.locator('#challenge-answer').fill('not an anatomical structure')
    await page.locator('#challenge-answer').press('Enter')
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
    await page.getByRole('button', { name: 'Continue' }).click()
  }

  await expect(page.getByRole('heading', { name: 'Lesson Review' })).toBeVisible()
  await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Completion')
}

async function openLesson(page: Page, lessonName = 'Skull') {
  await page.goto('/')
  await page.getByRole('button', { name: /^Start/ }).click()
  await expect(page.getByRole('heading', { name: 'CHAPTERS:' })).toBeVisible()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await expect(page.getByRole('heading', { name: 'Chapter 1 — Skeleton' })).toBeVisible()
  await page.getByRole('button', { name: `Open ${lessonName} lesson` }).click()

  if (lessonName !== 'Skull') {
    await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Learn')
    await page.getByRole('button', { name: 'Start Practice' }).click()
    await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Practice')
    await expect(page.getByRole('heading', { name: 'Practice identification' })).toBeVisible()
    await page.getByRole('button', { name: 'Start Challenge' }).click()
    await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Challenge')
  }

  const heading = lessonName === 'Skull' ? 'Name this bone' : 'Name the highlighted bone'
  await expect(page.getByRole('heading', { name: heading })).toBeVisible()
}

test('uses the single approved route from Atlas to Skull Challenge', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: /^Start/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toHaveCount(1)
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Challenge', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open Atlas', exact: true })).toHaveCount(0)

  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'CHAPTERS:' })).toBeVisible()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await expect(page.getByRole('heading', { name: 'Chapter 1 — Skeleton' })).toBeVisible()
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  await expect(page.getByRole('heading', { name: 'Name this bone' })).toBeVisible()
  await expect(page.getByTestId('challenge-answer')).toBeVisible()

  await page.getByRole('button', { name: 'Progress', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'No progress recorded yet' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Progress', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Challenge', exact: true })).toHaveCount(0)
})

test('physical Enter, submit button, and on-screen Enter all submit without reloading', async ({ page }) => {
  await openLesson(page, 'Spine')
  const startingUrl = page.url()
  await page.evaluate(() => {
    ;(window as unknown as { __milestoneOneMarker?: string }).__milestoneOneMarker = 'preserved'
  })

  const input = page.locator('#challenge-answer')
  const feedback = page.locator('#challenge-feedback')

  await input.fill('not an anatomical structure')
  await input.press('Enter')
  await expect(feedback).toContainText('Not quite.')
  await expect(feedback).toContainText('Choose Continue')
  expect(page.url()).toBe(startingUrl)
  expect(await page.evaluate(() => (window as unknown as { __milestoneOneMarker?: string }).__milestoneOneMarker)).toBe('preserved')
  await expect(input).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Submit answer' })).toBeDisabled()

  await page.getByRole('button', { name: 'Continue' }).click()
  await input.fill('still not an anatomical structure')
  await page.getByRole('button', { name: 'Submit answer' }).click()
  await expect(feedback).toContainText('Not quite.')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()

  await page.getByRole('button', { name: 'Continue' }).click()
  await input.fill('third invalid answer')
  await page.getByRole('button', { name: 'Enter', exact: true }).click()
  await expect(feedback).toContainText('Not quite.')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
})

test('incorrect answer reveals the answer, waits for Continue, and announces the next structure', async ({ page }) => {
  await openLesson(page, 'Pelvis')

  const stageCount = page.locator('.challenge-stage-count')
  const initialStage = await stageCount.textContent()
  const progressbar = page.getByRole('progressbar')
  await expect(progressbar).toHaveAttribute('aria-valuetext', /Structure 1 of \d+:/)

  await page.locator('#challenge-answer').fill('not an anatomical structure')
  await page.locator('#challenge-answer').press('Enter')

  await expect(page.locator('#challenge-feedback')).toContainText('Not quite. The answer is')
  await expect(page.locator('#challenge-feedback')).toContainText('Choose Continue')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
  await expect(stageCount).toHaveText(initialStage ?? '')

  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(stageCount).not.toHaveText(initialStage ?? '')
  await expect(page.locator('#challenge-feedback')).toContainText(/Structure 2 of \d+:/)
  await expect(progressbar).toHaveAttribute('aria-valuetext', /Structure 2 of \d+:/)
})

test('correct answer announces the Continue action and does not auto-advance', async ({ page }) => {
  await openLesson(page, 'Pelvis')

  const stageCount = page.locator('.challenge-stage-count')
  const initialStage = await stageCount.textContent()
  const progressbar = page.getByRole('progressbar')
  const valueText = await progressbar.getAttribute('aria-valuetext')
  const answer = valueText?.match(/^Structure \d+ of \d+: (.+)$/)?.[1]
  expect(answer).toBeTruthy()

  await page.locator('#challenge-answer').fill(answer ?? '')
  await page.locator('#challenge-answer').press('Enter')

  await expect(page.locator('#challenge-feedback')).toContainText('Correct.')
  await expect(page.locator('#challenge-feedback')).toContainText('Choose Continue')
  await expect(stageCount).toHaveText(initialStage ?? '')
  await page.waitForTimeout(1000)
  await expect(stageCount).toHaveText(initialStage ?? '')

  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(stageCount).not.toHaveText(initialStage ?? '')
})

test('final Continue records the attempt and opens Review', async ({ page }) => {
  test.setTimeout(60000)
  await openLesson(page, 'Pelvis')
  await completeGenericChallenge(page)

  const stored = await readStoredProgress(page)
  const attempt = stored.chapters['1'].lessons.pelvis.bestAttempt
  expect(stored.chapters['1'].lessons.pelvis.attemptCount).toBe(1)
  const averageSeconds = `${(attempt.averageTimePerAnswer / 1000).toFixed(1)}s`
  const averageStat = page.locator('.completion-stat', { hasText: 'Avg per answer' })
  await expect(averageStat.locator('.completion-stat-value')).toHaveText(averageSeconds)
})

test('retry from Completion records another attempt', async ({ page }) => {
  test.setTimeout(90000)
  await openLesson(page, 'Pelvis')
  await completeGenericChallenge(page)

  const first = await readStoredProgress(page)
  expect(first.chapters['1'].lessons.pelvis.attemptCount).toBe(1)

  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('heading', { name: 'Name the highlighted bone' })).toBeVisible()
  await completeGenericChallenge(page)

  const second = await readStoredProgress(page)
  expect(second.chapters['1'].lessons.pelvis.attemptCount).toBe(2)
  const attemptsStat = page.locator('.completion-stat', { hasText: 'Attempts' })
  await expect(attemptsStat.locator('.completion-stat-value')).toHaveText('2')
})
