import type { AnatomyId } from './data/anatomy'
import { canonicalMuscleId, MUSCLE_ID_ALIASES, type MuscleIdAliasMap } from './data/muscularIdAliases'

export const PROGRESS_STORAGE_KEY = 'an-atomized-progress'
const CONTENT_VERSION = 2
const MILESTONE_FIELD = 'muscularMilestone3'
const INVALID_PROGRESS_BACKUP = PROGRESS_STORAGE_KEY + ':invalid-backup'

export type StageResult = { correct: number; total: number; durationMs: number }
export type MuscularProgress = {
  identification?: StageResult
  /** Current targets not credited by the record; blocks accidental completion. */
  pendingIds?: readonly string[]
}
export type ProgressLesson = {
  id: string
  ids: readonly AnatomyId[]
  legacyRevision?: string
  /** Target set belonging to legacyRevision, used only to read version 1 records. */
  legacyIds?: readonly string[]
  revision: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readRoot(backupMalformed = false): Record<string, unknown> {
  const raw = localStorage.getItem(PROGRESS_STORAGE_KEY)
  if (!raw) return { schemaVersion: 1, chapters: {} }
  try {
    const root: unknown = JSON.parse(raw)
    if (!isRecord(root)) throw new Error('Invalid progress record')
    return root
  } catch (error) {
    if (!backupMalformed) throw error
    // Keep the exact payload before replacing it on an explicit lesson save.
    localStorage.setItem(INVALID_PROGRESS_BACKUP, raw)
    return { schemaVersion: 1, chapters: {} }
  }
}

function milestone(root: Record<string, unknown>): Record<string, unknown> {
  const value = root[MILESTONE_FIELD]
  return isRecord(value) ? value : {}
}

export function preserveMuscularProgress<T extends object>(serialized: T): T {
  try {
    const saved = milestone(readRoot())
    return Object.keys(saved).length ? { ...serialized, [MILESTONE_FIELD]: saved } : serialized
  } catch {
    return serialized
  }
}

/**
 * Earned results require a correct answer for every target. Wrong guesses may
 * inflate total time/attempts but never create mastery on their own. Shared by
 * stored progress and preview-only result display.
 */
export function isEarnedIdentificationResult(value: unknown, expectedCorrect: number): value is StageResult {
  if (!isRecord(value)) return false
  const { total, correct, durationMs } = value
  return expectedCorrect > 0 && correct === expectedCorrect &&
    typeof total === 'number' && Number.isSafeInteger(total) && total >= expectedCorrect &&
    typeof durationMs === 'number' && Number.isFinite(durationMs) && durationMs >= 0
}

function readTargetIds(value: unknown): string[] | undefined {
  if (!Array.isArray(value) || !value.length || value.some(id => typeof id !== 'string' || !id)) return undefined
  return new Set(value).size === value.length ? value : undefined
}

/**
 * Resolve the target identities a saved record can honestly claim. An explicit
 * target list is authoritative; only records without one fall back to revision
 * matching. Malformed explicit lists are rejected rather than guessed at.
 * A historical set is never treated as a fresh current pass: only current IDs
 * that canonical-match a credited historical identity carry credit forward.
 */
function savedTargetIds(
  saved: Record<string, unknown>,
  lesson: ProgressLesson,
  currentIds: readonly string[],
): string[] | undefined {
  if (saved.targetIds !== undefined) return readTargetIds(saved.targetIds)
  const isCurrent = saved.version === CONTENT_VERSION && saved.revision === lesson.revision
  if (isCurrent) return [...currentIds]
  const isLegacy = saved.version === 1 && Boolean(lesson.legacyRevision) && saved.revision === lesson.legacyRevision
  if (!isLegacy) return undefined
  return readTargetIds(lesson.legacyIds)
}

function readLesson(root: Record<string, unknown>, lesson: ProgressLesson): MuscularProgress {
  const saved = milestone(root)[lesson.id]
  if (!isRecord(saved)) return {}
  const currentIds = lesson.ids.map(id => String(id))
  const originalIds = savedTargetIds(saved, lesson, currentIds)
  if (!originalIds || !isEarnedIdentificationResult(saved.identification, originalIds.length)) return {}

  const canonicalIds = new Set(originalIds.map(id => canonicalMuscleId(id, MUSCLE_ID_ALIASES)))
  const currentCanonicalIds = currentIds.map(id => canonicalMuscleId(id, MUSCLE_ID_ALIASES))
  const creditedCount = new Set(currentCanonicalIds.filter(id => canonicalIds.has(id))).size
  if (!creditedCount) return {}
  const identification = creditedCount === originalIds.length ? saved.identification : {
    correct: creditedCount,
    total: creditedCount + saved.identification.total - originalIds.length,
    durationMs: saved.identification.durationMs,
  }
  const pendingIds = currentIds.filter((_, index) => !canonicalIds.has(currentCanonicalIds[index]))
  return pendingIds.length ? { identification, pendingIds } : { identification }
}

export function readMuscularProgress(lesson: ProgressLesson): MuscularProgress {
  try {
    return readLesson(readRoot(), lesson)
  } catch {
    return {}
  }
}

export function recordMuscularIdentification(lesson: ProgressLesson, result: StageResult): MuscularProgress {
  const root = readRoot(true)
  const previous = readLesson(root, lesson)
  if (!isEarnedIdentificationResult(result, lesson.ids.length)) return previous
  const best = previous.identification
  const fullPrevious = Boolean(previous.identification) && !previous.pendingIds?.length
  // A partial record from an older revision is not a best attempt at the new
  // target set. It must not block the learner from recording a full result.
  if (fullPrevious && best && best.total <= result.total) return previous
  // Store the credited target set so later revisions can reconcile it instead
  // of discarding earned progress or guessing from a bare count.
  const next = { identification: result, targetIds: [...lesson.ids] }
  const savedLessons = milestone(root)
  const saved = savedLessons[lesson.id]
  let history: unknown[] = []
  if (isRecord(saved)) {
    const { history: previousHistory, ...previousRecord } = saved
    history = Array.isArray(previousHistory) ? previousHistory : []
    if (saved.version !== CONTENT_VERSION || saved.revision !== lesson.revision) {
      history = [...history, previousRecord]
    }
  }
  root[MILESTONE_FIELD] = {
    ...savedLessons,
    [lesson.id]: { version: CONTENT_VERSION, revision: lesson.revision, ...next, history },
  }
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(root))
  return { identification: result }
}

