import { structures, type AnatomyId, type AnatomyStructure } from './anatomy'
import { skullChallengeStages, skullChallengeTargets } from './skullChallenge'

export const skeletalLessons = [
  { id: 'skull', title: 'Skull' },
  { id: 'spine', title: 'Spine' },
  { id: 'ribs', title: 'Ribs' },
  { id: 'arms', title: 'Arms' },
  { id: 'legs', title: 'Legs' },
  { id: 'pelvis', title: 'Pelvis' },
  { id: 'hands', title: 'Hands' },
  { id: 'feet', title: 'Feet' },
] as const

export type SkeletalLessonId = typeof skeletalLessons[number]['id']

type RegionLessonId = Exclude<SkeletalLessonId, 'skull'>
type StructureFilter = (structure: AnatomyStructure) => boolean

const regionFilters: Record<RegionLessonId, StructureFilter> = {
  spine: ({ region, subgroup }) => region === 'Spine' && subgroup !== 'Intervertebral discs',
  ribs: ({ region, subgroup }) => region === 'Thorax' && (subgroup === 'Left ribs' || subgroup === 'Right ribs'),
  arms: ({ region, subgroup }) => region === 'Upper limbs' && (subgroup === 'Shoulder girdle' || subgroup === 'Arm and forearm'),
  legs: ({ region, subgroup }) => region === 'Lower limbs' && subgroup === 'Thigh and leg',
  pelvis: ({ region }) => region === 'Pelvis',
  hands: ({ region, subgroup }) => region === 'Upper limbs' && (subgroup === 'Carpal bones' || subgroup === 'Metacarpal bones' || subgroup === 'Phalanges of the hand'),
  feet: ({ region, subgroup, name }) => region === 'Lower limbs'
    && (subgroup === 'Tarsal bones' || subgroup === 'Metatarsal bones' || subgroup === 'Phalanges of the foot' || /sesamoid bones of the foot$/i.test(name)),
}

function groupBy<T>(items: readonly T[], keyFor: (item: T) => string) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const key = keyFor(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return groups
}

type SkeletalChallenge = {
  title: string
  stages: readonly { id: string; label: string }[]
  targets: readonly {
    answer: string
    stage: string
    structureIds: readonly AnatomyId[]
    acceptedAnswers?: ReadonlySet<string>
    hand?: 'right' | 'left'
  }[]
}

export function getSkeletalChallenge(lessonId: SkeletalLessonId): SkeletalChallenge {
  const title = skeletalLessons.find(lesson => lesson.id === lessonId)!.title
  if (lessonId === 'skull') {
    return { title, stages: skullChallengeStages, targets: skullChallengeTargets }
  }

  const regionStructures = structures.filter(structure => regionFilters[lessonId](structure)
    && (lessonId !== 'feet' || structure.laterality === 'right'))
  const withoutSide = (structure: AnatomyStructure) => structure.name.replace(/^(left|right) /i, '')
  if (lessonId === 'hands') {
    const stages = [{ id: 'right', label: 'Right hand' }, { id: 'left', label: 'Left hand' }] as const
    return {
      title,
      stages,
      targets: stages.flatMap(stage => regionStructures
        .filter(structure => structure.laterality === stage.id)
        .map(structure => ({
          answer: withoutSide(structure),
          stage: stage.id,
          hand: stage.id,
          structureIds: [structure.id],
        }))),
    }
  }

  const byStage = groupBy(regionStructures, structure =>
    lessonId === 'ribs' ? 'Ribs' : (structure.subgroup ?? title),
  )
  const stages = [...byStage.keys()].map(label => ({ id: label, label }))
  const targets = [...byStage].flatMap(([stage, entries]) =>
    Array.from(groupBy(entries, withoutSide), ([answer, bones]) => ({
      answer,
      stage,
      structureIds: bones.map(bone => bone.id),
    })),
  )
  return { title, stages, targets }
}
