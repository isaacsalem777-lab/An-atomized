import { expect, test } from '@playwright/test'
import type { AnatomyId } from '../src/data/anatomy'
import {
  CHECKPOINT_SCHEMA_VERSION,
  legacyLessonCheckpointKey,
  readLessonCheckpoint,
  readScopedLessonCheckpoint,
  stableLessonCheckpointKey,
  writeLessonCheckpoint,
  writeScopedLessonCheckpoint,
  type LessonCheckpoint,
  type LessonCheckpointScope,
} from '../src/muscularLessonResume'

const A = 'anatomy:muscle:frontalis:right' as unknown as AnatomyId
const B = 'anatomy:muscle:masseter:right' as unknown as AnatomyId
const C = 'anatomy:muscle:temporalis:right' as unknown as AnatomyId
const NEW = 'anatomy:muscle:sternocleidomastoid:right' as unknown as AnatomyId
const RETIRED = 'anatomy:muscle:retired:right' as unknown as AnatomyId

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

/**
 * Fault injection confined to one local-storage key. A read-back throw is
 * armed only after that key is written, so the initial stable read and legacy
 * discovery still work, and fires once so the test can inspect the write.
 */
function guardedStorage(failure: { setKey?: string; readBackKey?: string }): Storage & { allowWrites(): void } {
  const base = memoryStorage()
  let readBackThrowPending = false
  let writesAllowed = false
  return {
    get length() { return base.length },
    clear: () => base.clear(),
    getItem: key => {
      if (failure.readBackKey === key && readBackThrowPending) {
        readBackThrowPending = false
        throw new Error('simulated stable read-back failure')
      }
      return base.getItem(key)
    },
    key: index => base.key(index),
    removeItem: key => base.removeItem(key),
    setItem: (key, value) => {
      if (failure.setKey === key && !writesAllowed) throw new Error('simulated QuotaExceededError')
      if (failure.readBackKey === key) readBackThrowPending = true
      base.setItem(key, value)
    },
    allowWrites() { writesAllowed = true },
  }
}

function installGuardedLocalStorage(storage: Storage): void {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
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

function checkpoint(overrides: Partial<LessonCheckpoint> = {}): LessonCheckpoint {
  return {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: 1_700_000_000_000,
    guided: false,
    index: 0,
    answer: '',
    awaitingContinue: false,
    results: [],
    wrongAttempts: 0,
    elapsedMs: 1_000,
    ...overrides,
  }
}

function scope(overrides: Partial<LessonCheckpointScope> = {}): LessonCheckpointScope {
  return {
    lessonId: 'muscular-arm',
    preview: false,
    revision: 'legacy-revision',
    ids: [A, B, C],
    ...overrides,
  }
}

function seedLegacy(lessonScope: LessonCheckpointScope, saved: LessonCheckpoint): string {
  const key = legacyLessonCheckpointKey(lessonScope)
  if (!key) throw new Error('scope must carry a legacy revision and target list')
  writeLessonCheckpoint(key, saved)
  return key
}

test.beforeEach(() => installStorage())

test('a blocked local read recovers the exact session checkpoint', () => {
  const lessonScope = scope()
  const key = stableLessonCheckpointKey(lessonScope)
  const saved = checkpoint({ index: 1, targetIds: [A, B, C], targetId: B, answer: 'Mass', results: [answer(A)], wrongAttempts: 2 })
  sessionStorage.setItem(key, JSON.stringify(saved))
  const local = memoryStorage()
  installGuardedLocalStorage({
    ...local,
    getItem: () => { throw new DOMException('Local storage blocked', 'SecurityError') },
  })
  expect(readLessonCheckpoint(key, [A, B, C])).toMatchObject(saved)
  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])).toMatchObject(saved)

  local.setItem(key, JSON.stringify({ ...saved, answer: 'Masseter' }))
  installGuardedLocalStorage(local)
  expect(readLessonCheckpoint(key, [A, B, C])?.answer).toBe('Masseter')
  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])?.answer).toBe('Masseter')
  local.setItem(key, '{')
  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])).toBeUndefined()
})

