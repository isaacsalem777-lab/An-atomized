import { expect, test, type Page } from '@playwright/test'

const STORAGE_KEY = 'an-atomized-progress'

function attempt(overrides: Record<string, unknown> = {}) {
  return {
    challengeId: 'skull',
    lessonId: 'skull',
    startedAt: 1,
    completedAt: 2,
    durationMs: 1000,
    total: 2,
    correct: 1,
    incorrect: 1,
    accuracy: 0.5,
    averageTimePerAnswer: 500,
    structureMastery: {},
    ...overrides,
  }
}

function stateWithAttempt(bestAttempt: Record<string, unknown>, extraRoot: Record<string, unknown> = {}) {
  return {
    ...extraRoot,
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
            bestAttempt,
          },
        },
      },
    },
  }
}

async function seed(page: Page, value: unknown) {
  await page.addInitScript(([key, payload]) => {
    localStorage.setItem(key, typeof payload === 'string' ? payload : JSON.stringify(payload))
  }, [STORAGE_KEY, value])
}

async function openProgress(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: /^Start/ }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Open Spine lesson' }).click()
  await page.getByRole('button', { name: 'Progress', exact: true }).click()
}

test('malformed persisted progress does not crash app and falls back safely', async ({ page }) => {
  await seed(page, '{not-json')
  await page.goto('/')
  await expect(page.getByRole('button', { name: /^Start/ })).toBeVisible()
  const value = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)
  expect(value).toBe('{not-json')
})

test('valid persisted 0-1 accuracy is preserved and displayed', async ({ page }) => {
  await seed(page, stateWithAttempt(attempt()))
  await openProgress(page)
  await expect(page.getByRole('heading', { name: 'Learning progress' })).toBeVisible()
  await expect(page.getByText('50%')).toBeVisible()
})

test('unverifiable out-of-range accuracy is not silently migrated', async ({ page }) => {
  // accuracy 100 is inconsistent with 1/2 correct, so there is no reliable legacy evidence.
  await seed(page, stateWithAttempt(attempt({ correct: 1, incorrect: 1, accuracy: 100 })))
  await openProgress(page)
  await expect(page.getByText('100%')).toHaveCount(0)
  await expect(page.locator('.progress-card')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Learning progress' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'No progress recorded yet' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Progress', exact: true })).toBeVisible()
})

test('corroborated legacy percentage accuracy migrates to a fraction', async ({ page }) => {
  await seed(page, stateWithAttempt(attempt({ correct: 4, incorrect: 1, total: 5, accuracy: 80 })))
  await openProgress(page)
  await expect(page.locator('.progress-card')).toHaveCount(1)
  await expect(page.getByText('80%')).toBeVisible()

  const stored = JSON.parse(await page.evaluate((key) => localStorage.getItem(key) ?? '{}', STORAGE_KEY))
  expect(stored.schemaVersion).toBe(1)
  expect(stored.chapters['1'].lessons.skull.bestAttempt.accuracy).toBeCloseTo(0.8)
  expect(stored.chapters['1'].lessons.skull.attemptCount).toBe(1)
})

test('explicit legacy accuracy scale marker migrates and is idempotent', async ({ page }) => {
  await seed(page, stateWithAttempt(
    attempt({ correct: 3, incorrect: 1, total: 4, accuracy: 75, accuracyScale: 'percent' }),
    { schema: 'legacy-0-100' },
  ))
  await openProgress(page)
  await expect(page.getByText('75%')).toBeVisible()

  const first = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)
  const parsed = JSON.parse(first ?? '{}')
  expect(parsed.schemaVersion).toBe(1)
  expect(parsed.chapters['1'].lessons.skull.bestAttempt.accuracy).toBeCloseTo(0.75)

  await page.reload()
  await page.getByRole('button', { name: /^Start/ }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Progress', exact: true }).click()
  await expect(page.getByText('75%')).toBeVisible()

  const second = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)
  expect(JSON.parse(second ?? '{}').chapters['1'].lessons.skull.bestAttempt.accuracy).toBeCloseTo(0.75)
})

test('explicit legacy marker alone migrates accuracy without corroborating counts', async ({ page }) => {
  await seed(page, stateWithAttempt(attempt({
    correct: 1,
    incorrect: 1,
    total: 2,
    accuracy: 80,
    accuracyScale: 'percent',
  })))
  await openProgress(page)
  await expect(page.getByText('80%')).toBeVisible()

  const stored = JSON.parse(await page.evaluate((key) => localStorage.getItem(key) ?? '{}', STORAGE_KEY))
  expect(stored.schemaVersion).toBe(1)
  expect(stored.chapters['1'].lessons.skull.bestAttempt.accuracy).toBeCloseTo(0.8)
})

test('migration leaves raw storage untouched when a sibling record is malformed', async ({ page }) => {
  const raw = JSON.stringify({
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
            bestAttempt: attempt({ correct: 4, incorrect: 1, total: 5, accuracy: 80 }),
          },
          pelvis: {
            lessonId: 'pelvis',
            status: 'mastered',
            completedAt: null,
            attemptCount: 1,
            structureMastery: {},
            bestAttempt: attempt({ lessonId: 'pelvis', correct: 1, incorrect: 1, total: 2, accuracy: 999 }),
          },
        },
      },
    },
  })
  await seed(page, raw)
  await openProgress(page)
  await expect(page.locator('.progress-card')).toHaveCount(1)
  await expect(page.getByText('80%')).toBeVisible()
  await expect(page.getByText('999%')).toHaveCount(0)
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(raw)

  await page.reload()
  await page.getByRole('button', { name: /^Start/ }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Progress', exact: true }).click()
  await expect(page.locator('.progress-card')).toHaveCount(1)
  await expect(page.getByText('80%')).toBeVisible()
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(raw)
})

test('malformed legacy records do not discard unrelated valid progress', async ({ page }) => {
  await seed(page, {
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
            bestAttempt: attempt({ correct: 1, incorrect: 1, accuracy: 999 }),
          },
          spine: {
            lessonId: 'spine',
            status: 'mastered',
            completedAt: null,
            attemptCount: 1,
            structureMastery: {},
            bestAttempt: attempt({ lessonId: 'spine', correct: 2, incorrect: 0, accuracy: 0.5 }),
          },
        },
      },
    },
  })
  await openProgress(page)
  await expect(page.getByRole('heading', { name: 'Learning progress' })).toBeVisible()
  await expect(page.locator('.progress-card')).toHaveCount(1)
  await expect(page.getByText('50%')).toBeVisible()
  await expect(page.getByText('100%')).toHaveCount(0)
})
