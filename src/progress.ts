import { anatomyCatalog, type AnatomyId, structures } from './data/anatomy'

import { preserveMuscularProgress, PROGRESS_STORAGE_KEY } from './muscularProgress'

type ChallengePhase = 'learn' | 'practice' | 'challenge' | 'completion'

type LessonStatus = 'not-started' | 'learned' | 'practiced' | 'challenged' | 'mastered'

type AttemptResult = {
  readonly challengeId: string
  readonly lessonId: string
  readonly startedAt: number
  readonly completedAt: number
  readonly durationMs: number
  readonly total: number
  readonly correct: number
  readonly incorrect: number
  readonly accuracy: number
  readonly averageTimePerAnswer: number
  readonly structureMastery: ReadonlyMap<AnatomyId, 'correct' | 'incorrect' | 'untested'>
}

type LessonProgress = {
  readonly lessonId: string
  readonly status: LessonStatus
  readonly completedAt: number | null
  readonly bestAttempt: AttemptResult | null
  readonly attemptCount: number
  readonly structureMastery: ReadonlyMap<AnatomyId, 'correct' | 'incorrect' | 'untested'>
}

type ChapterProgress = {
  readonly chapterId: number
  readonly lessons: ReadonlyMap<string, LessonProgress>
  readonly completedAt: number | null
}

type ProgressState = {
  readonly chapters: ReadonlyMap<number, ChapterProgress>
}

const STORAGE_KEY = PROGRESS_STORAGE_KEY
const SCHEMA_VERSION = 1

type MigrationContext = {
  rootLegacy: boolean
  migrated: boolean
  unsafe: boolean
}

type AttemptNormalization = {
  attempt: AttemptResult | null
  migrated: boolean
}

const emptyMasteryMap = new Map<string, 'correct' | 'incorrect' | 'untested'>()
structures.forEach(structure => emptyMasteryMap.set(structure.id, 'untested'))

const emptyLesson: LessonProgress = {
  lessonId: '',
  status: 'not-started',
  completedAt: null,
  bestAttempt: null,
  attemptCount: 0,
  structureMastery: new Map(emptyMasteryMap) as unknown as ReadonlyMap<AnatomyId, 'correct' | 'incorrect' | 'untested'>,
}