test('a blocked local enumeration leaves legacy session recovery available', () => {
  const lessonScope = scope()
  const key = legacyLessonCheckpointKey(lessonScope)
  if (!key) throw new Error('scope must carry a legacy revision and target list')
  sessionStorage.setItem(key, JSON.stringify(checkpoint({ answer: 'front' })))
  const local = memoryStorage()
  installGuardedLocalStorage({
    ...local,
    get length() { throw new DOMException('Local storage blocked', 'SecurityError') },
    getItem: () => { throw new DOMException('Local storage blocked', 'SecurityError') },
    setItem: () => { throw new DOMException('Local storage blocked', 'SecurityError') },
  })
  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])?.answer).toBe('front')
  expect(sessionStorage.getItem(key)).toBeTruthy()
})

test('stable key depends only on lesson and preview mode', () => {
  const normal = stableLessonCheckpointKey({ lessonId: 'muscular-arm', preview: false })
  expect(stableLessonCheckpointKey({
    lessonId: 'muscular-arm', preview: false, revision: 'changed', ids: [NEW, A],
  })).toBe(normal)
  expect(stableLessonCheckpointKey({ lessonId: 'muscular-arm', preview: true })).not.toBe(normal)
  expect(stableLessonCheckpointKey({ lessonId: 'muscular-leg', preview: false })).not.toBe(normal)
})

test('legacy checkpoint migrates once to the stable key and is retired', () => {
  const lessonScope = scope()
  const legacyKey = seedLegacy(lessonScope, checkpoint({
    index: 1, answer: 'Masseter', results: [answer(A)], wrongAttempts: 2, elapsedMs: 4_500,
  }))
  const stableKey = stableLessonCheckpointKey(lessonScope)

  const restored = readScopedLessonCheckpoint(lessonScope, [A, B, C])
  expect(restored).toMatchObject({
    guided: false, index: 1, answer: 'Masseter', awaitingContinue: false,
    wrongAttempts: 2, elapsedMs: 4_500, schemaVersion: CHECKPOINT_SCHEMA_VERSION,
  })
  expect(restored?.results.map(item => item.structureId)).toEqual([A])
  expect(localStorage.getItem(stableKey)).toBeTruthy()
  expect(localStorage.getItem(legacyKey)).toBeNull()
  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])).toMatchObject({ answer: 'Masseter', index: 1 })
})

test('normal and preview checkpoints remain isolated', () => {
  const normalScope = scope({ preview: false })
  const previewScope = scope({ preview: true })
  seedLegacy(normalScope, checkpoint({ answer: 'normal-answer' }))
  seedLegacy(previewScope, checkpoint({ answer: 'preview-answer' }))

  expect(readScopedLessonCheckpoint(normalScope, [A, B, C])?.answer).toBe('normal-answer')
  expect(readScopedLessonCheckpoint(previewScope, [A, B, C])?.answer).toBe('preview-answer')
  expect(stableLessonCheckpointKey(normalScope)).not.toBe(stableLessonCheckpointKey(previewScope))
})

test('insertion before the prompt preserves earned results but clears the stale answer and streak', () => {
  const lessonScope = scope()
  seedLegacy(lessonScope, checkpoint({
    index: 1, answer: 'typed-for-old-target', results: [answer(A)], elapsedMs: 3_000, wrongAttempts: 1,
  }))

  const restored = readScopedLessonCheckpoint(lessonScope, [A, NEW, B, C])
  expect(restored).toMatchObject({
    index: 1, answer: '', awaitingContinue: false, elapsedMs: 3_000, wrongAttempts: 0,
  })
  expect(restored?.results.map(item => item.structureId)).toEqual([A])
})

test('removal drops retired results without discarding still-valid work', () => {
  const lessonScope = scope({ ids: [A, RETIRED, C] })
  seedLegacy(lessonScope, checkpoint({
    index: 2, answer: 'typed-for-C', results: [answer(A), answer(RETIRED)], awaitingContinue: false,
  }))

  const restored = readScopedLessonCheckpoint(lessonScope, [A, C])
  expect(restored).toMatchObject({ index: 1, answer: 'typed-for-C' })
  expect(restored?.results.map(item => item.structureId)).toEqual([A])
})

