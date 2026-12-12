import type { AnatomyId } from './data/anatomy'
import { canonicalMuscleId, MUSCLE_ID_ALIASES, type MuscleIdAliasMap } from './data/muscularIdAliases'

/** Checkpoints written after this change carry an explicit schema and a wall-clock start. */
export const CHECKPOINT_SCHEMA_VERSION = 2

/** Stable keys no longer change when a reviewed curriculum revision changes. */
export const STABLE_CHECKPOINT_NAMESPACE = 'an-atomized-muscle-resume-v2'
const LEGACY_CHECKPOINT_NAMESPACE = 'an-atomized-muscle-resume-v1'
const CLEARED_CHECKPOINT = '{"cleared":true}'

export type LessonCheckpointScope = {
  lessonId: string
  preview: boolean
  /** Present while a pre-migration checkpoint is still being read. */
  revision?: string
  /** Target list belonging to revision; used only to identify legacy keys. */
  ids?: readonly AnatomyId[]
}

export type LessonAnswer = {
  structureId: AnatomyId
  originalAnswer: string
  normalizedAnswer: string
  expectedName: string
  correct: boolean
  durationMs: number
}

export type LessonCheckpoint = {
  /** Absent on pre-migration checkpoints. Never invented for malformed data. */
  schemaVersion?: number
  /** Absolute epoch ms; makes elapsed time survive idle tabs and browser closure. */
  startedAt?: number
  targetId?: AnatomyId
  targetIds?: readonly AnatomyId[]
  guided: boolean
  index: number
  answer: string
  awaitingContinue: boolean
  results: LessonAnswer[]
  wrongAttempts: number
  elapsedMs: number
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isLessonAnswer(value: unknown): value is LessonAnswer {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const answer = value as Record<string, unknown>
  return typeof answer.structureId === 'string' &&
    typeof answer.originalAnswer === 'string' &&
    typeof answer.normalizedAnswer === 'string' &&
    typeof answer.expectedName === 'string' &&
    typeof answer.correct === 'boolean' &&
    typeof answer.durationMs === 'number' && Number.isFinite(answer.durationMs) && answer.durationMs >= 0
}

/**
 * Rebase a saved checkpoint onto the current target list.
 *
 * Results are keyed by canonical anatomical ID (never by position), so a
 * reordering or an identifier correction cannot point the learner at the wrong
 * structure. Aliased results are merged rather than duplicated. A checkpoint
 * that references retired identities, or that would leave an unanswered gap
 * before the current target, is rejected instead of being guessed at.
 */
function reconcileCheckpoint(
  saved: LessonCheckpoint,
  ids: readonly AnatomyId[],
  aliases: MuscleIdAliasMap,
): LessonCheckpoint | undefined {
  const currentIds = ids.map(id => String(id))
  if (currentIds.length === 0) return undefined
  if (typeof saved.guided !== 'boolean' || typeof saved.awaitingContinue !== 'boolean' ||
      typeof saved.answer !== 'string' || !isCount(saved.index) ||
      !isCount(saved.wrongAttempts) || typeof saved.elapsedMs !== 'number' ||
      !Number.isFinite(saved.elapsedMs) || saved.elapsedMs < 0 ||
      !Array.isArray(saved.results)) return undefined
  if (saved.schemaVersion !== undefined &&
      (!Number.isSafeInteger(saved.schemaVersion) || saved.schemaVersion < 1 ||
        saved.schemaVersion > CHECKPOINT_SCHEMA_VERSION)) return undefined

  const resultsById = new Map<string, LessonAnswer>()
  for (const raw of saved.results) {
    if (!isLessonAnswer(raw)) return undefined
    const canonical = canonicalMuscleId(raw.structureId, aliases)
    if (!currentIds.includes(canonical)) return undefined
    if (!resultsById.has(canonical)) {
      resultsById.set(canonical, { ...raw, structureId: canonical as AnatomyId })
    }
  }

  // A completed target is identified by its answer; the next pending target is
  // the first current ID without an answer. This is independent of saved order.
  const awaiting = saved.awaitingContinue
  const lastResult = saved.results.length > 0 ? saved.results[saved.results.length - 1] : undefined
  const targetId = awaiting && isLessonAnswer(lastResult)
    ? canonicalMuscleId(lastResult.structureId, aliases)
    : currentIds.find(id => !resultsById.has(id))
  if (!targetId || !currentIds.includes(targetId)) return undefined
  const index = currentIds.indexOf(targetId)

  const savedTargetIds = Array.isArray(saved.targetIds) && saved.targetIds.every(id => typeof id === 'string')
    ? saved.targetIds
    : undefined
  const savedTarget = typeof saved.targetId === 'string'
    ? saved.targetId
    : savedTargetIds?.[saved.index] ?? currentIds[saved.index]
  const oldTarget = savedTarget ? canonicalMuscleId(savedTarget, aliases) : undefined
  const targetChanged = !oldTarget || oldTarget !== targetId

  const orderedResults: LessonAnswer[] = []
  for (let position = 0; position < index; position += 1) {
    const answer = resultsById.get(currentIds[position])
    if (!answer) return undefined
    orderedResults.push(answer)
  }
  if (awaiting) {
    const answer = resultsById.get(targetId)
    if (!answer) return undefined
    orderedResults.push(answer)
  }
  // Answers beyond the restored prompt would duplicate completed targets.
  if (resultsById.size !== orderedResults.length) return undefined

  const hasStart = typeof saved.startedAt === 'number' && Number.isFinite(saved.startedAt) && saved.startedAt > 0
  return {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: hasStart ? saved.startedAt : Date.now() - saved.elapsedMs,
    guided: saved.guided,
    index,
    // A partial answer and its wrong-attempt streak belong to one target only.
    answer: targetChanged ? '' : saved.answer,
    awaitingContinue: awaiting,
    results: orderedResults,
    wrongAttempts: targetChanged ? 0 : saved.wrongAttempts,
    elapsedMs: saved.elapsedMs,
  }
}

export function readLessonCheckpoint(
  key: string,
  ids: readonly AnatomyId[],
  aliases: MuscleIdAliasMap = MUSCLE_ID_ALIASES,
): LessonCheckpoint | undefined {
  try {
    const raw = readCheckpointValue(key, localStore())
    if (!raw) return undefined
    const saved: unknown = JSON.parse(raw)
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return undefined
    return restoreSavedCheckpoint(saved as LessonCheckpoint, ids, aliases)
  } catch {
    return undefined
  }
}

type CheckpointSerializationCache = {
  results: LessonAnswer[]
  guided: boolean
  index: number
  awaitingContinue: boolean
  wrongAttempts: number
  targetId: AnatomyId | undefined
  targetIds: readonly AnatomyId[] | undefined
  beforeAnswer: string
  afterAnswer: string
  afterElapsed: string
}

/**
 * Keystrokes change only the answer and elapsed time. The results array is
 * replaced at target boundaries, so its identity is a safe cache key for the
 * expensive part of serialization. The written JSON stays complete: every
 * keystroke is still persisted synchronously and restores exactly.
 */
const checkpointSerializationCache = new Map<string, CheckpointSerializationCache>()

function serializeCheckpoint(key: string, checkpoint: LessonCheckpoint, startedAt: number): string {
  const cached = checkpointSerializationCache.get(key)
  const reusable = Boolean(
    cached &&
    cached.results === checkpoint.results &&
    cached.guided === checkpoint.guided &&
    cached.index === checkpoint.index &&
    cached.awaitingContinue === checkpoint.awaitingContinue &&
    cached.wrongAttempts === checkpoint.wrongAttempts &&
    cached.targetId === checkpoint.targetId &&
    cached.targetIds === checkpoint.targetIds &&
    typeof checkpoint.elapsedMs === 'number' && Number.isFinite(checkpoint.elapsedMs) &&
    typeof checkpoint.answer === 'string',
  )
  if (cached && reusable) {
    return cached.beforeAnswer + JSON.stringify(checkpoint.answer) + cached.afterAnswer +
      JSON.stringify(checkpoint.elapsedMs) + cached.afterElapsed + JSON.stringify(startedAt) + '}'
  }

  const targetIdField = checkpoint.targetId === undefined
    ? ''
    : ',"targetId":' + JSON.stringify(checkpoint.targetId)
  const targetIdsField = checkpoint.targetIds === undefined
    ? ''
    : ',"targetIds":' + JSON.stringify(checkpoint.targetIds)
  const beforeAnswer = '{"guided":' + JSON.stringify(checkpoint.guided) +
    ',"index":' + JSON.stringify(checkpoint.index) + ',"answer":'
  const afterAnswer = ',"awaitingContinue":' + JSON.stringify(checkpoint.awaitingContinue) +
    ',"results":' + JSON.stringify(checkpoint.results) +
    ',"wrongAttempts":' + JSON.stringify(checkpoint.wrongAttempts) +
    targetIdField + targetIdsField + ',"elapsedMs":'
  const afterElapsed = ',"schemaVersion":' + CHECKPOINT_SCHEMA_VERSION + ',"startedAt":'

  checkpointSerializationCache.set(key, {
    results: checkpoint.results,
    guided: checkpoint.guided,
    index: checkpoint.index,
    awaitingContinue: checkpoint.awaitingContinue,
    wrongAttempts: checkpoint.wrongAttempts,
    targetId: checkpoint.targetId,
    targetIds: checkpoint.targetIds,
    beforeAnswer,
    afterAnswer,
    afterElapsed,
  })
  return beforeAnswer + JSON.stringify(checkpoint.answer) + afterAnswer +
    JSON.stringify(checkpoint.elapsedMs) + afterElapsed + JSON.stringify(startedAt) + '}'
}

export function writeLessonCheckpoint(key: string, checkpoint?: LessonCheckpoint): boolean {
  try {
    if (checkpoint) {
      const startedAt = typeof checkpoint.startedAt === 'number' && Number.isFinite(checkpoint.startedAt) && checkpoint.startedAt > 0
        ? checkpoint.startedAt
        : Date.now() - checkpoint.elapsedMs
      localStorage.setItem(key, serializeCheckpoint(key, checkpoint, startedAt))
    } else {
      localStorage.removeItem(key)
      checkpointSerializationCache.delete(key)
    }
  } catch {
    // Practice remains available in a browser that disables browser storage.
    return false
  }
  try {
    sessionStorage.removeItem(key)
  } catch {
    // Session cleanup is best effort; the stable local write already succeeded.
  }
  return true
}

/** Stable key scope: lesson and preview mode only, never curriculum contents. */
export function stableLessonCheckpointKey(scope: Pick<LessonCheckpointScope, 'lessonId' | 'preview'>): string {
  return JSON.stringify([STABLE_CHECKPOINT_NAMESPACE, scope.preview, scope.lessonId])
}

export function legacyLessonCheckpointKey(scope: LessonCheckpointScope): string | undefined {
  if (!scope.revision || !scope.ids) return undefined
  return JSON.stringify([
    LEGACY_CHECKPOINT_NAMESPACE, scope.preview, scope.lessonId, scope.revision, scope.ids,
  ])
}

type ParsedLegacyKey = {
  preview: boolean
  lessonId: string
  ids: readonly string[]
}

function parseLegacyKey(key: string): ParsedLegacyKey | undefined {
  try {
    const parts: unknown = JSON.parse(key)
    if (!Array.isArray(parts) || parts.length !== 5 ||
        parts[0] !== LEGACY_CHECKPOINT_NAMESPACE ||
        typeof parts[1] !== 'boolean' || typeof parts[2] !== 'string' ||
        !Array.isArray(parts[4]) || !parts[4].every(id => typeof id === 'string')) return undefined
    return { preview: parts[1], lessonId: parts[2], ids: parts[4] as string[] }
  } catch {
    return undefined
  }
}

function localStore(): Storage | undefined {
  try { return typeof localStorage === 'undefined' ? undefined : localStorage } catch { return undefined }
}

function sessionStore(): Storage | undefined {
  try { return typeof sessionStorage === 'undefined' ? undefined : sessionStorage } catch { return undefined }
}

function readCheckpointValue(key: string, local: Storage | undefined): string | null | undefined {
  let raw: string | null | undefined
  try {
    raw = local?.getItem(key)
  } catch {
    // A blocked local read must not hide a readable session checkpoint.
  }
  return raw ?? sessionStore()?.getItem(key)
}

type LegacyCandidate = {
  key: string
  ids: readonly string[]
  activity: number
  storageRank: number
}

type MigrationDecision = {
  checkpoint?: LessonCheckpoint
  complete: boolean
}

/**
 * Reconcile a legacy target set onto current IDs without granting unearned
 * mastery. Retired results are dropped, aliases are merged, and a partial
 * answer is retained only when the restored target is unchanged.
 */
function reconcileMigratedCheckpoint(
  saved: LessonCheckpoint,
  legacyIds: readonly string[],
  ids: readonly AnatomyId[],
  aliases: MuscleIdAliasMap,
): MigrationDecision | undefined {
  const currentIds = ids.map(id => String(id))
  if (currentIds.length === 0) return undefined
  if (typeof saved.guided !== 'boolean' || typeof saved.awaitingContinue !== 'boolean' ||
      typeof saved.answer !== 'string' || !isCount(saved.index) ||
      !isCount(saved.wrongAttempts) || typeof saved.elapsedMs !== 'number' ||
      !Number.isFinite(saved.elapsedMs) || saved.elapsedMs < 0 ||
      !Array.isArray(saved.results)) return undefined
  if (saved.schemaVersion !== undefined &&
      (!Number.isSafeInteger(saved.schemaVersion) || saved.schemaVersion < 1 ||
        saved.schemaVersion > CHECKPOINT_SCHEMA_VERSION)) return undefined

  const legacyCanonical = legacyIds.map(id => canonicalMuscleId(id, aliases))
  const legacyCanonicalSet = new Set(legacyCanonical)
  const currentById = new Map<string, LessonAnswer>()
  const canonicalById = new Map<string, LessonAnswer>()
  let lastCanonical: string | undefined
  for (const raw of saved.results) {
    if (!isLessonAnswer(raw)) return undefined
    const canonical = canonicalMuscleId(raw.structureId, aliases)
    if (!legacyCanonicalSet.has(canonical)) return undefined
    const result = { ...raw, structureId: canonical as AnatomyId }
    if (!canonicalById.has(canonical)) canonicalById.set(canonical, result)
    if (currentIds.includes(canonical) && !currentById.has(canonical)) currentById.set(canonical, result)
    lastCanonical = canonical
  }

  if (saved.targetId !== undefined && typeof saved.targetId !== 'string') return undefined
  const oldTarget = saved.targetId ? canonicalMuscleId(saved.targetId, aliases) : saved.awaitingContinue
    ? lastCanonical
    : legacyCanonical.find(id => !canonicalById.has(id))
  if (oldTarget && !legacyCanonicalSet.has(oldTarget)) return undefined
  const awaiting = saved.awaitingContinue && Boolean(oldTarget && currentById.has(oldTarget))
  // Keep a correct-answer review open. Otherwise take the first unanswered ID
  // in the current lesson, including any newly inserted targets.
  const nextPending = currentIds.find(id => !currentById.has(id))
  const targetId = awaiting ? oldTarget : nextPending
  if (!targetId || !currentIds.includes(targetId)) {
    // Every current target is already credited; a stale checkpoint must not
    // replay completed work.
    return currentIds.every(id => currentById.has(id)) ? { complete: true } : undefined
  }
  const index = currentIds.indexOf(targetId)
  const targetChanged = !oldTarget || oldTarget !== targetId

  const hasStart = typeof saved.startedAt === 'number' && Number.isFinite(saved.startedAt) && saved.startedAt > 0
  return {
    checkpoint: {
      schemaVersion: CHECKPOINT_SCHEMA_VERSION,
      startedAt: hasStart ? saved.startedAt : Date.now() - saved.elapsedMs,
      guided: saved.guided,
      index,
      targetId: targetId as AnatomyId,
      targetIds: ids,
      // A partial answer and its wrong-attempt streak belong to one target only.
      answer: targetChanged ? '' : saved.answer,
      awaitingContinue: awaiting,
      results: Array.from(currentById.values()),
      wrongAttempts: targetChanged ? 0 : saved.wrongAttempts,
      elapsedMs: saved.elapsedMs,
    },
    complete: false,
  }
}

function restoreSavedCheckpoint(saved: LessonCheckpoint, ids: readonly AnatomyId[], aliases: MuscleIdAliasMap, scoped = false) {
  if (scoped && saved.targetIds === undefined) {
    const restored = reconcileMigratedCheckpoint({ ...saved, answer: '' }, ids, ids, aliases)?.checkpoint
    if (restored && restored.index === saved.index && restored.results.length === saved.index + Number(saved.awaitingContinue)) {
      return { ...restored, answer: saved.answer }
    }
    return restored
  }
  if (saved.targetIds === undefined) return reconcileCheckpoint(saved, ids, aliases)
  if (!Array.isArray(saved.targetIds) || !saved.targetIds.every(id => typeof id === 'string')) return undefined
  return reconcileMigratedCheckpoint(saved, saved.targetIds, ids, aliases)?.checkpoint
}

function clearScopedCheckpoint(key: string): boolean {
  const local = localStore()
  if (!local) return false
  try {
    local.setItem(key, CLEARED_CHECKPOINT)
  } catch {
    // Browser storage can be unavailable.
    return false
  }
  try {
    sessionStore()?.removeItem(key)
  } catch {
    // Session cleanup is best effort; the local tombstone already succeeded.
  }
  return true
}

function legacyCandidates(scope: LessonCheckpointScope): LegacyCandidate[] {
  const candidates: LegacyCandidate[] = []
  const stores: Array<{ storage: Storage; rank: number }> = []
  const local = localStore()
  const session = sessionStore()
  if (local) stores.push({ storage: local, rank: 1 })
  if (session) stores.push({ storage: session, rank: 0 })
  for (const { storage, rank } of stores) {
    try {
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index)
        if (!key || !key.startsWith('["an-atomized')) continue
        const parsed = parseLegacyKey(key)
        if (!parsed || parsed.lessonId !== scope.lessonId || parsed.preview !== scope.preview) continue
        candidates.push({ key, ids: parsed.ids, activity: 0, storageRank: rank })
      }
    } catch {
      // A store that rejects enumeration must not hide candidates in the other store.
    }
  }
  return candidates
}

