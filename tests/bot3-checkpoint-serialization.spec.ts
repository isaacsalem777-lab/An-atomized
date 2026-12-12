import { expect, test } from '@playwright/test'
import type { AnatomyId } from '../src/data/anatomy'
import {
  CHECKPOINT_SCHEMA_VERSION,
  readLessonCheckpoint,
  writeLessonCheckpoint,
  type LessonCheckpoint,
} from '../src/muscularLessonResume'

const ids = Array.from({ length: 600 }, (_, index) =>
  `anatomy:muscle:proof:${index}` as unknown as AnatomyId,
)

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

test.beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: memoryStorage() })
})

function result(structureId: AnatomyId) {
  return {
    structureId,
    originalAnswer: 'proof answer',
    normalizedAnswer: 'proof answer',
    expectedName: 'Proof',
    correct: true,
    durationMs: 1000,
  }
}

function fullCheckpoint(): LessonCheckpoint {
  return {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1_700_000_000_000,
    guided: false,
    index: 0,
    answer: 'starter',
    awaitingContinue: false,
    results: [],
    wrongAttempts: 0,
    elapsedMs: 1000,
    targetId: ids[0],
    targetIds: ids,
  }
}

test('serialized checkpoint parses exactly and restores the full target list', () => {
  const key = 'bot3:serialization:full'
  const checkpoint = fullCheckpoint()
  writeLessonCheckpoint(key, checkpoint)

  expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
    ...checkpoint,
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: checkpoint.startedAt,
  })
  expect(readLessonCheckpoint(key, ids), localStorage.getItem(key)!).toMatchObject({
    index: 0,
    answer: 'starter',
    results: [],
    wrongAttempts: 0,
    elapsedMs: 1000,
    startedAt: checkpoint.startedAt,
  })
})

test('answer-only rewrites stay exact across repeated keystrokes', () => {
  const key = 'bot3:serialization:keystrokes'
  const checkpoint = fullCheckpoint()
  writeLessonCheckpoint(key, checkpoint)

  for (const [answer, elapsedMs] of [['s', 1010], ['st', 1020], ['sta', 1030]] as const) {
    checkpoint.answer = answer
    checkpoint.elapsedMs = elapsedMs
    writeLessonCheckpoint(key, checkpoint)
    expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({ answer, elapsedMs })
  }

  expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
    ...checkpoint,
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: checkpoint.startedAt,
  })
  expect(readLessonCheckpoint(key, ids)).toMatchObject({
    index: 0,
    answer: 'sta',
    wrongAttempts: 0,
    elapsedMs: 1030,
    startedAt: checkpoint.startedAt,
  })
})

test('a new results array rebuilds the cache and restores the target boundary', () => {
  const key = 'bot3:serialization:boundary'
  const checkpoint = fullCheckpoint()
  writeLessonCheckpoint(key, checkpoint)

  checkpoint.results = [...checkpoint.results, result(ids[0])]
  checkpoint.index = 1
  checkpoint.answer = ''
  checkpoint.elapsedMs = 1500
  checkpoint.targetId = ids[1]
  writeLessonCheckpoint(key, checkpoint)

  expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
    ...checkpoint,
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: checkpoint.startedAt,
  })
  expect(readLessonCheckpoint(key, ids)).toMatchObject({
    index: 1,
    answer: '',
    results: checkpoint.results,
    targetId: ids[1],
    elapsedMs: 1500,
  })
})

test('cached results are isolated per checkpoint key', () => {
  const results: LessonCheckpoint['results'] = []
  const shared = fullCheckpoint()
  shared.results = results
  writeLessonCheckpoint('bot3:serialization:left', { ...shared, answer: 'left' })
  writeLessonCheckpoint('bot3:serialization:right', { ...shared, answer: 'right' })

  expect(readLessonCheckpoint('bot3:serialization:left', ids)?.answer).toBe('left')
  expect(readLessonCheckpoint('bot3:serialization:right', ids)?.answer).toBe('right')
})

test('clearing a checkpoint removes the stored value', () => {
  const key = 'bot3:serialization:clear'
  writeLessonCheckpoint(key, fullCheckpoint())
  expect(localStorage.getItem(key)).toBeTruthy()

  writeLessonCheckpoint(key)
  expect(localStorage.getItem(key)).toBeNull()
  expect(readLessonCheckpoint(key, ids)).toBeUndefined()
})
