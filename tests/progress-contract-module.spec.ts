import { expect, test } from '@playwright/test'

const STORAGE_KEY = 'an-atomized-progress'
let scenario = 0

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>()

  get length(): number {
    return this.values.size
  }

  clear(): void {
    this.values.clear()
  }

  getItem(key: string): string | null {
    return this.values.has(key) ? this.values.get(key)! : null
  }

  key(index: number): string | null {
    return Array.from(this.values.keys())[index] ?? null
  }

  removeItem(key: string): void {
    this.values.delete(key)
  }

  setItem(key: string, value: string): void {
    this.values.set(key, String(value))
  }
}

type ProgressModule = typeof import('../src/progress')

function storedAttempt(accuracy: number, correct: number, total: number, extra: Record<string, unknown> = {}) {
  return {
    challengeId: 'skeletal-intro',
    lessonId: 'skeletal-intro',
    startedAt: 1000,
    completedAt: 1600,
    durationMs: 600,
    total,
    correct,
    incorrect: total - correct,
    accuracy,
    averageTimePerAnswer: 150,
    structureMastery: {},
    ...extra,
  }
}

function storedState(attempt: unknown, root: Record<string, unknown> = {}) {
  return JSON.stringify({
    schemaVersion: 1,
    ...root,
    chapters: {
      '1': {
        completedAt: null,
        lessons: {
          'skeletal-intro': {
            lessonId: 'skeletal-intro',
            status: 'challenged',
            completedAt: null,
            attemptCount: 1,
            bestAttempt: attempt,
            structureMastery: {},
          },
        },
      },
    },
  })
}

async function loadProgress(raw?: string) {
  const store = new MemoryStorage()
  if (raw !== undefined) store.setItem(STORAGE_KEY, raw)
  ;(globalThis as unknown as { localStorage: Storage }).localStorage = store
  const moduleUrl = new URL('../src/progress.ts', import.meta.url).href + `?scenario=${++scenario}`
  const mod = (await import(/* @vite-ignore */ moduleUrl)) as ProgressModule
  return { mod, store }
}

function pilotAttempt(correct: number, completedAt: number) {
  return {
    startedAt: completedAt - 400,
    completedAt,
    durationMs: 400,
    total: 4,
    correct,
    incorrect: 4 - correct,
    accuracy: correct / 4,
    averageTimePerAnswer: 100,
    structureMastery: new Map(),
  }
}

test('pilot: unavailable storage keeps completion usable within the session', async () => {
  const { mod, store } = await loadProgress()
  const persist = store.setItem.bind(store)
  const observed: number[] = []
  mod.subscribe(() => observed.push(mod.getLessonProgress(1, 'skull')?.attemptCount ?? 0))
  store.setItem = () => { throw new DOMException('Storage disabled', 'SecurityError') }

  expect(() => mod.recordAttempt(1, 'skull', pilotAttempt(4, 1400))).not.toThrow()
  expect(mod.getLessonProgress(1, 'skull')?.status).toBe('mastered')
  expect(observed).toEqual([1])
  expect(store.getItem(STORAGE_KEY)).toBeNull()

  store.setItem = () => { throw new DOMException('Quota exceeded', 'QuotaExceededError') }
  expect(() => mod.recordAttempt(1, 'skull', pilotAttempt(4, 2000))).not.toThrow()
  expect(observed).toEqual([1, 2])

  store.setItem = persist
  mod.recordAttempt(1, 'skull', pilotAttempt(4, 2400))
  expect(observed).toEqual([1, 2, 3])
  expect(store.getItem(STORAGE_KEY)).not.toBeNull()

  store.setItem = () => { throw new Error('Unexpected storage error') }
  expect(() => mod.recordAttempt(1, 'skull', pilotAttempt(4, 2800))).toThrow('Unexpected storage error')
  expect(observed).toEqual([1, 2, 3])
  store.setItem = persist
  mod.subscribe(() => { throw new Error('Unexpected subscriber error') })
  expect(() => mod.recordAttempt(1, 'skull', pilotAttempt(4, 3200))).toThrow('Unexpected subscriber error')
})