/** Collect the newest valid legacy checkpoint for this lesson and preview mode. */
function findLegacyCheckpoint(
  scope: LessonCheckpointScope,
  ids: readonly AnatomyId[],
  aliases: MuscleIdAliasMap,
): { candidate: LegacyCandidate; decision: MigrationDecision } | undefined {
  let best: { candidate: LegacyCandidate; decision: MigrationDecision } | undefined
  for (const candidate of legacyCandidates(scope)) {
    let saved: unknown
    try {
      const raw = (candidate.storageRank === 1 ? localStore() : sessionStore())?.getItem(candidate.key)
      if (!raw) continue
      saved = JSON.parse(raw)
    } catch {
      continue
    }
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) continue
    const decision = reconcileMigratedCheckpoint(saved as LessonCheckpoint, candidate.ids, ids, aliases)
    if (!decision) continue
    const checkpoint = decision.checkpoint
    const activity = checkpoint
      ? (checkpoint.startedAt ?? 0) + checkpoint.elapsedMs
      : (saved as LessonCheckpoint).elapsedMs || 0
    candidate.activity = Number.isFinite(activity) ? activity : 0
    if (!best || candidate.activity > best.candidate.activity ||
        (candidate.activity === best.candidate.activity && candidate.storageRank > best.candidate.storageRank)) {
      best = { candidate, decision }
    }
  }
  return best
}