function emptyChapter(chapterId: number): ChapterProgress {
  return {
    chapterId,
    lessons: new Map(),
    completedAt: null,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asFiniteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function asNonNegativeInt(value: unknown): number | null {
  const n = asFiniteNumber(value)
  if (n === null) return null
  if (!Number.isInteger(n) || n < 0) return null
  return n
}

function asTimestamp(value: unknown): number | null {
  const n = asFiniteNumber(value)
  if (n === null || n < 0) return null
  return n
}

/**
 * Legacy accuracy migration contract:
 * - Canonical persisted accuracy is a 0-1 fraction and new writes always include
 *   `schemaVersion: 1`.
 * - A stored accuracy above 1 is converted from 0-100 only when the record is
 *   reliably identifiable as legacy: an explicit marker (`accuracyScale`,
 *   `schemaVersion`, or `schema`) or corroborating `correct`/`total` counts.
 * - Corroboration requires finite counts with `0 <= correct <= total`, `total > 0`,
 *   and the stored percentage within 0.5 points of `(correct / total) * 100`.
 * - Migration runs on load, writes the canonical value back in the same storage
 *   key, and is idempotent because the canonical schema marker prevents reconversion.
 * - Malformed or unverifiable values remain rejected without discarding valid
 *   sibling lessons or chapters. If any stored record is malformed, migration
 *   is applied in memory only and the original raw storage is left untouched.
 */
function hasLegacyAccuracyMarker(value: unknown): boolean {
  if (!isRecord(value)) return false
  return value.accuracyScale === 'percent'
    || value.accuracyScale === '0-100'
    || value.schemaVersion === 'legacy'
    || value.schema === 'legacy-0-100'
}

function corroboratesLegacyPercent(accuracy: number, correct: number | null, total: number | null): boolean {
  if (correct === null || total === null || total <= 0 || correct < 0 || correct > total) return false
  const expectedPercent = (correct / total) * 100
  return Math.abs(accuracy - expectedPercent) <= 0.5
}

const validStatuses = new Set<LessonStatus>(['not-started', 'learned', 'practiced', 'challenged', 'mastered'])
const validMastery = new Set<'correct' | 'incorrect' | 'untested'>(['correct', 'incorrect', 'untested'])

function normalizeMastery(
  value: unknown,
  migration?: MigrationContext,
): ReadonlyMap<AnatomyId, 'correct' | 'incorrect' | 'untested'> {
  if (value === undefined || value === null) return new Map()
  if (!isRecord(value)) {
    if (migration) migration.unsafe = true
    return new Map()
  }
  const entries: Array<[AnatomyId, 'correct' | 'incorrect' | 'untested']> = []
  for (const [k, v] of Object.entries(value)) {
    if (typeof k !== 'string' || !validMastery.has(v as any)) {
      if (migration) migration.unsafe = true
      continue
    }
    entries.push([k as AnatomyId, v as 'correct' | 'incorrect' | 'untested'])
  }
  return new Map(entries)
}

function normalizeAccuracy(
  value: unknown,
  legacyEvidence: boolean,
): { value: number | null; migrated: boolean } {
  const n = asFiniteNumber(value)
  if (n === null) return { value: null, migrated: false }
  if (n >= 0 && n <= 1) return { value: n, migrated: false }
  if (n > 1 && n <= 100 && legacyEvidence) {
    return { value: Math.min(1, Math.max(0, n / 100)), migrated: true }
  }
  // Out-of-range values without reliable legacy evidence remain malformed.
  return { value: null, migrated: false }
}

function normalizeAttempt(
  value: unknown,
  fallbackLessonId: string,
  migration: MigrationContext,
): AttemptNormalization {
  const reject = (): AttemptNormalization => {
    migration.unsafe = true
    return { attempt: null, migrated: false }
  }
  if (!isRecord(value)) return reject()
  const total = asNonNegativeInt(value.total)
  const correct = asNonNegativeInt(value.correct)
  const incorrect = asNonNegativeInt(value.incorrect)
  const rawAccuracy = asFiniteNumber(value.accuracy)
  const legacyEvidence = migration.rootLegacy
    || hasLegacyAccuracyMarker(value)
    || (rawAccuracy !== null && corroboratesLegacyPercent(rawAccuracy, correct, total))
  const accuracyResult = normalizeAccuracy(value.accuracy, legacyEvidence)
  const durationMs = asFiniteNumber(value.durationMs)
  const averageTimePerAnswer = asFiniteNumber(value.averageTimePerAnswer)
  const startedAt = asTimestamp(value.startedAt)
  const completedAt = asTimestamp(value.completedAt)
  if (total === null || correct === null || incorrect === null || accuracyResult.value === null) return reject()
  if (durationMs === null || durationMs < 0 || averageTimePerAnswer === null || averageTimePerAnswer < 0) return reject()
  if (startedAt === null || completedAt === null) return reject()
  if (correct + incorrect !== total) {
    // Keep stored totals consistent; malformed attempt is ignored.
    return reject()
  }
  if (!accuracyResult.migrated && total > 0 && Math.abs(accuracyResult.value - correct / total) > 0.005) return reject()
  const lessonId = typeof value.lessonId === 'string' && value.lessonId ? value.lessonId : fallbackLessonId
  const challengeId = typeof value.challengeId === 'string' && value.challengeId ? value.challengeId : lessonId
  const structureMastery = normalizeMastery(value.structureMastery, migration)
  return {
    attempt: {
      challengeId,
      lessonId,
      startedAt,
      completedAt,
      durationMs,
      total,
      correct,
      incorrect,
      accuracy: accuracyResult.value,
      averageTimePerAnswer,
      structureMastery,
    },
    migrated: accuracyResult.migrated,
  }
}

function normalizeStatus(value: unknown): LessonStatus {
  return typeof value === 'string' && validStatuses.has(value as LessonStatus)
    ? value as LessonStatus
    : 'not-started'
}

function loadState(): ProgressState {
  const migration: MigrationContext = { rootLegacy: false, migrated: false, unsafe: false }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultState()
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return createDefaultState()
    migration.rootLegacy = hasLegacyAccuracyMarker(parsed)
    const chapters = new Map<number, ChapterProgress>()
    const chaptersData = parsed.chapters
    if (chaptersData !== undefined && !isRecord(chaptersData)) migration.unsafe = true
    for (const [chapterIdStr, chapterData] of Object.entries(isRecord(chaptersData) ? chaptersData : {})) {
      if (!isRecord(chapterData)) {
        migration.unsafe = true
        continue
      }
      const chapterId = Number(chapterIdStr)
      if (!Number.isInteger(chapterId) || chapterId < 0) {
        migration.unsafe = true
        continue
      }
      if (chapterData.completedAt !== undefined && chapterData.completedAt !== null && asTimestamp(chapterData.completedAt) === null) {
        migration.unsafe = true
      }
      const lessons = new Map<string, LessonProgress>()
      const lessonsData = chapterData.lessons
      if (lessonsData !== undefined && !isRecord(lessonsData)) migration.unsafe = true
      for (const [lessonIdKey, lessonDataValue] of Object.entries(isRecord(lessonsData) ? lessonsData : {})) {
        if (!isRecord(lessonDataValue)) {
          migration.unsafe = true
          continue
        }
        const lessonId = typeof lessonDataValue.lessonId === 'string' && lessonDataValue.lessonId ? lessonDataValue.lessonId : lessonIdKey
        if (!lessonId) {
          migration.unsafe = true
          continue
        }
        if (lessonDataValue.status !== undefined && !validStatuses.has(lessonDataValue.status as LessonStatus)) {
          migration.unsafe = true
        }
        if (lessonDataValue.completedAt !== undefined && lessonDataValue.completedAt !== null && asTimestamp(lessonDataValue.completedAt) === null) {
          migration.unsafe = true
        }
        if (lessonDataValue.attemptCount !== undefined && asNonNegativeInt(lessonDataValue.attemptCount) === null) {
          migration.unsafe = true
        }
        const storedAttempt = lessonDataValue.bestAttempt
        const attemptNormalization = storedAttempt === undefined || storedAttempt === null
          ? { attempt: null, migrated: false }
          : normalizeAttempt(storedAttempt, lessonId, migration)
        if (attemptNormalization.migrated) migration.migrated = true
        const structureMastery = normalizeMastery(lessonDataValue.structureMastery, migration)
        lessons.set(lessonId, {
          lessonId,
          status: normalizeStatus(lessonDataValue.status),
          completedAt: asTimestamp(lessonDataValue.completedAt),
          bestAttempt: attemptNormalization.attempt,
          attemptCount: asNonNegativeInt(lessonDataValue.attemptCount) ?? 0,
          structureMastery,
        })
      }
      chapters.set(chapterId, {
        chapterId,
        lessons,
        completedAt: asTimestamp(chapterData.completedAt),
      })
    }
    const nextState = chapters.size > 0 ? { chapters } : createDefaultState()
    if (migration.migrated && !migration.unsafe) {
      try {
        persistState(nextState)
      } catch (error) {
        if (!(error instanceof DOMException) || (error.name !== 'SecurityError' && error.name !== 'QuotaExceededError')) throw error
      }
    }
    return nextState
  } catch {
    return createDefaultState()
  }
}

function createDefaultState(): ProgressState {
  const chapters = new Map<number, ChapterProgress>()
  chapters.set(1, emptyChapter(1))
  return { chapters }
}

let state: ProgressState = loadState()
let listeners: Array<(state: ProgressState) => void> = []

function serializeState(stateToSerialize: ProgressState): SerializableState {
  const serializable: SerializableState = { schemaVersion: SCHEMA_VERSION, chapters: {} }
  for (const [chapterId, chapter] of stateToSerialize.chapters) {
    serializable.chapters[chapterId] = {
      completedAt: chapter.completedAt,
      lessons: {},
    }
    for (const [lessonId, lesson] of chapter.lessons) {
      serializable.chapters[chapterId].lessons[lessonId] = {
        lessonId: lesson.lessonId,
        status: lesson.status,
        completedAt: lesson.completedAt,
        bestAttempt: lesson.bestAttempt && {
          ...lesson.bestAttempt,
          structureMastery: Object.fromEntries(lesson.bestAttempt.structureMastery),
        },
        attemptCount: lesson.attemptCount,
        structureMastery: Object.fromEntries(lesson.structureMastery),
      }
    }
  }
  return serializable
}

function persistState(stateToSerialize: ProgressState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(preserveMuscularProgress(serializeState(stateToSerialize))))
}

