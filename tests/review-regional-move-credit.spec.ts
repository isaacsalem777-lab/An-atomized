import { expect, test } from '@playwright/test'
import type { AnatomyId } from '../src/data/anatomy'
import {
  CHECKPOINT_SCHEMA_VERSION,
  legacyLessonCheckpointKey,
  readLessonCheckpoint,
  readScopedLessonCheckpoint,
  stableLessonCheckpointKey,
  writeLessonCheckpoint,
  type LessonCheckpoint,
  type LessonCheckpointScope,
} from '../src/muscularLessonResume'
import {
  isMuscularLessonMastered,
  PROGRESS_STORAGE_KEY,
  readMuscularProgress,
  recordMuscularIdentification,
} from '../src/muscularProgress'

const biceps = 'anatomy:muscle:biceps-brachii:right' as unknown as AnatomyId
const serratus = 'anatomy:muscle:serratus-anterior:right' as unknown as AnatomyId
const deltoid = 'anatomy:muscle:deltoid:right' as unknown as AnatomyId
const pectoralis = 'anatomy:muscle:pectoralis-major:right' as unknown as AnatomyId
const inserted = 'anatomy:muscle:trapezius:right' as unknown as AnatomyId
const oldLeft = 'anatomy:muscle:transversus-menti:left' as unknown as AnatomyId
const oldRight = 'anatomy:muscle:transversus-menti:right' as unknown as AnatomyId
const unpaired = 'anatomy:muscle:transversus-menti:unpaired' as unknown as AnatomyId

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

function answer(structureId: AnatomyId) {
  return {
    structureId,
    originalAnswer: 'answer',
    normalizedAnswer: 'answer',
    expectedName: 'Target',
    correct: true,
    durationMs: 1000,
  }
}

test('regional move keeps lesson-local checkpoint credit and clears the moved prompt', () => {
  const scope: LessonCheckpointScope = {
    lessonId: 'muscular-arm',
    preview: false,
    revision: 'arm-old',
    ids: [biceps, serratus],
  }
  const saved: LessonCheckpoint = {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1_700_000_000_000,
    guided: false,
    index: 1,
    answer: 'Serratus anterior',
    awaitingContinue: false,
    results: [answer(biceps)],
    wrongAttempts: 0,
    elapsedMs: 1000,
  }
  const legacyKey = legacyLessonCheckpointKey(scope)
  expect(legacyKey).toBeTruthy()
  writeLessonCheckpoint(legacyKey!, saved)

  const restored = readScopedLessonCheckpoint(scope, [biceps, deltoid])
  expect(restored, JSON.stringify({ legacyKey, saved, currentIds: [biceps, deltoid] })).toMatchObject({
    index: 1,
    answer: '',
    results: [answer(biceps)],
  })
})

test('regional move cannot claim destination mastery or skip the newly inserted target', () => {
  const lesson = {
    id: 'muscular-upper-torso',
    ids: [pectoralis, serratus],
    revision: 'torso-new',
    legacyRevision: 'torso-old',
    legacyIds: [pectoralis, deltoid],
  }
  expect(readMuscularProgress(lesson)).toEqual({})
  expect(isMuscularLessonMastered(readMuscularProgress(lesson))).toBe(false)

  const stored = {
    schemaVersion: 1,
    chapters: {},
    muscularMilestone3: {
      [lesson.id]: {
        version: 1,
        revision: lesson.legacyRevision,
        identification: { correct: 2, total: 2, durationMs: 2000 },
      },
    },
  }
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(stored))
  const progress = readMuscularProgress(lesson)
  const input = JSON.stringify({ stored, lesson })

  expect(progress, input).toEqual({
    identification: { correct: 1, total: 1, durationMs: 2000 },
    pendingIds: [serratus],
  })
  expect(isMuscularLessonMastered(progress), input).toBe(false)
})

function seedProgress(
  lessonId: string,
  record: {
    version: number
    revision: string
    identification: { correct: number; total: number; durationMs: number }
    targetIds?: readonly string[]
  },
): void {
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({
    schemaVersion: 1,
    chapters: {},
    muscularMilestone3: { [lessonId]: record },
  }))
}

test('insertion keeps earned credit and marks every genuinely new target pending', () => {
  const oldLesson = {
    id: 'muscular-arm-insert',
    ids: [biceps, serratus],
    revision: 'arm-old',
  }
  recordMuscularIdentification(oldLesson, { correct: 2, total: 2, durationMs: 2000 })
  const currentLesson = {
    ...oldLesson,
    ids: [biceps, inserted, serratus],
    revision: 'arm-new',
  }
  const progress = readMuscularProgress(currentLesson)

  expect(progress).toEqual({
    identification: { correct: 2, total: 2, durationMs: 2000 },
    pendingIds: [inserted],
  })
  expect(isMuscularLessonMastered(progress)).toBe(false)
})