export function isMuscularLessonMastered(progress: MuscularProgress): boolean {
  // Newly introduced targets are pending, so an old record cannot grant a full
  // pass accidentally. Prior credited results remain in the record/history.
  return Boolean(progress.identification) && !progress.pendingIds?.length
}

export function isMuscularLessonAvailable(lessons: readonly ProgressLesson[], index: number): boolean {
  return index >= 0 && index < lessons.length &&
    lessons[index].ids.length > 0 &&
    lessons.slice(0, index).every(lesson => !lesson.ids.length || isMuscularLessonMastered(readMuscularProgress(lesson)))
}

export type MuscularLessonStatus = 'playable' | 'locked' | 'coming-soon' | 'mastered'

export type MuscularLessonAvailability = {
  status: MuscularLessonStatus
  /** Whether the region has any runtime-backed targets at all. */
  hasContent: boolean
  /** Whether the region can be opened right now. */
  available: boolean
}

/**
 * Single source of truth for how a regional lesson is presented.
 *
 * Newly accepted regions become playable purely by supplying runtime-backed ids
 * (and, for the singular Head and Neck lesson, its registered targets) — no UI
 * change is required. A region with no runtime geometry is `coming-soon` and is
 * never presented as playable; a region whose prerequisites are unmet is
 * `locked`; a completed region is `mastered`.
 */
export function getMuscularLessonAvailability(
  lessons: readonly ProgressLesson[],
  index: number,
  preview = false,
): MuscularLessonAvailability {
  const lesson = lessons[index]
  const hasContent = Boolean(lesson && lesson.ids.length > 0)
  const available = hasContent && (preview || isMuscularLessonAvailable(lessons, index))
  const mastered = hasContent && available && isMuscularLessonMastered(readMuscularProgress(lessons[index]))
  let status: MuscularLessonStatus
  if (!hasContent) status = 'coming-soon'
  else if (!available) status = 'locked'
  else if (mastered) status = 'mastered'
  else status = 'playable'
  return { status, hasContent, available }
}

export function isMuscularPreview(): boolean {
  return import.meta.env.DEV && new URLSearchParams(window.location.search).get('preview') === 'all'
}