function save() {
  persistState(state)
  for (const listener of listeners) listener(state)
}

type SerializableLesson = {
  lessonId: string
  status: LessonStatus
  completedAt: number | null
  bestAttempt: (Omit<AttemptResult, 'structureMastery'> & { structureMastery: Record<string, string> }) | null
  attemptCount: number
  structureMastery: Record<string, string>
}

type SerializableChapter = {
  completedAt: number | null
  lessons: Record<string, SerializableLesson>
}

type SerializableState = {
  schemaVersion?: number
  chapters: Record<number, SerializableChapter>
}

function subscribe(listener: (state: ProgressState) => void) {
  listeners.push(listener)
  return () => {
    listeners = listeners.filter(l => l !== listener)
  }
}

function getChapterProgress(chapterId: number): ChapterProgress | undefined {
  return state.chapters.get(chapterId)
}

function getLessonProgress(chapterId: number, lessonId: string): LessonProgress | undefined {
  return state.chapters.get(chapterId)?.lessons.get(lessonId)
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0
  if (value < 0) return 0
  if (value > 1) return 1
  return value
}

function normalizeStoredAccuracy(value: number, correct: number, total: number): number {
  // Canonical persisted accuracy is a 0-1 fraction. For new writes we derive from counts when valid.
  if (Number.isInteger(total) && total > 0 && Number.isInteger(correct) && correct >= 0 && correct <= total) {
    return clamp01(correct / total)
  }
  if (Number.isFinite(value) && value >= 0 && value <= 1) return value
  // Do not silently reinterpret out-of-range historical/invalid values (e.g. 0-100 percentages).
  return 0
}