test('removing a retired target keeps only the credit that still maps to current IDs', () => {
  const lesson = {
    id: 'muscular-arm-removal',
    ids: [biceps, deltoid],
    revision: 'arm-new',
    legacyRevision: 'arm-old',
    legacyIds: [biceps, serratus, deltoid],
  }
  seedProgress(lesson.id, {
    version: 1,
    revision: 'arm-old',
    identification: { correct: 3, total: 3, durationMs: 3000 },
  })
  const progress = readMuscularProgress(lesson)

  expect(progress).toEqual({ identification: { correct: 2, total: 2, durationMs: 3000 } })
  expect(isMuscularLessonMastered(progress)).toBe(true)
})

test('regional reassignment never transfers source credit to the destination lesson', () => {
  const sourceOld = {
    id: 'muscular-arm-source',
    ids: [biceps, serratus],
    revision: 'arm-old',
  }
  recordMuscularIdentification(sourceOld, { correct: 2, total: 2, durationMs: 2000 })
  const sourceNow = { ...sourceOld, ids: [biceps], revision: 'arm-new' }
  const destination = {
    id: 'muscular-upper-torso-destination',
    ids: [pectoralis, serratus],
    revision: 'torso-new',
  }

  expect(readMuscularProgress(sourceNow)).toEqual({
    identification: { correct: 1, total: 1, durationMs: 2000 },
  })
  expect(isMuscularLessonMastered(readMuscularProgress(sourceNow))).toBe(true)
  expect(readMuscularProgress(destination)).toEqual({})
  expect(isMuscularLessonMastered(readMuscularProgress(destination))).toBe(false)
})

test('alias migration narrows a full result and rejects a partial result', () => {
  const lesson = {
    id: 'muscular-head-neck-alias',
    ids: [unpaired],
    revision: 'canonical',
    legacyRevision: 'bilateral',
    legacyIds: [oldLeft, oldRight],
  }
  seedProgress(lesson.id, {
    version: 1,
    revision: 'bilateral',
    identification: { correct: 2, total: 2, durationMs: 2000 },
  })
  expect(readMuscularProgress(lesson)).toEqual({
    identification: { correct: 1, total: 1, durationMs: 2000 },
  })
  expect(isMuscularLessonMastered(readMuscularProgress(lesson))).toBe(true)

  seedProgress(lesson.id, {
    version: 1,
    revision: 'bilateral',
    identification: { correct: 1, total: 2, durationMs: 2000 },
    targetIds: [oldLeft, oldRight],
  })
  expect(readMuscularProgress(lesson)).toEqual({})
  expect(isMuscularLessonMastered(readMuscularProgress(lesson))).toBe(false)
})

test('alias-form current identities are credited instead of being marked pending', () => {
  const canonicalLesson = {
    id: 'muscular-head-neck-current-alias',
    ids: [unpaired],
    revision: 'canonical',
  }
  recordMuscularIdentification(canonicalLesson, { correct: 1, total: 1, durationMs: 1000 })
  const aliasLesson = { ...canonicalLesson, ids: [oldLeft, oldRight] }
  const progress = readMuscularProgress(aliasLesson)

  expect(progress).toEqual({
    identification: { correct: 1, total: 1, durationMs: 1000 },
  })
  expect(isMuscularLessonMastered(progress)).toBe(true)
})

test('regional move preserves wrong-attempt accounting without granting the moved-in target', () => {
  const lesson = {
    id: 'muscular-upper-torso-wrongs',
    ids: [pectoralis, serratus],
    revision: 'torso-new',
    legacyRevision: 'torso-old',
    legacyIds: [pectoralis, deltoid],
  }
  seedProgress(lesson.id, {
    version: 1,
    revision: 'torso-old',
    identification: { correct: 2, total: 3, durationMs: 2000 },
  })
  const progress = readMuscularProgress(lesson)

  expect(progress).toEqual({
    identification: { correct: 1, total: 2, durationMs: 2000 },
    pendingIds: [serratus],
  })
  expect(isMuscularLessonMastered(progress)).toBe(false)
})

test('an interrupted checkpoint resumes earned state exactly and clears a target-bound streak', () => {
  const lesson = {
    id: 'muscular-arm-interrupted',
    ids: [biceps, inserted, serratus],
    revision: 'arm-new',
  }
  const key = stableLessonCheckpointKey({ lessonId: lesson.id, preview: false })
  writeLessonCheckpoint(key, {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1_700_000_000_000,
    guided: false,
    index: 1,
    answer: 'Tra',
    awaitingContinue: false,
    results: [answer(biceps)],
    wrongAttempts: 3,
    elapsedMs: 4500,
    targetId: serratus,
    targetIds: [biceps, serratus],
  })
  const restored = readLessonCheckpoint(key, lesson.ids)

  expect(restored, JSON.stringify({ key, currentIds: lesson.ids })).toMatchObject({
    index: 1,
    answer: '',
    results: [answer(biceps)],
    wrongAttempts: 0,
    elapsedMs: 4500,
    startedAt: 1_700_000_000_000,
  })
  expect(restored?.targetId).toBe(inserted)
  expect(readMuscularProgress(lesson)).toEqual({})
  expect(isMuscularLessonMastered(readMuscularProgress(lesson))).toBe(false)
})
