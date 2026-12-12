import { expect, test } from '@playwright/test'
import type { AnatomyId } from '../src/data/anatomy'
import { canonicalMuscleId } from '../src/data/muscularIdAliases'
import { readLessonCheckpoint, writeLessonCheckpoint, CHECKPOINT_SCHEMA_VERSION } from '../src/muscularLessonResume'

const IDS = [
  'anatomy:muscle:frontalis:right',
  'anatomy:muscle:masseter:right',
  'anatomy:muscle:temporalis:right',
] as unknown as readonly AnatomyId[]

function memoryStorage(): Storage {
  const values = new Map<string, string>()
  return {
    get length() { return values.size },
    clear: () => values.clear(),
    getItem: key => values.get(key) ?? null,
    key: index => [...values.keys()][index] ?? null,
    removeItem: key => { values.delete(key) },
    setItem: (key, value) => { values.set(key, String(value)) },
  }
}

function installStorage(): void {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: memoryStorage() })
}

function answer(id: AnatomyId, correct = true) {
  return {
    structureId: id,
    originalAnswer: correct ? 'answer' : 'wrong',
    normalizedAnswer: correct ? 'answer' : 'wrong',
    expectedName: 'Target',
    correct,
    durationMs: 1000,
  }
}

test.beforeEach(() => installStorage())

test('checkpoint restores phase, answer, counters, and wall-clock elapsed time after browser restart', () => {
  const start = 1_700_000_000_000
  writeLessonCheckpoint('bot3:test', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: start,
    guided: false,
    index: 1,
    answer: 'typed answer',
    awaitingContinue: false,
    results: [answer(IDS[0])],
    wrongAttempts: 2,
    elapsedMs: 3_000,
  })

  // A fresh storage read models a browser restart: no in-memory React state.
  const restored = readLessonCheckpoint('bot3:test', IDS)
  expect(restored).toMatchObject({
    guided: false,
    index: 1,
    answer: 'typed answer',
    awaitingContinue: false,
    wrongAttempts: 2,
    elapsedMs: 3_000,
    startedAt: start,
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
  })
  expect(restored?.results.map(result => result.structureId)).toEqual([IDS[0]])
})

test('Test phase restores exact target, partial answer, wrong total and elapsed time', () => {
  const ids = [
    'anatomy:muscle:masseter:left',
    'anatomy:muscle:masseter:right',
    'anatomy:muscle:temporalis:left',
    'anatomy:muscle:temporalis:right',
  ] as unknown as readonly AnatomyId[]
  const startedAt = 1_700_000_010_000
  writeLessonCheckpoint('bot3:exact', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt,
    guided: false,
    index: 2,
    answer: 'Mas',
    awaitingContinue: false,
    results: [answer(ids[0]), answer(ids[1])],
    wrongAttempts: 3,
    elapsedMs: 4_500,
  })

  const restored = readLessonCheckpoint('bot3:exact', ids)
  expect(restored).toMatchObject({
    guided: false,
    index: 2,
    answer: 'Mas',
    awaitingContinue: false,
    wrongAttempts: 3,
    elapsedMs: 4_500,
    startedAt,
  })
  expect(restored?.results.map(result => result.structureId)).toEqual([ids[0], ids[1]])
})

test('partial answer and wrong streak clear when the saved target is replaced', () => {
  const replacement = 'anatomy:muscle:replacement:right' as unknown as AnatomyId
  const changedIds = [IDS[0], replacement, IDS[2]]
  writeLessonCheckpoint('bot3:target-change', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 1,
    answer: 'Mas',
    awaitingContinue: false,
    results: [answer(IDS[0])],
    wrongAttempts: 4,
    elapsedMs: 2_000,
    targetId: IDS[1],
  })

  const restored = readLessonCheckpoint('bot3:target-change', changedIds)
  expect(restored, JSON.stringify(restored)).toMatchObject({
    index: 1,
    answer: '',
    wrongAttempts: 0,
    elapsedMs: 2_000,
  })
  expect(restored?.results.map(result => result.structureId)).toEqual([IDS[0]])
})

test('explicit unchanged target keeps the partial answer and wrong streak', () => {
  writeLessonCheckpoint('bot3:same-target', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 1,
    answer: 'Mas',
    awaitingContinue: false,
    results: [answer(IDS[0])],
    wrongAttempts: 3,
    elapsedMs: 2_000,
    targetId: IDS[1],
  })

  expect(readLessonCheckpoint('bot3:same-target', IDS)).toMatchObject({
    index: 1,
    answer: 'Mas',
    wrongAttempts: 3,
  })
})

test('awaiting-continue checkpoint restores the last answer for anatomy review', () => {
  const ids = [IDS[0], IDS[1]] as const
  const lastAnswer = { ...answer(ids[1]), originalAnswer: 'Masseter', expectedName: 'Masseter right' }
  writeLessonCheckpoint('bot3:review', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 1,
    answer: 'Masseter',
    awaitingContinue: true,
    results: [answer(ids[0]), lastAnswer],
    wrongAttempts: 1,
    elapsedMs: 500,
  })

  const restored = readLessonCheckpoint('bot3:review', ids)
  expect(restored?.awaitingContinue).toBe(true)
  expect(restored?.index).toBe(1)
  expect(restored?.results).toHaveLength(2)
  expect(restored?.results[1]).toMatchObject({
    structureId: ids[1],
    originalAnswer: 'Masseter',
    expectedName: 'Masseter right',
    correct: true,
  })
})

