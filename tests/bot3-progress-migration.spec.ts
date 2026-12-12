import { expect, test } from '@playwright/test'
import type { AnatomyId } from '../src/data/anatomy'
import {
  isEarnedIdentificationResult,
  isMuscularLessonMastered,
  PROGRESS_STORAGE_KEY,
  readMuscularProgress,
  recordMuscularIdentification,
} from '../src/muscularProgress'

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

test.beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
})

test('earned-result gate rejects partial results before preview or stored progress can show mastery', () => {
  const lesson = { id: 'bot3:earned-gate', ids: IDS, revision: 'abc123' }

  expect(isEarnedIdentificationResult({ correct: 2, total: 3, durationMs: 1000 }, 3)).toBe(false)
  expect(isEarnedIdentificationResult({ correct: 3, total: 2, durationMs: 1000 }, 3)).toBe(false)
  expect(isEarnedIdentificationResult({ correct: 3, total: 3, durationMs: -1 }, 3)).toBe(false)
  // Wrong guesses may inflate attempts, but never replace a correct answer.
  expect(isEarnedIdentificationResult({ correct: 3, total: 5, durationMs: 1000 }, 3)).toBe(true)

  recordMuscularIdentification(lesson, { correct: 2, total: 3, durationMs: 1000 })
  expect(readMuscularProgress(lesson)).toEqual({})
  expect(isMuscularLessonMastered(readMuscularProgress(lesson))).toBe(false)
})

test('newly available target turns an old completion into pending work, not accidental mastery', () => {
  const lesson = { id: 'bot3:lesson', ids: IDS, revision: 'abc123' }
  recordMuscularIdentification(lesson, { correct: 3, total: 3, durationMs: 3000 })
  expect(isMuscularLessonMastered(readMuscularProgress(lesson))).toBe(true)

  const evolved = { ...lesson, ids: [...IDS, 'anatomy:muscle:new:right' as unknown as AnatomyId], revision: 'def456' }
  expect(isMuscularLessonMastered(readMuscularProgress(evolved))).toBe(false)
  expect(readMuscularProgress(evolved).pendingIds).toEqual(['anatomy:muscle:new:right'])
  expect(readMuscularProgress(evolved).identification).toEqual({ correct: 3, total: 3, durationMs: 3000 })
})

test('a full result can replace a partial record from an older revision', () => {
  const old = { id: 'bot3:grow', ids: [IDS[0]], revision: 'old' }
  recordMuscularIdentification(old, { correct: 1, total: 1, durationMs: 1000 })
  const evolved = { ...old, ids: IDS, revision: 'new' }
  const result = recordMuscularIdentification(evolved, { correct: 3, total: 3, durationMs: 3000 })
  expect(result).toEqual({ identification: { correct: 3, total: 3, durationMs: 3000 } })
  expect(isMuscularLessonMastered(readMuscularProgress(evolved))).toBe(true)
  const saved = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) ?? '{}')
  expect(saved.muscularMilestone3['bot3:grow'].history).toHaveLength(1)
})

test('revision with only a reorder preserves credited results', () => {
  const lesson = { id: 'bot3:lesson', ids: IDS, revision: 'abc123' }
  recordMuscularIdentification(lesson, { correct: 3, total: 3, durationMs: 3000 })
  const reordered = { ...lesson, ids: [...IDS].reverse(), revision: 'def456' }
  const progress = readMuscularProgress(reordered)
  expect(progress.pendingIds).toBeUndefined()
  expect(isMuscularLessonMastered(progress)).toBe(true)
})

test('legacy partial result is read only with its exact legacy target set', () => {
  const legacyIds = [IDS[0], IDS[1]]
  const lesson = {
    id: 'bot3:lesson',
    ids: IDS,
    revision: 'current',
    legacyRevision: 'legacy',
    legacyIds,
  }
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({
    schemaVersion: 1,
    chapters: {},
    muscularMilestone3: {
      [lesson.id]: {
        version: 1,
        revision: 'legacy',
        identification: { correct: 2, total: 2, durationMs: 2000 },
        targetIds: legacyIds,
      },
    },
  }))
  const progress = readMuscularProgress(lesson)
  expect(progress.pendingIds).toEqual([IDS[2]])
  expect(isMuscularLessonMastered(progress)).toBe(false)
})

test('full legacy result narrows retired duplicate identities without granting pending targets', () => {
  const oldLeft = 'anatomy:muscle:transversus-menti:left' as unknown as AnatomyId
  const oldRight = 'anatomy:muscle:transversus-menti:right' as unknown as AnatomyId
  const canonical = 'anatomy:muscle:transversus-menti:unpaired' as unknown as AnatomyId
  const added = 'anatomy:muscle:new:right' as unknown as AnatomyId
  const oldLesson = { id: 'bot3:alias', ids: [oldLeft, oldRight], revision: 'old' }
  recordMuscularIdentification(oldLesson, { correct: 2, total: 2, durationMs: 2000 })

  const evolved = { id: oldLesson.id, ids: [canonical, added], revision: 'new' }
  const progress = readMuscularProgress(evolved)
  expect(progress.identification).toEqual({ correct: 1, total: 1, durationMs: 2000 })
  expect(progress.pendingIds).toEqual([added])
  expect(isMuscularLessonMastered(progress)).toBe(false)
})

test('partial legacy result is never promoted when duplicate identities are retired', () => {
  const oldLeft = 'anatomy:muscle:transversus-menti:left' as unknown as AnatomyId
  const oldRight = 'anatomy:muscle:transversus-menti:right' as unknown as AnatomyId
  const canonical = 'anatomy:muscle:transversus-menti:unpaired' as unknown as AnatomyId
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({
    schemaVersion: 1,
    chapters: {},
    muscularMilestone3: {
      'bot3:partial-alias': {
        version: 2,
        revision: 'old',
        identification: { correct: 1, total: 2, durationMs: 2000 },
        targetIds: [oldLeft, oldRight],
      },
    },
  }))
  const evolved = { id: 'bot3:partial-alias', ids: [canonical], revision: 'new' }
  expect(readMuscularProgress(evolved)).toEqual({})
})

test('malformed progress is backed up on save and never converted into completion', () => {
  localStorage.setItem(PROGRESS_STORAGE_KEY, '{"muscularMilestone3":')
  const lesson = { id: 'bot3:lesson', ids: IDS, revision: 'current' }
  expect(readMuscularProgress(lesson)).toEqual({})
  recordMuscularIdentification(lesson, { correct: 3, total: 3, durationMs: 100 })
  expect(localStorage.getItem('an-atomized-progress:invalid-backup')).toBeTruthy()
  expect(readMuscularProgress(lesson)).toEqual({ identification: { correct: 3, total: 3, durationMs: 100 } })
})

test('saving one lesson leaves other lesson history intact', () => {
  const first = { id: 'bot3:first', ids: IDS, revision: 'a' }
  const second = { id: 'bot3:second', ids: IDS, revision: 'b' }
  recordMuscularIdentification(first, { correct: 3, total: 3, durationMs: 100 })
  recordMuscularIdentification(second, { correct: 3, total: 3, durationMs: 200 })
  const saved = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) ?? '{}')
  expect(saved.muscularMilestone3['bot3:first'].identification.correct).toBe(3)
  expect(saved.muscularMilestone3['bot3:second'].identification.correct).toBe(3)
})
