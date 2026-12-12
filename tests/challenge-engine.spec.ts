import { expect, test } from '@playwright/test'
import { anatomyCatalog, type AnatomyId, structures } from '../src/data/anatomy'
import {
  createChallengeSession,
  processChallengeAnswer,
  completeChallengeSession,
  normalizeAnatomyAnswer,
  validateAnatomyAnswer,
  validateMuscularAnswer,
  updateStructureMastery,
  computeLessonStatusFromAccuracy,
  type ChallengeAnswerResult,
} from '../src/challengeEngine'

test('normalizeAnatomyAnswer strips diacritics and normalizes', () => {
  expect(normalizeAnatomyAnswer('Frontal bone')).toBe('frontal bone')
  expect(normalizeAnatomyAnswer('frontal bone')).toBe('frontal bone')
  expect(normalizeAnatomyAnswer('FRONTAL BONE')).toBe('frontal bone')
  expect(normalizeAnatomyAnswer('frontal\nbone')).toBe('frontal bone')
})

test('validateAnatomyAnswer correct answer', () => {
  const frontal = anatomyCatalog.structuresById.get('anatomy:bone:frontal')!
  const result = validateAnatomyAnswer('Frontal bone', frontal)
  expect(result.isCorrect).toBe(true)
  expect(result.expectedName).toBe('Frontal bone')
})

test('validateAnatomyAnswer accepted variants', () => {
  const frontal = anatomyCatalog.structuresById.get('anatomy:bone:frontal')!
  expect(validateAnatomyAnswer('frontal', frontal).isCorrect).toBe(true)
  expect(validateAnatomyAnswer('frontal bone', frontal).isCorrect).toBe(true)
  expect(validateAnatomyAnswer('front bone', frontal).isCorrect).toBe(false)
})

test('createChallengeSession creates questions with accepted answers', () => {
  const { questions, acceptedAnswersMap } = createChallengeSession([
    'anatomy:bone:frontal',
    'anatomy:bone:mandible',
  ])
  expect(questions).toHaveLength(2)
  expect(acceptedAnswersMap.get('anatomy:bone:frontal')?.has('frontal bone')).toBe(true)
  expect(acceptedAnswersMap.get('anatomy:bone:frontal')?.has('frontal')).toBe(true)
  expect(acceptedAnswersMap.get('anatomy:bone:mandible')?.has('mandible')).toBe(true)
  expect(acceptedAnswersMap.get('anatomy:bone:mandible')?.has('mandible bone')).toBe(false)
})

test('processChallengeAnswer processes a correct answer', () => {
  const result = processChallengeAnswer('Frontal bone', 'anatomy:bone:frontal')
  expect(result.isCorrect).toBe(true)
  expect(result.structureId).toBe('anatomy:bone:frontal')
  expect(result.structureName).toBe('Frontal bone')
})

test('processChallengeAnswer processes an incorrect answer', () => {
  const result = processChallengeAnswer('sternum', 'anatomy:bone:frontal')
  expect(result.isCorrect).toBe(false)
  expect(result.expectedName).toBe('Frontal bone')
})

test('completeChallengeSession computes correct statistics', () => {
  const answers: ChallengeAnswerResult[] = [
    processChallengeAnswer('Frontal bone', 'anatomy:bone:frontal'),
    processChallengeAnswer('sternum', 'anatomy:bone:frontal'),
    processChallengeAnswer('Frontal bone', 'anatomy:bone:mandible'),
  ]

  const result = completeChallengeSession(answers)
  expect(result.total).toBe(3)
  expect(result.correct).toBe(1)
  expect(result.incorrect).toBe(2)
  // Canonical P0-D: accuracy is a 0-1 fraction.
  expect(result.accuracy).toBeCloseTo(1 / 3, 5)
  expect(result.structureResults.size).toBe(2)
})

test('completeChallengeSession structureMastery tracking', () => {
  const answers: ChallengeAnswerResult[] = [
    processChallengeAnswer('Frontal bone', 'anatomy:bone:frontal'),
    processChallengeAnswer('sternum', 'anatomy:bone:frontal'),
    processChallengeAnswer('Mandible', 'anatomy:bone:mandible'),
  ]

  const result = completeChallengeSession(answers)
  expect(result.structureMastery.get('anatomy:bone:frontal')).toBe('correct')
  expect(result.structureMastery.get('anatomy:bone:mandible')).toBe('correct')
})