test('insertion ahead of credited work preserves credit through successive reloads', () => {
  const lessonScope = scope()
  const ids = [NEW, A, B, C]
  seedLegacy(lessonScope, checkpoint({
    index: 2, answer: 'old prompt', results: [answer(A), answer(B)],
  }))

  const restored = readScopedLessonCheckpoint(lessonScope, ids)
  expect(restored).toMatchObject({ index: 0, targetId: NEW, answer: '', guided: false })
  expect(restored?.results.map(item => item.structureId)).toEqual([A, B])
  expect(readScopedLessonCheckpoint(lessonScope, ids)).toEqual(restored)

  const anotherInsertion = [NEW, A, RETIRED, B, C]
  expect(readScopedLessonCheckpoint(lessonScope, anotherInsertion)).toMatchObject({
    index: 0, targetId: NEW, results: [answer(A), answer(B)],
  })
})

test('a newly added target cannot inherit credit from a malformed legacy record', () => {
  const lessonScope = scope()
  seedLegacy(lessonScope, checkpoint({ results: [answer(NEW)] }))
  expect(readScopedLessonCheckpoint(lessonScope, [NEW, A, B, C])).toBeUndefined()
})

test('older stable checkpoints retain credit beyond the inserted prompt', () => {
  const lessonScope = scope()
  writeLessonCheckpoint(stableLessonCheckpointKey(lessonScope), checkpoint({
    index: 1, answer: 'old prompt', results: [answer(A), answer(C)],
  }))
  expect(readScopedLessonCheckpoint(lessonScope, [A, NEW, B, C])).toMatchObject({
    index: 1, targetId: NEW, answer: '', results: [answer(A), answer(C)],
  })
})

test('AXIOM regional moves keep credited work but clear answers tied to moved targets', () => {
  const biceps = 'anatomy:muscle:biceps-brachii:right' as unknown as AnatomyId
  const serratus = 'anatomy:muscle:serratus-anterior:right' as unknown as AnatomyId
  const deltoid = 'anatomy:muscle:deltoid:right' as unknown as AnatomyId
  const pectoralis = 'anatomy:muscle:pectoralis-major:right' as unknown as AnatomyId

  // Arm: serratus moves out, deltoid moves in before the saved prompt.
  const armScope = scope({ lessonId: 'muscular-arm', ids: [biceps, serratus] })
  seedLegacy(armScope, checkpoint({
    index: 1, answer: 'Serratus anterior', results: [answer(biceps)],
  }))
  const arm = readScopedLessonCheckpoint(armScope, [biceps, deltoid])
  expect(arm).toMatchObject({ index: 1, answer: '' })
  expect(arm?.results.map(item => item.structureId)).toEqual([biceps])

  // Upper torso: deltoid moves out, serratus moves in before the saved prompt.
  const torsoScope = scope({ lessonId: 'muscular-upper-torso', ids: [pectoralis, deltoid] })
  seedLegacy(torsoScope, checkpoint({
    index: 1, answer: 'Deltoid', results: [answer(pectoralis)],
  }))
  const torso = readScopedLessonCheckpoint(torsoScope, [pectoralis, serratus])
  expect(torso).toMatchObject({ index: 1, answer: '' })
  expect(torso?.results.map(item => item.structureId)).toEqual([pectoralis])
})

test('alias collapse merges bilateral results into the single canonical identity', () => {
  const oldLeft = 'anatomy:muscle:transversus-menti:left' as unknown as AnatomyId
  const oldRight = 'anatomy:muscle:transversus-menti:right' as unknown as AnatomyId
  const canonical = 'anatomy:muscle:transversus-menti:unpaired' as unknown as AnatomyId
  const lessonScope = scope({ lessonId: 'muscular-head-neck', ids: [oldLeft, oldRight] })
  seedLegacy(lessonScope, checkpoint({
    index: 1, answer: 'Transversus menti', awaitingContinue: true,
    results: [answer(oldLeft), answer(oldRight)],
  }))

  const restored = readScopedLessonCheckpoint(lessonScope, [canonical])
  expect(restored).toMatchObject({ index: 0, awaitingContinue: true, answer: 'Transversus menti' })
  expect(restored?.results).toHaveLength(1)
  expect(restored?.results[0].structureId).toBe(canonical)
})

