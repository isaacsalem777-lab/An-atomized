import { anatomyCatalog, type AnatomyId, type AnatomyStructure, createAnatomyId, structures } from './data/anatomy'
import { normalizeChallengeAnswer } from './data/skullChallenge'

/**
 * Normalized answer form for comparison.
 * Strips diacritics, lowercases, removes non-alphanumeric chars, trims whitespace.
 */
export function normalizeAnatomyAnswer(answer: string): string {
  return normalizeChallengeAnswer(answer)
}

/**
 * Strips laterality prefix from an anatomy structure name for comparison.
 * E.g., "Right parietal bone" → "parietal bone", "Left zygomatic bone" → "zygomatic bone"
 * E.g., "Frontal bone" → "Frontal bone" (unpaired, no laterality to strip)
 */
function stripLaterality(name: string): string {
  const lateralityMap: Record<string, string> = {
    'right': '',
    'left': '',
    'midline': '',
    'unpaired': '',
  }
  for (const [laterality, replacement] of Object.entries(lateralityMap)) {
    if (name.toLowerCase().startsWith(laterality + ' ')) {
      const rest = name.substring(laterality.length + 1).trim()
      return rest
    }
  }
  return name
}

/**
 * Strips the " bone" suffix from a name if present.
 * E.g., "parietal bone" → "parietal", "Frontal bone" → "Frontal"
 */
function stripBoneSuffix(name: string): string {
  if (name.toLowerCase().endsWith(' bone')) {
    return name.slice(0, -5).trim()
  }
  return name
}

/**
 * Validates a user's answer against an anatomy structure's name.
 * Returns the normalized answer, the expected name, and whether it matches.
 *
 * Accuracy matters more than speed: all comparisons use normalized forms.
 * Laterality prefixes (Right/Left) are stripped for comparison so users can type
 * just the bone type name without specifying the side.
 * The " bone" suffix is also handled so "parietal" matches "Frontal bone" structures.
 */
export function validateAnatomyAnswer(
  answer: string,
  structure: AnatomyStructure
): {
  normalizedAnswer: string
  expectedName: string
  isCorrect: boolean
} {
  const normalized = normalizeAnatomyAnswer(answer)
  // Process the structure name: strip laterality prefix and " bone" suffix for base comparison
  const structureBase = stripBoneSuffix(stripLaterality(structure.name))
  const expectedBase = normalizeAnatomyAnswer(structureBase)
  const normalizedAnswer = normalized

  // Bone-suffix tolerance is for skeletal/bone naming, not muscles.
  const allowBoneSuffix = structure.system !== 'Muscular system'
  const fullExpectedBase = normalizeAnatomyAnswer(structure.name)

  const matches = (expected: string) =>
    normalizedAnswer === expected ||
    (allowBoneSuffix && normalizedAnswer === `${expected} bone`) ||
    (allowBoneSuffix && `${normalizedAnswer} bone` === expected)

  const isCorrect = matches(expectedBase) || matches(fullExpectedBase)

  return {
    normalizedAnswer: normalized,
    expectedName: structure.name,
    isCorrect,
  }
}

/**
 * Validates a muscular identification answer.
 *
 * Learn requires the displayed name. Test also accepts registered aliases and
 * an optional matching side before or after the name. Bone-suffix tolerance is
 * intentionally not applied to muscular names.
 */
export function validateMuscularAnswer(
  answer: string,
  structure: AnatomyStructure,
  guided: boolean,
): ReturnType<typeof validateAnatomyAnswer> {
  const normalizedAnswer = normalizeAnatomyAnswer(answer)
  const expectedName = structure.name
  const side = structure.laterality
  const sided = side === 'left' || side === 'right'
  const names = guided ? [expectedName] : [expectedName, ...(structure.aliases ?? [])]
  const isCorrect = names.some(name => {
    const base = normalizeAnatomyAnswer(name)
    return normalizedAnswer === base ||
      (!guided && sided && (normalizedAnswer === `${side} ${base}` || normalizedAnswer === `${base} ${side}`))
  })
  return { normalizedAnswer, expectedName, isCorrect }
}

/**
 * Represents the result of a single answer attempt in a challenge.
 */
export type ChallengeAnswerResult = {
  /** The anatomy structure ID being asked about */
  structureId: AnatomyId
  /** The anatomy structure name */
  structureName: string
  /** The user's original answer */
  originalAnswer: string
  /** The normalized form of the answer */
  normalizedAnswer: string
  /** The expected/anatomy name */
  expectedName: string
  /** Whether the answer was correct */
  isCorrect: boolean
  /** Response time in milliseconds */
  responseTimeMs: number
}

/**
 * Represents the complete result of a challenge session.
 * Canonical contract: accuracy is a 0-1 fraction; durations are milliseconds.
 */
export type ChallengeSessionResult = {
  /** Total number of submitted answers */
  total: number
  /** Number of correct answers */
  correct: number
  /** Number of incorrect answers */
  incorrect: number
  /** Accuracy as a fraction from 0 to 1 */
  accuracy: number
  /** Average response time in milliseconds per submitted answer (0 if no answers) */
  averageResponseTimeMs: number
  /** Per-structure results */
  structureResults: ReadonlyMap<AnatomyId, ChallengeAnswerResult>
  /** Mastery status per structure: 'correct', 'incorrect', or 'untested' */
  structureMastery: ReadonlyMap<AnatomyId, 'correct' | 'incorrect' | 'untested'>
}

/**
 * Creates a new challenge session for the given structure IDs.
 *
 * @param structureIds The anatomy structure IDs to include in the challenge
 * @returns A challenge session with the questions and accepted answers
 */
