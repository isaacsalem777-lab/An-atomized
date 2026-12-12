/// <reference types="vite/client" />
import type { ProgressLesson } from '../muscularProgress'
import { HEAD_NECK_LESSONS, HEAD_NECK_LESSON_ID } from '../data/headNeckCurriculum'
import legacyRevisions from '../data/muscularLegacyRevisions.json' with { type: 'json' }
import { createAnatomyId, type AnatomyId } from '../data/anatomyId'
import { muscleStructures, muscleStructuresById } from '../data/muscleAnatomy'
import { createMuscleId, parseMuscleId } from '../data/muscleIds'
import {
  resolveMuscularCurriculumModule,
  type MuscularCurriculumModule,
  type MuscularLesson,
} from '../data/muscularCurriculumBridge'

const foundation = resolveMuscularCurriculumModule(
  import.meta.glob<unknown>('../data/muscularCurriculum.ts', { eager: true }),
)

const regions = [
  { id: 'arm', sourceRegions: ['Arm', 'Upper limb', 'Shoulder'] },
  { id: 'torso', sourceRegions: ['Thorax', 'Back', 'Abdomen', 'Torso', 'Pelvis'] },
  { id: 'leg', sourceRegions: ['Hip', 'Leg'] },
  { id: 'hands', sourceRegions: ['Hand'] },
  { id: 'feet', sourceRegions: ['Foot'] },
]

const regionalLessons = regions.map(({ id, sourceRegions }): MuscularLesson => ({
  lessonId: id,
  chapterId: 2,
  objectives: [],
  conceptSections: [],
  structureIds: muscleStructures.filter(structure => sourceRegions.includes(structure.region)).map(structure => structure.id),
  practicePrompt: 'Identify the highlighted muscle.',
  challengeType: 'identification',
}))

// Bot3 owns the singular 220-ID Head and Neck registry. Bot10 wires it here as
// the only user-facing head/neck lesson; the regional `head` lesson is removed.
const headNeckLessons: readonly MuscularLesson[] = HEAD_NECK_LESSONS.map(lesson => ({
  ...lesson,
  conceptSections: lesson.conceptSections.map(section => ({
    ...section,
    body: [...section.body],
    sourceIds: [...section.sourceIds],
  })),
}))

const lessons: readonly MuscularLesson[] = [...headNeckLessons, ...regionalLessons]

export const muscularCurriculum: MuscularCurriculumModule = {
  ...foundation,
  MUSCULAR_LESSONS: lessons,
}

// Start with recognizable jaw, facial and neck muscles before fine movements.
const headStartingGroups = [
  'masseter',
  'temporalis',
  'sternocleidomastoid',
  'orbicularis-oculi',
  'orbicularis-oris',
  'buccinator',
  'zygomaticus-major',
  'levator-scapulae',
]
const headPriority = new Map(headStartingGroups.map((group, index) => [group, index]))
const otherWholeMuscle = headStartingGroups.length

function headTargetPriority(id: string): number {
  const muscle = parseMuscleId(id)
  if (!muscle) return otherWholeMuscle
  if (muscle.subdivisionSlug) return otherWholeMuscle + 1
  return headPriority.get(muscle.groupSlug) ?? otherWholeMuscle
}

function targetRevision(ids: readonly AnatomyId[]): string {
  let revision = 2166136261
  for (const character of JSON.stringify(ids)) {
    revision = Math.imul(revision ^ character.charCodeAt(0), 16777619)
  }
  return (revision >>> 0).toString(16)
}

export const muscularProgressLessons: readonly ProgressLesson[] = lessons.map(lesson => {
  // Unresolved inventory IDs intentionally stay in the curriculum registry but
  // cannot be quizzed until a reviewed runtime record and mesh exist.
  const ids = lesson.structureIds.filter(id => muscleStructuresById.has(id) && (lesson.lessonId === HEAD_NECK_LESSON_ID || !id.endsWith(':left')))
  // Quiz order is independent of the saved revision for the same target set.
  const orderedIds = lesson.lessonId === HEAD_NECK_LESSON_ID
    ? [...ids].sort((a, b) => headTargetPriority(a) - headTargetPriority(b))
    : ids
  const legacy = (legacyRevisions as Record<string, { ids: string[]; revision: string } | undefined>)[lesson.lessonId]
  return {
    id: lesson.lessonId,
    ids: orderedIds,
    revision: targetRevision(ids),
    ...(legacy ? {
      legacyRevision: legacy.revision,
      legacyIds: legacy.ids as unknown as readonly AnatomyId[],
    } : {}),
  }
})

export const MUSCULAR_CUMULATIVE_LESSON_ID = 'cumulative-assessment'

const right = (slug: string) => createAnatomyId(createMuscleId(slug, 'right'))
const cumulativeSelections: Readonly<Record<string, readonly AnatomyId[]>> = {
  [HEAD_NECK_LESSON_ID]: [right('masseter'), right('buccinator'), right('superior-rectus'), right('sternocleidomastoid')],
  arm: [right('supraspinatus'), right('biceps-brachii'), right('pronator-quadratus'), right('extensor-carpi-ulnaris')],
  torso: [createAnatomyId(createMuscleId('diaphragm', 'unpaired')), right('pectoralis-minor'), right('external-oblique'), right('rhomboid-major')],
  leg: [right('gluteus-medius'), right('gracilis'), right('tibialis-anterior'), right('soleus')],
  hands: [right('abductor-digiti-minimi-of-hand')],
  feet: [right('abductor-hallucis'), right('flexor-digitorum-brevis'), right('extensor-hallucis-brevis')],
}

const reviewByRegion = muscularProgressLessons.map(lesson =>
  (cumulativeSelections[lesson.id] ?? []).filter(id => lesson.ids.includes(id)),
)
const cumulativeTargets: AnatomyId[] = []
if (reviewByRegion.every(ids => ids.length > 0)) {
  // Alternate regions so a run requires recalling muscles outside their lesson order.
  const rounds = Math.max(...reviewByRegion.map(ids => ids.length))
  for (let round = 0; round < rounds; round += 1) {
    for (const ids of reviewByRegion) {
      if (ids[round]) cumulativeTargets.push(ids[round])
    }
  }
}

export const muscularCumulativeLesson: MuscularLesson = {
  lessonId: MUSCULAR_CUMULATIVE_LESSON_ID,
  chapterId: 2,
  objectives: [],
  conceptSections: [],
  structureIds: cumulativeTargets,
  practicePrompt: 'Identify muscles from all six regions.',
  challengeType: 'identification',
}

export const muscularProgression: readonly ProgressLesson[] = [
  ...muscularProgressLessons,
  {
    id: MUSCULAR_CUMULATIVE_LESSON_ID,
    ids: cumulativeTargets,
    revision: targetRevision(cumulativeTargets),
  },
]