test('invalid legacy records are not promoted to the stable key', () => {
  const lessonScope = scope()
  const legacyKey = seedLegacy(lessonScope, checkpoint({ results: [answer(RETIRED)] }))

  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])).toBeUndefined()
  expect(localStorage.getItem(stableLessonCheckpointKey(lessonScope))).toBeNull()
  expect(localStorage.getItem(legacyKey)).toBeTruthy()
})

test('completed legacy checkpoint is retired instead of replaying answered targets', () => {
  const lessonScope = scope({ ids: [A, B] })
  const legacyKey = seedLegacy(lessonScope, checkpoint({ results: [answer(A), answer(B)] }))

  expect(readScopedLessonCheckpoint(lessonScope, [A, B])).toBeUndefined()
  expect(localStorage.getItem(legacyKey)).toBeNull()
  expect(JSON.parse(localStorage.getItem(stableLessonCheckpointKey(lessonScope))!)).toEqual({ cleared: true })
})

test('exact Learn and Test state survives migration when the target is unchanged', () => {
  const lessonScope = scope()
  seedLegacy(lessonScope, checkpoint({
    guided: false, index: 2, answer: 'Mas', wrongAttempts: 3, elapsedMs: 4_500,
    results: [answer(A), answer(B)], startedAt: 1_700_000_010_000,
  }))

  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])).toMatchObject({
    guided: false, index: 2, answer: 'Mas', wrongAttempts: 3, elapsedMs: 4_500,
    startedAt: 1_700_000_010_000,
  })
})

test('replay after completion clears both stable and legacy keys', () => {
  const lessonScope = scope()
  const legacyKey = seedLegacy(lessonScope, checkpoint({ answer: 'stale' }))
  writeScopedLessonCheckpoint(lessonScope, checkpoint({ index: 1, answer: 'stale' }))

  writeScopedLessonCheckpoint(lessonScope)

  expect(localStorage.getItem(legacyKey)).toBeNull()
  seedLegacy(lessonScope, checkpoint({ answer: 'restored by an older tab' }))
  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])).toBeUndefined()
})

test('a stable-key quota failure keeps the migrated checkpoint and the legacy key', () => {
  const lessonScope = scope()
  const stableKey = stableLessonCheckpointKey(lessonScope)
  installGuardedLocalStorage(guardedStorage({ setKey: stableKey }))
  const legacyKey = seedLegacy(lessonScope, checkpoint({
    index: 1, answer: 'Masseter', results: [answer(A)], wrongAttempts: 2, elapsedMs: 4_500,
  }))

  const restored = readScopedLessonCheckpoint(lessonScope, [A, B, C])

  expect(restored).toMatchObject({ index: 1, answer: 'Masseter', wrongAttempts: 2, elapsedMs: 4_500 })
  expect(restored?.results.map(item => item.structureId)).toEqual([A])
  expect(localStorage.getItem(stableKey)).toBeNull()
  expect(localStorage.getItem(legacyKey)).toBeTruthy()
})

test('writeLessonCheckpoint reports a stable-key quota failure then a successful retry', () => {
  const lessonScope = scope()
  const stableKey = stableLessonCheckpointKey(lessonScope)
  const storage = guardedStorage({ setKey: stableKey })
  installGuardedLocalStorage(storage)
  const saved = checkpoint({ answer: 'Masseter' })

  expect(writeLessonCheckpoint(stableKey, saved)).toBe(false)
  expect(localStorage.getItem(stableKey)).toBeNull()

  storage.allowWrites()
  expect(writeLessonCheckpoint(stableKey, saved)).toBe(true)
  expect(localStorage.getItem(stableKey)).toBeTruthy()
})

