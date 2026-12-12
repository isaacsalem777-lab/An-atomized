import { expect, type Page } from '@playwright/test'

export const storageKey = 'an-atomized-progress'

export async function openSkeletalLessons(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
}

export async function persistedProgress(page: Page) {
  return page.evaluate(key => localStorage.getItem(key), storageKey)
}

export async function recordedAttempts(page: Page) {
  return page.evaluate(async source => {
    const { getChapterProgress } = await import(source) as typeof import('../src/progress')
    return [...(getChapterProgress(1)?.lessons.values() ?? [])].flatMap(lesson => {
      if (!lesson.bestAttempt) return []
      const { accuracy, correct, incorrect, total } = lesson.bestAttempt
      return [{ lessonId: lesson.lessonId, attemptCount: lesson.attemptCount, accuracy, correct, incorrect, total }]
    })
  }, '/src/progress.ts')
}

export async function seedProgress(page: Page, payload: unknown) {
  await page.addInitScript(([key, value]) => {
    const seeded = 'playwright-progress-seeded'
    if (sessionStorage.getItem(seeded)) return
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value))
    sessionStorage.setItem(seeded, '1')
  }, [storageKey, payload] as const)
}