test('pilot: a lower-scoring retry preserves earned lesson mastery', async () => {
  const { mod, store } = await loadProgress()
  mod.recordAttempt(1, 'skull', pilotAttempt(4, 1400))
  mod.recordAttempt(1, 'skull', pilotAttempt(1, 2000))
  mod.recordAttempt(1, 'femur', pilotAttempt(1, 2000))
  mod.recordAttempt(1, 'femur', pilotAttempt(3, 2500))

  expect(mod.getLessonProgress(1, 'skull')?.status).toBe('mastered')
  expect(mod.getLessonProgress(1, 'skull')?.completedAt).toBe(1400)
  expect(mod.getLessonProgress(1, 'skull')?.attemptCount).toBe(2)
  expect(mod.getLessonProgress(1, 'femur')?.status).toBe('practiced')
  const reloaded = await loadProgress(store.getItem(STORAGE_KEY)!)
  expect(reloaded.mod.getLessonProgress(1, 'skull')?.status).toBe('mastered')
  expect(reloaded.mod.getLessonProgress(1, 'skull')?.bestAttempt?.accuracy).toBe(1)
})

test('F1: valid persisted 0-1 accuracy is preserved without silent rewrite', async () => {
  const raw = storedState(storedAttempt(0.75, 3, 4))
  const { mod, store } = await loadProgress(raw)

  const lesson = mod.getLessonProgress(1, 'skeletal-intro')
  expect(lesson?.bestAttempt?.accuracy).toBe(0.75)
  expect(lesson?.bestAttempt?.durationMs).toBe(600)
  expect(lesson?.attemptCount).toBe(1)
  expect(store.getItem(STORAGE_KEY)).toBe(raw)
})

test('F2: unverifiable out-of-range accuracy is not silently migrated', async () => {
  // 85% does not corroborate 3/4 (75%), and no legacy marker is present.
  const raw = storedState(storedAttempt(85, 3, 4))
  const { mod, store } = await loadProgress(raw)

  expect(mod.getLessonProgress(1, 'skeletal-intro')?.bestAttempt).toBeNull()
  expect(store.getItem(STORAGE_KEY)).toBe(raw)
})

test('F3/F24: corroborated legacy percentage migrates once to a 0-1 fraction', async () => {
  const raw = storedState(storedAttempt(80, 4, 5), { schemaVersion: 0 })
  const first = await loadProgress(raw)

  expect(first.mod.getLessonProgress(1, 'skeletal-intro')?.bestAttempt?.accuracy).toBe(0.8)
  const migratedRaw = first.store.getItem(STORAGE_KEY)!
  expect(JSON.parse(migratedRaw).schemaVersion).toBe(1)
  expect(JSON.parse(migratedRaw).chapters['1'].lessons['skeletal-intro'].bestAttempt.accuracy).toBe(0.8)

  const second = await loadProgress(migratedRaw)
  expect(second.mod.getLessonProgress(1, 'skeletal-intro')?.bestAttempt?.accuracy).toBe(0.8)
  expect(second.store.getItem(STORAGE_KEY)).toBe(migratedRaw)
})

test('F4: malformed sibling records do not discard valid progress or rewrite storage', async () => {
  const raw = JSON.stringify({
    schemaVersion: 1,
    chapters: {
      '1': {
        completedAt: null,
        lessons: {
          'skeletal-intro': {
            lessonId: 'skeletal-intro',
            status: 'challenged',
            completedAt: null,
            attemptCount: 1,
            bestAttempt: storedAttempt(0.5, 2, 4),
            structureMastery: {},
          },
          malformed: null,
        },
      },
      '2': null,
    },
  })
  const { mod, store } = await loadProgress(raw)

  expect(mod.getLessonProgress(1, 'skeletal-intro')?.bestAttempt?.accuracy).toBe(0.5)
  expect(mod.getLessonProgress(1, 'malformed')).toBeUndefined()
  expect(mod.getChapterProgress(2)).toBeUndefined()
  expect(store.getItem(STORAGE_KEY)).toBe(raw)
})