test('a scoped save with a stable-key quota failure retires legacy keys only after a successful retry', () => {
  const lessonScope = scope()
  const stableKey = stableLessonCheckpointKey(lessonScope)
  const storage = guardedStorage({ setKey: stableKey })
  installGuardedLocalStorage(storage)
  const legacyKey = seedLegacy(lessonScope, checkpoint({
    index: 1, answer: 'Masseter', results: [answer(A)],
  }))
  const saved = checkpoint({ index: 1, answer: 'Masseter', results: [answer(A)] })

  expect(() => writeScopedLessonCheckpoint(lessonScope, saved)).not.toThrow()
  expect(localStorage.getItem(stableKey)).toBeNull()
  expect(localStorage.getItem(legacyKey)).toBeTruthy()

  storage.allowWrites()
  writeScopedLessonCheckpoint(lessonScope, saved)

  const written = JSON.parse(localStorage.getItem(stableKey)!)
  expect(written.targetIds).toEqual([A, B, C])
  expect(localStorage.getItem(legacyKey)).toBeNull()
})

test('a scoped clear with a stable-key quota failure preserves legacy data until a successful retry', () => {
  const lessonScope = scope()
  const stableKey = stableLessonCheckpointKey(lessonScope)
  const storage = guardedStorage({ setKey: stableKey })
  installGuardedLocalStorage(storage)
  const legacyKey = seedLegacy(lessonScope, checkpoint({
    index: 1, answer: 'Masseter', results: [answer(A)],
  }))

  expect(() => writeScopedLessonCheckpoint(lessonScope)).not.toThrow()
  expect(localStorage.getItem(stableKey)).toBeNull()
  expect(localStorage.getItem(legacyKey)).toBeTruthy()
  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])).toMatchObject({ answer: 'Masseter', index: 1 })
  expect(localStorage.getItem(legacyKey)).toBeTruthy()

  storage.allowWrites()
  writeScopedLessonCheckpoint(lessonScope)

  expect(localStorage.getItem(stableKey)).toBe('{"cleared":true}')
  expect(localStorage.getItem(legacyKey)).toBeNull()
  expect(readScopedLessonCheckpoint(lessonScope, [A, B, C])).toBeUndefined()
})

test('a session cleanup failure does not fail a successful stable write', () => {
  const stableKey = stableLessonCheckpointKey(scope())
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      ...memoryStorage(),
      removeItem: () => { throw new Error('simulated session cleanup failure') },
    },
  })

  expect(writeLessonCheckpoint(stableKey, checkpoint({ answer: 'Masseter' }))).toBe(true)
  expect(localStorage.getItem(stableKey)).toBeTruthy()
})

test('a completed legacy checkpoint is kept when its tombstone write hits quota', () => {
  const lessonScope = scope({ ids: [A, B] })
  const stableKey = stableLessonCheckpointKey(lessonScope)
  installGuardedLocalStorage(guardedStorage({ setKey: stableKey }))
  const legacyKey = seedLegacy(lessonScope, checkpoint({ results: [answer(A), answer(B)] }))

  expect(readScopedLessonCheckpoint(lessonScope, [A, B])).toBeUndefined()
  expect(localStorage.getItem(stableKey)).toBeNull()
  expect(localStorage.getItem(legacyKey)).toBeTruthy()
})

test('a post-write verification failure still returns the migrated checkpoint', () => {
  const lessonScope = scope()
  const stableKey = stableLessonCheckpointKey(lessonScope)
  installGuardedLocalStorage(guardedStorage({ readBackKey: stableKey }))
  const legacyKey = seedLegacy(lessonScope, checkpoint({
    index: 1, answer: 'Masseter', results: [answer(A)], wrongAttempts: 2,
  }))

  const restored = readScopedLessonCheckpoint(lessonScope, [A, B, C])

  expect(restored).toMatchObject({ index: 1, answer: 'Masseter', wrongAttempts: 2 })
  expect(restored?.results.map(item => item.structureId)).toEqual([A])
  expect(localStorage.getItem(stableKey)).toBeTruthy()
  expect(localStorage.getItem(legacyKey)).toBeTruthy()
})