test('Learn and Test phases restore as distinct checkpoint states', () => {
  writeLessonCheckpoint('bot3:learn', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: true,
    index: 0,
    answer: '',
    awaitingContinue: false,
    results: [],
    wrongAttempts: 0,
    elapsedMs: 0,
  })
  writeLessonCheckpoint('bot3:test', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 1,
    answer: '',
    awaitingContinue: false,
    results: [answer(IDS[0])],
    wrongAttempts: 0,
    elapsedMs: 0,
  })

  expect(readLessonCheckpoint('bot3:learn', IDS)?.guided).toBe(true)
  expect(readLessonCheckpoint('bot3:test', IDS)?.guided).toBe(false)
})

test('localStorage snapshot wins over stale sessionStorage after a restart', () => {
  const local = memoryStorage()
  const session = memoryStorage()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: local })
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: session })
  session.setItem('bot3:priority', JSON.stringify({
    guided: false, index: 0, answer: 'stale', awaitingContinue: false,
    results: [], wrongAttempts: 0, elapsedMs: 0,
  }))

  writeLessonCheckpoint('bot3:priority', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 0,
    answer: 'fresh',
    awaitingContinue: false,
    results: [],
    wrongAttempts: 0,
    elapsedMs: 0,
  })

  expect(session.getItem('bot3:priority')).toBeNull()
  expect(readLessonCheckpoint('bot3:priority', IDS)?.answer).toBe('fresh')
})

test('future checkpoint schema is rejected instead of guessed at', () => {
  localStorage.setItem('bot3:future', JSON.stringify({
    schemaVersion: CHECKPOINT_SCHEMA_VERSION + 1,
    startedAt: 1,
    guided: false,
    index: 0,
    answer: '',
    awaitingContinue: false,
    results: [],
    wrongAttempts: 0,
    elapsedMs: 0,
  }))
  expect(readLessonCheckpoint('bot3:future', IDS)).toBeUndefined()
})

test('legacy checkpoint without start time is dated without inventing results', () => {
  writeLessonCheckpoint('bot3:legacy', {
    guided: true,
    index: 0,
    answer: '',
    awaitingContinue: false,
    results: [],
    wrongAttempts: 1,
    elapsedMs: 2_000,
  })
  const restored = readLessonCheckpoint('bot3:legacy', IDS)
  expect(restored?.schemaVersion).toBe(CHECKPOINT_SCHEMA_VERSION)
  expect(restored?.startedAt).toBeGreaterThan(0)
  expect(restored?.results).toEqual([])
})

test('generic checkpoint with an incorrect answer restores instead of being discarded', () => {
  writeLessonCheckpoint('bot3:wrong', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 1,
    answer: '',
    awaitingContinue: false,
    results: [answer(IDS[0], false)],
    wrongAttempts: 0,
    elapsedMs: 100,
  })
  const restored = readLessonCheckpoint('bot3:wrong', IDS)
  expect(restored?.index).toBe(1)
  expect(restored?.results[0]).toMatchObject({ correct: false, structureId: IDS[0] })
})

test('reordering targets restores results by identity and the next pending target', () => {
  writeLessonCheckpoint('bot3:reorder', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 0,
    answer: '',
    awaitingContinue: false,
    results: [answer(IDS[1]), answer(IDS[0])],
    wrongAttempts: 0,
    elapsedMs: 100,
  })
  const restored = readLessonCheckpoint('bot3:reorder', [IDS[0], IDS[1], IDS[2]])
  expect(restored?.index).toBe(2)
  expect(restored?.results.map(result => result.structureId)).toEqual([IDS[0], IDS[1]])
})

test('non-contiguous reorder is rejected rather than replaying answered targets', () => {
  writeLessonCheckpoint('bot3:gap', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 0,
    answer: '',
    awaitingContinue: false,
    results: [answer(IDS[2]), answer(IDS[0])],
    wrongAttempts: 0,
    elapsedMs: 100,
  })
  expect(readLessonCheckpoint('bot3:gap', [IDS[0], IDS[1], IDS[2]])).toBeUndefined()
})

test('scientific ID correction merges aliases and never duplicates a result', () => {
  const oldLeft = 'anatomy:muscle:transversus-menti:left' as unknown as AnatomyId
  const oldRight = 'anatomy:muscle:transversus-menti:right' as unknown as AnatomyId
  const canonical = 'anatomy:muscle:transversus-menti:unpaired' as unknown as AnatomyId
  expect(canonicalMuscleId(oldLeft)).toBe(canonical)
  expect(canonicalMuscleId(oldRight)).toBe(canonical)

  writeLessonCheckpoint('bot3:alias', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 0,
    answer: '',
    awaitingContinue: true,
    results: [answer(oldLeft), answer(oldRight)],
    wrongAttempts: 0,
    elapsedMs: 100,
  })
  const restored = readLessonCheckpoint('bot3:alias', [canonical])
  expect(restored?.index).toBe(0)
  expect(restored?.awaitingContinue).toBe(true)
  expect(restored?.results).toHaveLength(1)
  expect(restored?.results[0].structureId).toBe(canonical)
})

test('malformed checkpoint is rejected without partial guessing', () => {
  writeLessonCheckpoint('bot3:bad', {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1,
    guided: false,
    index: 0,
    answer: '',
    awaitingContinue: false,
    results: [answer('anatomy:muscle:retired:right' as unknown as AnatomyId)],
    wrongAttempts: 0,
    elapsedMs: 100,
  })
  expect(readLessonCheckpoint('bot3:bad', IDS)).toBeUndefined()
})
