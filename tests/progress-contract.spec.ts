import { expect, test } from '@playwright/test'
import { openSkeletalLessons, persistedProgress, recordedAttempts, seedProgress } from './progress-browser'

function attempt(overrides: Record<string, unknown> = {}) {
  return {
    challengeId: 'skull', lessonId: 'skull', startedAt: 1, completedAt: 2, durationMs: 1000,
    total: 2, correct: 1, incorrect: 1, accuracy: 0.5, averageTimePerAnswer: 500,
    structureMastery: {}, ...overrides,
  }
}

function lesson(lessonId: string, changes: Record<string, unknown>) {
  return {
    lessonId, status: 'challenged', completedAt: null, attemptCount: 1, structureMastery: {},
    bestAttempt: attempt({ lessonId, ...changes }),
  }
}

function state(lessons: Record<string, ReturnType<typeof lesson>>, extra = {}) {
  return { ...extra, chapters: { 1: { completedAt: null, lessons } } }
}

test('malformed persisted progress falls back safely without changing the stored bytes', async ({ page }) => {
  await seedProgress(page, '{not-json')
  await openSkeletalLessons(page)
  expect(await recordedAttempts(page)).toEqual([])
  expect(await persistedProgress(page)).toBe('{not-json')
})

test('preserves a valid fractional accuracy and the associated attempt', async ({ page }) => {
  await seedProgress(page, state({ skull: lesson('skull', {}) }))
  await openSkeletalLessons(page)
  expect(await recordedAttempts(page)).toEqual([
    { lessonId: 'skull', attemptCount: 1, accuracy: 0.5, correct: 1, incorrect: 1, total: 2 },
  ])
})

test('does not reinterpret an uncorroborated out-of-range accuracy', async ({ page }) => {
  const raw = JSON.stringify(state({ skull: lesson('skull', { accuracy: 100 }) }))
  await seedProgress(page, raw)
  await openSkeletalLessons(page)
  expect(await recordedAttempts(page)).toEqual([])
  expect(await persistedProgress(page)).toBe(raw)
})

test('migrates a corroborated legacy percentage and retains the attempt count', async ({ page }) => {
  await seedProgress(page, state({ skull: lesson('skull', { total: 5, correct: 4, accuracy: 80 }) }))
  await openSkeletalLessons(page)
  expect(await recordedAttempts(page)).toEqual([
    { lessonId: 'skull', attemptCount: 1, accuracy: 0.8, correct: 4, incorrect: 1, total: 5 },
  ])
  const stored = JSON.parse((await persistedProgress(page))!)
  expect(stored.schemaVersion).toBe(1)
  expect(stored.chapters['1'].lessons.skull.bestAttempt.accuracy).toBeCloseTo(0.8)
  expect(stored.chapters['1'].lessons.skull.attemptCount).toBe(1)
})

test('an explicit legacy scale migrates once and stays unchanged after reload', async ({ page }) => {
  await seedProgress(page, state({
    skull: lesson('skull', { total: 4, correct: 3, accuracy: 75, accuracyScale: 'percent' }),
  }, { schema: 'legacy-0-100' }))
  await openSkeletalLessons(page)
  expect(await recordedAttempts(page)).toEqual([
    { lessonId: 'skull', attemptCount: 1, accuracy: 0.75, correct: 3, incorrect: 1, total: 4 },
  ])
  const first = await persistedProgress(page)
  expect(JSON.parse(first!).schemaVersion).toBe(1)
  await openSkeletalLessons(page)
  expect((await recordedAttempts(page))[0]?.accuracy).toBeCloseTo(0.75)
  expect(await persistedProgress(page)).toBe(first)
})

test('an explicit legacy marker migrates accuracy without corroborating counts', async ({ page }) => {
  await seedProgress(page, state({ skull: lesson('skull', { accuracy: 80, accuracyScale: 'percent' }) }))
  await openSkeletalLessons(page)
  expect((await recordedAttempts(page))[0]?.accuracy).toBeCloseTo(0.8)
  const stored = JSON.parse((await persistedProgress(page))!)
  expect(stored.schemaVersion).toBe(1)
  expect(stored.chapters['1'].lessons.skull.bestAttempt.accuracy).toBeCloseTo(0.8)
})

test('migration preserves raw storage when a sibling record is malformed', async ({ page }) => {
  const raw = JSON.stringify(state({
    skull: lesson('skull', { total: 5, correct: 4, accuracy: 80 }),
    pelvis: lesson('pelvis', { accuracy: 999 }),
  }))
  await seedProgress(page, raw)
  for (let load = 0; load < 2; load += 1) {
    await openSkeletalLessons(page)
    expect(await recordedAttempts(page)).toEqual([
      { lessonId: 'skull', attemptCount: 1, accuracy: 0.8, correct: 4, incorrect: 1, total: 5 },
    ])
    expect(await persistedProgress(page)).toBe(raw)
  }
})

test('a malformed legacy record does not discard unrelated valid progress', async ({ page }) => {
  await seedProgress(page, state({
    skull: lesson('skull', { accuracy: 999 }),
    spine: lesson('spine', { correct: 1, incorrect: 1, accuracy: 0.5 }),
  }))
  await openSkeletalLessons(page)
  expect(await recordedAttempts(page)).toEqual([
    { lessonId: 'spine', attemptCount: 1, accuracy: 0.5, correct: 1, incorrect: 1, total: 2 },
  ])
})
