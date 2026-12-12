import { expect, test, type Page } from '@playwright/test'
import { getSkeletalChallenge, type SkeletalLessonId } from '../src/data/skeletalLessons'
import { openSkeletalLessons, persistedProgress, recordedAttempts, seedProgress } from './progress-browser'

async function completeLesson(page: Page, title: string, lesson: SkeletalLessonId) {
  await openSkeletalLessons(page)
  await page.getByRole('button', { name: `Open ${title} lesson`, exact: true }).click()
  const challenge = page.getByRole('region', { name: `${title} identification challenge` })
  const answer = challenge.getByRole('textbox', { name: 'Your answer' })
  await expect(answer).toBeEnabled({ timeout: 20_000 })
  const { targets } = getSkeletalChallenge(lesson)
  for (const [index, target] of targets.entries()) {
    await expect(challenge.locator('.challenge-kicker')).toContainText(
      `TARGET ${String(index + 1).padStart(2, '0')} /`,
    )
    await answer.fill(target.answer)
    await answer.press('Enter')
  }
  await expect(challenge.getByRole('heading', { name: `${title} Challenge Complete` })).toBeVisible()
  await expect(challenge.locator('.challenge-complete-summary')).toContainText(`${targets.length} / ${targets.length}`)
  return targets.length
}

function record(accuracy: number, total = 2, correct = 1) {
  return {
    chapters: {
      1: {
        completedAt: null,
        lessons: {
          skull: {
            lessonId: 'skull', status: 'challenged', completedAt: null, attemptCount: 1, structureMastery: {},
            bestAttempt: {
              challengeId: 'skull', lessonId: 'skull', startedAt: 1, completedAt: 2, durationMs: 1000,
              total, correct, incorrect: total - correct, accuracy, averageTimePerAnswer: 200, structureMastery: {},
            },
          },
        },
      },
    },
  }
}

test('PP-1: a regional attempt survives in-app navigation', async ({ page }) => {
  const total = await completeLesson(page, 'Pelvis', 'pelvis')
  const stored = await persistedProgress(page)
  const attempts = [{ lessonId: 'pelvis', attemptCount: 1, accuracy: 1, correct: total, incorrect: 0, total }]
  expect(await recordedAttempts(page)).toEqual(attempts)
  await page.getByRole('button', { name: 'Return to lessons' }).click()
  await page.getByRole('button', { name: 'Back to chapters' }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  expect(await recordedAttempts(page)).toEqual(attempts)
  expect(await persistedProgress(page)).toBe(stored)
})

test('PP-2: a regional attempt survives a full page reload', async ({ page }) => {
  const total = await completeLesson(page, 'Pelvis', 'pelvis')
  const stored = await persistedProgress(page)
  await openSkeletalLessons(page)
  expect(await recordedAttempts(page)).toEqual([
    { lessonId: 'pelvis', attemptCount: 1, accuracy: 1, correct: total, incorrect: 0, total },
  ])
  expect(await persistedProgress(page)).toBe(stored)
})

test('PP-3: a completed Skull challenge survives a full page reload', async ({ page }) => {
  test.setTimeout(120_000)
  const total = await completeLesson(page, 'Skull', 'skull')
  expect(total).toBe(14)
  const stored = await persistedProgress(page)
  await openSkeletalLessons(page)
  expect(await recordedAttempts(page)).toEqual([
    { lessonId: 'skull', attemptCount: 1, accuracy: 1, correct: 14, incorrect: 0, total: 14 },
  ])
  expect(await persistedProgress(page)).toBe(stored)
})

test('PP-4a: invalid JSON survives reload without a crash or rewrite', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await seedProgress(page, '{not-json')
  for (let load = 0; load < 2; load += 1) {
    await openSkeletalLessons(page)
    expect(await recordedAttempts(page)).toEqual([])
    expect(await persistedProgress(page)).toBe('{not-json')
  }
  expect(errors).toEqual([])
})

test('PP-4b: unverifiable legacy accuracy survives reload without reinterpretation', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  const raw = JSON.stringify(record(100))
  await seedProgress(page, raw)
  for (let load = 0; load < 2; load += 1) {
    await openSkeletalLessons(page)
    expect(await recordedAttempts(page)).toEqual([])
    expect(await persistedProgress(page)).toBe(raw)
  }
  expect(errors).toEqual([])
})

test('legacy migration is applied once and survives reload without reseeding', async ({ page }) => {
  await seedProgress(page, record(80, 5, 4))
  await openSkeletalLessons(page)
  const attempts = [{ lessonId: 'skull', attemptCount: 1, accuracy: 0.8, correct: 4, incorrect: 1, total: 5 }]
  expect(await recordedAttempts(page)).toEqual(attempts)
  const migrated = await persistedProgress(page)
  expect(JSON.parse(migrated!).schemaVersion).toBe(1)
  await openSkeletalLessons(page)
  expect(await recordedAttempts(page)).toEqual(attempts)
  expect(await persistedProgress(page)).toBe(migrated)
})