test('PP-1: a recorded attempt is available through in-app progress state', async () => {
  const { mod, store } = await loadProgress()
  mod.recordAttempt(1, 'skeletal-intro', {
    startedAt: 1000,
    completedAt: 1600,
    durationMs: 600,
    total: 4,
    correct: 3,
    incorrect: 1,
    accuracy: 0.75,
    averageTimePerAnswer: 150,
    structureMastery: new Map(),
  })

  const lesson = mod.getLessonProgress(1, 'skeletal-intro')
  expect(lesson?.status).toBe('practiced')
  expect(lesson?.bestAttempt?.accuracy).toBe(0.75)
  expect(JSON.parse(store.getItem(STORAGE_KEY)!).schemaVersion).toBe(1)
})

test('PP-2: a recorded attempt survives a full module reload', async () => {
  const first = await loadProgress()
  first.mod.recordAttempt(1, 'skeletal-intro', {
    startedAt: 1000,
    completedAt: 1600,
    durationMs: 600,
    total: 4,
    correct: 3,
    incorrect: 1,
    accuracy: 0.75,
    averageTimePerAnswer: 150,
    structureMastery: new Map(),
  })
  const persisted = first.store.getItem(STORAGE_KEY)!

  const second = await loadProgress(persisted)
  expect(second.mod.getLessonProgress(1, 'skeletal-intro')?.bestAttempt?.accuracy).toBe(0.75)
  expect(second.store.getItem(STORAGE_KEY)).toBe(persisted)
})

test('PP-3: a perfect 14/14 challenge attempt preserves durationMs and accuracy across reload', async () => {
  const first = await loadProgress()
  first.mod.recordAttempt(1, 'skeletal-challenge', {
    startedAt: 5000,
    completedAt: 5900,
    durationMs: 900,
    total: 14,
    correct: 14,
    incorrect: 0,
    accuracy: 1,
    averageTimePerAnswer: 900 / 14,
    structureMastery: new Map(),
  })
  const persisted = first.store.getItem(STORAGE_KEY)!

  const second = await loadProgress(persisted)
  const attempt = second.mod.getLessonProgress(1, 'skeletal-challenge')?.bestAttempt
  expect(attempt?.total).toBe(14)
  expect(attempt?.correct).toBe(14)
  expect(attempt?.accuracy).toBe(1)
  expect(attempt?.durationMs).toBe(900)
})

test('PP-4a: invalid JSON survives reload without crash or rewrite', async () => {
  const raw = '{not valid json'
  const { mod, store } = await loadProgress(raw)

  expect(mod.getAllProgress().chapters.has(1)).toBe(true)
  expect(mod.getChapterProgress(1)?.lessons.size).toBe(0)
  expect(store.getItem(STORAGE_KEY)).toBe(raw)
})

test('PP-4b: unverifiable legacy accuracy survives reload without reinterpretation', async () => {
  const raw = storedState(storedAttempt(85, 3, 4), { accuracyScale: 'unknown' })
  const first = await loadProgress(raw)
  expect(first.mod.getLessonProgress(1, 'skeletal-intro')?.bestAttempt).toBeNull()
  expect(first.store.getItem(STORAGE_KEY)).toBe(raw)

  const second = await loadProgress(first.store.getItem(STORAGE_KEY)!)
  expect(second.mod.getLessonProgress(1, 'skeletal-intro')?.bestAttempt).toBeNull()
  expect(second.store.getItem(STORAGE_KEY)).toBe(raw)
})