function removeLegacyKeys(scope: LessonCheckpointScope): void {
  for (const { storage } of [
    { storage: localStore() },
    { storage: sessionStore() },
  ]) {
    if (!storage) continue
    for (const candidate of legacyCandidates(scope)) {
      if (candidate.storageRank === 1 && storage !== localStore()) continue
      if (candidate.storageRank === 0 && storage !== sessionStore()) continue
      try {
        storage.removeItem(candidate.key)
      } catch {
        // The stable checkpoint already takes precedence over this legacy key.
      }
    }
  }
}

/**
 * Read the stable scoped checkpoint, migrating a compatible legacy key once.
 * An existing but invalid stable key is never silently replaced by legacy data.
 */
export function readScopedLessonCheckpoint(
  scope: LessonCheckpointScope,
  ids: readonly AnatomyId[],
  aliases: MuscleIdAliasMap = MUSCLE_ID_ALIASES,
): LessonCheckpoint | undefined {
  const key = stableLessonCheckpointKey(scope)
  const local = localStore()
  try {
    const raw = readCheckpointValue(key, local)
    if (raw !== undefined && raw !== null) {
      if (raw === CLEARED_CHECKPOINT) return undefined
      const saved: unknown = JSON.parse(raw)
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return undefined
      return restoreSavedCheckpoint(saved as LessonCheckpoint, ids, aliases, true)
    }
  } catch {
    return undefined
  }

  const found = findLegacyCheckpoint(scope, ids, aliases)
  if (!found) return undefined
  if (found.decision.complete || !found.decision.checkpoint) {
    clearScopedCheckpoint(key)
    try {
      // Only retire legacy keys once the tombstone is confirmed in local storage.
      if (local?.getItem(key) === CLEARED_CHECKPOINT) removeLegacyKeys(scope)
    } catch {
      // A verification or cleanup failure must not throw or replay completion.
    }
    return undefined
  }
  const recovered = found.decision.checkpoint
  writeLessonCheckpoint(key, recovered)
  try {
    // Keep both copies while persistence is unverified; the in-memory result is authoritative.
    const stored = local?.getItem(key)
    if (stored !== null && stored !== undefined) removeLegacyKeys(scope)
  } catch {
    // A verification or cleanup failure must not discard the recovered checkpoint.
  }
  return recovered
}

/** Write (or clear) the stable key and retire every legacy key for the scope. */
export function writeScopedLessonCheckpoint(
  scope: LessonCheckpointScope,
  checkpoint?: LessonCheckpoint,
): void {
  const key = stableLessonCheckpointKey(scope)
  if (checkpoint) {
    if (writeLessonCheckpoint(key, { ...checkpoint, targetIds: checkpoint.targetIds ?? scope.ids })) {
      removeLegacyKeys(scope)
    }
  } else if (clearScopedCheckpoint(key)) {
    removeLegacyKeys(scope)
  }
}