export function createChallengeSession(structureIds: readonly AnatomyId[]): {
  questions: readonly AnatomyStructure[]
  acceptedAnswersMap: ReadonlyMap<AnatomyId, ReadonlySet<string>>
} {
  const questions = structureIds.map(id => {
    const structure = anatomyCatalog.structuresById.get(id)
    if (!structure) throw new Error(`Unknown anatomy structure ID: ${id}`)
    return structure
  })

  const acceptedAnswersMap = new Map<AnatomyId, ReadonlySet<string>>()
  questions.forEach(structure => {
    const normalized = normalizeAnatomyAnswer(structure.name)
    // Structure names like "Frontal bone" normalize to "frontal bone"
    // Accept both the normalized name and the normalized name without " bone" suffix
    // (some users may type just the base name)
    const baseNormalized = normalized.replace(/ bone$/, '').trim()
    acceptedAnswersMap.set(structure.id, new Set([normalized, baseNormalized]) as unknown as ReadonlySet<string>)
  })

  return { questions, acceptedAnswersMap }
}

/**
 * Processes a single answer in a challenge session.
 *
 * @param answer The user's answer string
 * @param structureId The anatomy structure ID being answered about
 * @param startedAtMs Optional timestamp (ms since epoch) when the attempt started; used to compute response duration
 * @returns A ChallengeAnswerResult with the validation outcome
 */
export function processChallengeAnswer(
  answer: string,
  structureId: AnatomyId,
  startedAtMs?: number
): ChallengeAnswerResult {
  const structure = anatomyCatalog.structuresById.get(structureId)
  if (!structure) {
    throw new Error(`Unknown anatomy structure ID: ${structureId}`)
  }

  const validation = validateAnatomyAnswer(answer, structure)
  const responseTimeMs = typeof startedAtMs === 'number' && Number.isFinite(startedAtMs)
    ? Math.max(0, Date.now() - startedAtMs)
    : 0

  return {
    structureId,
    structureName: structure.name,
    originalAnswer: answer,
    normalizedAnswer: validation.normalizedAnswer,
    expectedName: structure.name,
    isCorrect: validation.isCorrect,
    responseTimeMs,
  }
}

/**
 * Completes a challenge session and computes the final results.
 *
 * @param answers Array of ChallengeAnswerResult from each question
 * @returns A ChallengeSessionResult with summary statistics and mastery data
 */
export function completeChallengeSession(
  answers: readonly ChallengeAnswerResult[]
): ChallengeSessionResult {
  const total = answers.length
  const correct = answers.filter(a => a.isCorrect).length
  const incorrect = total - correct
  const accuracy = total > 0 ? correct / total : 0

  const averageResponseTimeMs =
    total > 0
      ? answers.reduce((sum, a) => sum + (Number.isFinite(a.responseTimeMs) && a.responseTimeMs >= 0 ? a.responseTimeMs : 0), 0) / total
      : 0

  const structureResults = new Map<AnatomyId, ChallengeAnswerResult>()
  // Use a temp map for mastery tracking, then convert to ReadonlyMap
  const masteryMap = new Map<AnatomyId, 'correct' | 'incorrect' | 'untested'>()

  answers.forEach(result => {
    structureResults.set(result.structureId, result)
    const previous = masteryMap.get(result.structureId)
    // Accuracy matters more than speed: only mark 'correct' if isCorrect is true
    // 'incorrect' overrides 'untested', but 'correct' only wins if the new result is also correct
    if (result.isCorrect) {
      masteryMap.set(result.structureId, 'correct')
    } else if (previous !== 'correct') {
      masteryMap.set(result.structureId, 'incorrect')
    }
  })

  const structureMastery = masteryMap as unknown as ReadonlyMap<AnatomyId, 'correct' | 'incorrect' | 'untested'>

  return {
    total,
    correct,
    incorrect,
    accuracy,
    averageResponseTimeMs,
    structureResults: structureResults as unknown as ReadonlyMap<AnatomyId, ChallengeAnswerResult>,
    structureMastery,
  }
}

/**
 * Determines the lesson status from canonical 0-1 accuracy only.
 * Out-of-range values are ambiguous and are not silently reinterpreted.
 */
export function computeLessonStatusFromAccuracy(accuracy: number, attemptCount: number): string {
  if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 1) return 'not-started'
  const normalized = accuracy
  if (normalized === 1) return 'mastered'
  if (normalized >= 0.8) return 'challenged'
  if (normalized >= 0.5) return 'practiced'
  if (attemptCount > 0) return 'learned'
  return 'not-started'
}

/**
 * Updates structure mastery based on a challenge result.
 *
 * @param currentMastery Current mastery map (structureId -> 'correct' | 'incorrect' | 'untested')
 * @param result The challenge answer result
 * @returns Updated mastery map
 */
export function updateStructureMastery(
  currentMastery: ReadonlyMap<AnatomyId, 'correct' | 'incorrect' | 'untested'>,
  result: ChallengeAnswerResult
): Map<AnatomyId, 'correct' | 'incorrect' | 'untested'> {
  const nextMastery = new Map(currentMastery)
  // Accuracy matters more than speed: only 'correct' answers mark a structure as correct
  // Any incorrect answer marks it as incorrect (unless already correct)
  if (result.isCorrect) {
    nextMastery.set(result.structureId, 'correct')
  } else if (nextMastery.get(result.structureId) !== 'correct') {
    nextMastery.set(result.structureId, 'incorrect')
  }
  return nextMastery
}