test('updateStructureMastery correct overrides incorrect', () => {
  let mastery = new Map<AnatomyId, 'correct' | 'incorrect' | 'untested'>()
  mastery = updateStructureMastery(mastery, {
    structureId: 'anatomy:bone:frontal',
    structureName: 'Frontal bone',
    originalAnswer: 'wrong',
    normalizedAnswer: 'wrong',
    expectedName: 'Frontal bone',
    isCorrect: false,
    responseTimeMs: 100,
  })
  expect(mastery.get('anatomy:bone:frontal')).toBe('incorrect')

  mastery = updateStructureMastery(mastery, {
    structureId: 'anatomy:bone:frontal',
    structureName: 'Frontal bone',
    originalAnswer: 'Frontal bone',
    normalizedAnswer: 'frontal bone',
    expectedName: 'Frontal bone',
    isCorrect: true,
    responseTimeMs: 200,
  })
  expect(mastery.get('anatomy:bone:frontal')).toBe('correct')
})

test('updateStructureMastery incorrect stays incorrect if correct not given', () => {
  let mastery = new Map<AnatomyId, 'correct' | 'incorrect' | 'untested'>()
  mastery = updateStructureMastery(mastery, {
    structureId: 'anatomy:bone:frontal',
    structureName: 'Frontal bone',
    originalAnswer: 'wrong',
    normalizedAnswer: 'wrong',
    expectedName: 'Frontal bone',
    isCorrect: false,
    responseTimeMs: 100,
  })
  expect(mastery.get('anatomy:bone:frontal')).toBe('incorrect')

  mastery = updateStructureMastery(mastery, {
    structureId: 'anatomy:bone:frontal',
    structureName: 'Frontal bone',
    originalAnswer: 'also-wrong',
    normalizedAnswer: 'also-wrong',
    expectedName: 'Frontal bone',
    isCorrect: false,
    responseTimeMs: 150,
  })
  expect(mastery.get('anatomy:bone:frontal')).toBe('incorrect')
})

test('all skull structures can form a challenge session', () => {
  const skullStructureIds = structures
    .filter(s => s.region === 'Skull')
    .map(s => s.id)

  const { questions, acceptedAnswersMap } = createChallengeSession(skullStructureIds)
  expect(questions).toHaveLength(22)
  expect(acceptedAnswersMap.size).toBe(22)
})

test('challenge answer validation with bone suffix', () => {
  const frontal = anatomyCatalog.structuresById.get('anatomy:bone:frontal')!
  expect(validateAnatomyAnswer('frontal', frontal).isCorrect).toBe(true)
  expect(validateAnatomyAnswer('frontal bone', frontal).isCorrect).toBe(true)
  expect(validateAnatomyAnswer('front bone', frontal).isCorrect).toBe(false)
})

test('muscular answer validation rejects skeletal bone suffix', () => {
  const biceps = {
    id: 'anatomy:muscle:biceps-brachii:right',
    name: 'Biceps brachii',
    system: 'Muscular system',
    region: 'Arm',
    laterality: 'right',
  } as any
  expect(validateMuscularAnswer('biceps brachii', biceps, false).isCorrect).toBe(true)
  expect(validateMuscularAnswer('biceps brachii bone', biceps, false).isCorrect).toBe(false)
  expect(validateMuscularAnswer('right biceps brachii', biceps, false).isCorrect).toBe(true)
  expect(validateMuscularAnswer('right biceps brachii bone', biceps, false).isCorrect).toBe(false)
})

test('computeLessonStatusFromAccuracy uses canonical 0-1 accuracy without reinterpretation', () => {
  expect(computeLessonStatusFromAccuracy(1, 1)).toBe('mastered')
  expect(computeLessonStatusFromAccuracy(0.8, 1)).toBe('challenged')
  expect(computeLessonStatusFromAccuracy(0.5, 1)).toBe('practiced')
  expect(computeLessonStatusFromAccuracy(0.2, 1)).toBe('learned')
  expect(computeLessonStatusFromAccuracy(100, 1)).toBe('not-started')
  expect(computeLessonStatusFromAccuracy(80, 1)).toBe('not-started')
  expect(computeLessonStatusFromAccuracy(-1, 1)).toBe('not-started')
})
