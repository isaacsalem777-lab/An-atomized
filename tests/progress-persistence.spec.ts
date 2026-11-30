import { expect, test, type Page } from '@playwright/test'

const STORAGE_KEY = 'an-atomized-progress'

const skullAnswers = [
  'Frontal bone',
  'Parietal',
  'Temporal bone',
  'Occipital',
  'Ethmoid',
  'Sphenoid',
  'Zygomatic',
  'Maxilla bone',
  'Mandible',
  'Nasal bone',
  'Lacrimal',
  'Palatine bone',
  'Vomer',
  'Inferior nasal concha',
]

async function readStorage(page: Page): Promise<string> {
  return (await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)) ?? ''
}

async function openChapterLessons(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
}

async function openProgressFromLessons(page: Page) {
  await openChapterLessons(page)
  await page.getByRole('button', { name: 'Progress', exact: true }).click()
}

async function completeGenericLesson(page: Page) {
  await openChapterLessons(page)
  await page.getByRole('button', { name: 'Open Pelvis lesson' }).click()

  await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Learn')
  await page.getByRole('button', { name: 'Start Practice' }).click()
  await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Practice')
  await page.getByRole('button', { name: 'Start Challenge' }).click()
  await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Challenge')

  const stageText = await page.locator('.challenge-stage-count').textContent()
  const total = Number(stageText?.split('/')[1]?.trim() ?? '0')
  expect(total).toBeGreaterThan(1)

  const progressbar = page.getByRole('progressbar')
  const valueText = await progressbar.getAttribute('aria-valuetext')
  const firstAnswer = valueText?.match(/^Structure 1 of \d+: (.+)$/)?.[1]
  expect(firstAnswer).toBeTruthy()

  await page.locator('#challenge-answer').fill(firstAnswer ?? '')
  await page.locator('#challenge-answer').press('Enter')
  await expect(page.locator('#challenge-feedback')).toContainText('Correct.')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()

  for (let index = 1; index < total; index += 1) {
    await page.locator('#challenge-answer').fill('not an anatomical structure')
    await page.locator('#challenge-answer').press('Enter')
    await expect(page.locator('#challenge-feedback')).toContainText('Not quite.')
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
    await page.getByRole('button', { name: 'Continue' }).click()
  }

  await expect(page.getByRole('heading', { name: 'Lesson Review' })).toBeVisible()
  await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Completion')
  return { total }
}