function recordAttempt(chapterId: number, lessonId: string, result: {
  startedAt: number
  completedAt: number
  durationMs: number
  total: number
  correct: number
  incorrect: number
  accuracy: number
  averageTimePerAnswer: number
  structureMastery: Map<AnatomyId, 'correct' | 'incorrect' | 'untested'>
}) {
  if (!Number.isInteger(chapterId) || chapterId < 0) return
  if (typeof lessonId !== 'string' || !lessonId.trim()) return

  const chapter = state.chapters.get(chapterId) ?? emptyChapter(chapterId)
  const lesson = chapter.lessons.get(lessonId) || { ...emptyLesson, lessonId }

  const total = Number.isInteger(result.total) && result.total >= 0 ? result.total : 0
  const correct = Number.isInteger(result.correct) && result.correct >= 0 ? Math.min(result.correct, total) : 0
  const incorrect = Number.isInteger(result.incorrect) && result.incorrect >= 0 ? Math.min(result.incorrect, total) : 0
  const normalizedTotal = total > 0 ? total : correct + incorrect
  const normalizedCorrect = Math.min(correct, normalizedTotal)
  const normalizedIncorrect = Math.min(incorrect, Math.max(0, normalizedTotal - normalizedCorrect))
  const startedAt = Number.isFinite(result.startedAt) && result.startedAt >= 0 ? result.startedAt : Date.now()
  const completedAt = Number.isFinite(result.completedAt) && result.completedAt >= 0 ? result.completedAt : startedAt
  const durationMs = Number.isFinite(result.durationMs) && result.durationMs >= 0 ? result.durationMs : Math.max(0, completedAt - startedAt)
  const accuracy = normalizeStoredAccuracy(result.accuracy, normalizedCorrect, normalizedTotal)
  const averageTimePerAnswer = Number.isFinite(result.averageTimePerAnswer) && result.averageTimePerAnswer >= 0
    ? result.averageTimePerAnswer
    : (normalizedTotal > 0 ? durationMs / normalizedTotal : 0)

  const attempt: AttemptResult = {
    challengeId: lessonId,
    lessonId,
    startedAt,
    completedAt,
    durationMs,
    total: normalizedTotal,
    correct: normalizedCorrect,
    incorrect: normalizedIncorrect,
    accuracy,
    averageTimePerAnswer,
    structureMastery: new Map(result.structureMastery),
  }

  const attemptCount = lesson.attemptCount + 1
  const best = lesson.bestAttempt
  const isBetter = !best || attempt.accuracy > best.accuracy ||
    (attempt.accuracy === best.accuracy && attempt.durationMs < best.durationMs)

  const nextMastery = new Map(lesson.structureMastery)
  for (const [structureId, outcome] of result.structureMastery) {
    const previous = nextMastery.get(structureId)
    if (previous === 'untested' || previous === undefined || outcome === 'correct') {
      nextMastery.set(structureId, outcome)
    }
  }

  let status: LessonStatus = lesson.status
  if (attempt.accuracy === 1 && attempt.total > 0) status = 'mastered'
  else if (attempt.accuracy >= 0.8) status = 'challenged'
  else if (attempt.accuracy >= 0.5) status = 'practiced'
  else if (attemptCount > 0) status = 'learned'

  const nextLesson: LessonProgress = {
    lessonId,
    status,
    completedAt: status === 'mastered' ? completedAt : lesson.completedAt,
    bestAttempt: isBetter ? attempt : best,
    attemptCount,
    structureMastery: nextMastery as unknown as ReadonlyMap<AnatomyId, 'correct' | 'incorrect' | 'untested'>,
  }

  const nextLessons = new Map(chapter.lessons)
  nextLessons.set(lessonId, nextLesson)

  const allMastered = Array.from(nextLessons.values()).every(l => l.status === 'mastered')
  const nextChapter: ChapterProgress = {
    chapterId,
    lessons: nextLessons,
    completedAt: allMastered && !chapter.completedAt ? completedAt : chapter.completedAt,
  }

  const nextChapters = new Map(state.chapters)
  nextChapters.set(chapterId, nextChapter)

  state = { chapters: nextChapters }
  save()
}

function getAllProgress(): ProgressState {
  return state
}

export { subscribe, getChapterProgress, getLessonProgress, recordAttempt, getAllProgress }
export type { ProgressState, LessonProgress, ChapterProgress, AttemptResult, LessonStatus, ChallengePhase }