async function expectGenericProgress(page: Page, total: number) {
  await expect(page.getByRole('heading', { name: 'Progress', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Learning progress' })).toBeVisible()
  await expect(page.locator('.progress-card')).toHaveCount(1)

  const card = page.locator('.progress-card')
  await expect(card).toContainText('pelvis')
  await expect(card.getByText('Attempts')).toBeVisible()
  await expect(card).toContainText(`1/${total}`)
  await expect(card).toContainText(`${Math.round(100 / total)}%`)
}

test('PP-1: a generic lesson attempt survives in-app navigation', async ({ page }) => {
  const { total } = await completeGenericLesson(page)
  const stored = await readStorage(page)
  const parsed = JSON.parse(stored)
  const attempt = parsed.chapters['1'].lessons.pelvis.bestAttempt
  expect(parsed.chapters['1'].lessons.pelvis.attemptCount).toBe(1)
  expect(attempt.total).toBe(total)
  expect(attempt.correct).toBe(1)
  expect(attempt.incorrect).toBe(total - 1)
  expect(attempt.accuracy).toBeCloseTo(1 / total)

  await page.getByRole('button', { name: 'Progress', exact: true }).click()
  await expectGenericProgress(page, total)

  await page.getByRole('button', { name: 'Back to lessons' }).click()
  await expect(page.getByRole('heading', { name: 'Chapter 1 — Skeleton' })).toBeVisible()
  await page.getByRole('button', { name: 'Progress', exact: true }).click()
  await expectGenericProgress(page, total)
  expect(await readStorage(page)).toBe(stored)
})

test('PP-2: a generic lesson attempt survives a full page reload', async ({ page }) => {
  const { total } = await completeGenericLesson(page)
  await page.getByRole('button', { name: 'Progress', exact: true }).click()
  await expectGenericProgress(page, total)
  const stored = await readStorage(page)

  await page.reload()
  await openProgressFromLessons(page)
  await expectGenericProgress(page, total)

  const parsed = JSON.parse(await readStorage(page))
  expect(parsed.chapters['1'].lessons.pelvis.attemptCount).toBe(1)
  expect(parsed.chapters['1'].lessons.pelvis.bestAttempt.accuracy).toBeCloseTo(1 / total)
  expect(await readStorage(page)).toBe(stored)
})

test('PP-3: a Skull Challenge attempt survives a full page reload', async ({ page }) => {
  test.setTimeout(120000)
  await openChapterLessons(page)
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()

  const input = page.getByTestId('challenge-answer')
  const targetLabel = page.locator('.challenge-answer-card .challenge-kicker')
  await expect(targetLabel).toHaveText('TARGET 01 / 14')

  for (let index = 0; index < skullAnswers.length; index += 1) {
    await input.fill(skullAnswers[index])
    await input.press('Enter')
    if (index < skullAnswers.length - 1) {
      await expect(targetLabel).toHaveText(`TARGET ${String(index + 2).padStart(2, '0')} / 14`)
    }
  }

  await expect(page.getByRole('heading', { name: 'Skull Challenge Complete' })).toBeVisible()
  await expect(page.locator('.challenge-complete-summary')).toContainText('14 / 14')
  await page.getByRole('button', { name: 'Progress', exact: true }).click()
  await expect(page.locator('.progress-card')).toHaveCount(1)
  await expect(page.locator('.progress-card')).toContainText('Skull identification')
  await expect(page.locator('.progress-card')).toContainText('100%')
  await expect(page.locator('.progress-card')).toContainText('14/14')
  const stored = await readStorage(page)

  await page.reload()
  await openProgressFromLessons(page)
  await expect(page.locator('.progress-card')).toHaveCount(1)
  await expect(page.locator('.progress-card')).toContainText('Skull identification')
  await expect(page.locator('.progress-card')).toContainText('14/14')
  const parsed = JSON.parse(await readStorage(page))
  expect(parsed.chapters['1'].lessons.skull.attemptCount).toBe(1)
  expect(parsed.chapters['1'].lessons.skull.bestAttempt.accuracy).toBe(1)
  expect(await readStorage(page)).toBe(stored)
})

test('PP-4a: invalid JSON survives reload without crash or rewrite', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  await page.addInitScript(([key]) => {
    localStorage.setItem(key, '{not-json')
  }, [STORAGE_KEY])

  await page.goto('/')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible()
  await openProgressFromLessons(page)
  await expect(page.getByRole('heading', { name: 'No progress recorded yet' })).toBeVisible()
  await expect(page.locator('.progress-card')).toHaveCount(0)
  expect(pageErrors).toEqual([])
  expect(await readStorage(page)).toBe('{not-json')
})

test('PP-4b: unverifiable legacy accuracy survives reload without reinterpretation', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  await page.addInitScript(([key]) => {
    localStorage.setItem(key, JSON.stringify({
      chapters: {
        1: {
          completedAt: null,
          lessons: {
            skull: {
              lessonId: 'skull',
              status: 'mastered',
              completedAt: null,
              attemptCount: 1,
              structureMastery: {},
              bestAttempt: {
                challengeId: 'skull',
                lessonId: 'skull',
                startedAt: 1,
                completedAt: 2,
                durationMs: 1000,
                total: 2,
                correct: 1,
                incorrect: 1,
                accuracy: 100,
                averageTimePerAnswer: 500,
                structureMastery: {},
              },
            },
          },
        },
      },
    }))
  }, [STORAGE_KEY])

  await page.goto('/')
  await openProgressFromLessons(page)
  await expect(page.getByRole('heading', { name: 'Learning progress' })).toBeVisible()
  await expect(page.locator('.progress-card')).toHaveCount(0)
  await expect(page.getByText('100%')).toHaveCount(0)
  const stored = await readStorage(page)

  await page.reload()
  await openProgressFromLessons(page)
  await expect(page.getByRole('heading', { name: 'Learning progress' })).toBeVisible()
  await expect(page.locator('.progress-card')).toHaveCount(0)
  expect(pageErrors).toEqual([])
  expect(await readStorage(page)).toBe(stored)
})

test('legacy migration is applied once and survives reload', async ({ page }) => {
  await page.addInitScript(([key]) => {
    localStorage.setItem(key, JSON.stringify({
      chapters: {
        1: {
          completedAt: null,
          lessons: {
            skull: {
              lessonId: 'skull',
              status: 'challenged',
              completedAt: null,
              attemptCount: 1,
              structureMastery: {},
              bestAttempt: {
                challengeId: 'skull',
                lessonId: 'skull',
                startedAt: 1,
                completedAt: 2,
                durationMs: 1000,
                total: 5,
                correct: 4,
                incorrect: 1,
                accuracy: 80,
                averageTimePerAnswer: 200,
                structureMastery: {},
              },
            },
          },
        },
      },
    }))
  }, [STORAGE_KEY])

  await page.goto('/')
  await openProgressFromLessons(page)
  await expect(page.locator('.progress-card')).toContainText('80%')
  const migrated = await readStorage(page)
  expect(JSON.parse(migrated).schemaVersion).toBe(1)
  expect(JSON.parse(migrated).chapters['1'].lessons.skull.bestAttempt.accuracy).toBeCloseTo(0.8)

  await page.reload()
  await openProgressFromLessons(page)
  await expect(page.locator('.progress-card')).toContainText('80%')
  expect(await readStorage(page)).toBe(migrated)
})
