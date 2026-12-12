import type { AnatomyId, AnatomyStructure } from './anatomy'
import type { StructureLearningContent } from './learningContent'
import {
  MUSCULAR_STRUCTURES,
  type MuscularConceptSection,
} from './muscularCurriculum'

/**
 * Additive Bot3 adapter for `getStructureLearningContent`. Skeletal content is never
 * replaced: only reviewed Bot1 muscle IDs enter the reviewed map, and only IDs in
 * the `anatomy:muscle:` namespace are intercepted.
 */
export type MuscularStructureLearningContent = StructureLearningContent & {
  readonly conceptSections?: readonly MuscularConceptSection[]
  readonly sourceIds?: readonly string[]
  readonly reviewed?: boolean
}

function uniqueStrings(values: readonly string[]): readonly string[] {
  return [...new Set(values)]
}

function buildReviewedContent(): ReadonlyMap<AnatomyId, MuscularStructureLearningContent> {
  const entries = MUSCULAR_STRUCTURES.map((structure) => {
    const locationFact = structure.facts.find(fact => fact.id.endsWith(':location'))
    const confusionFact = structure.facts.find(fact => fact.id.endsWith(':common-confusion'))
    const conceptSections: readonly MuscularConceptSection[] = structure.facts.map(fact => ({
      id: fact.id,
      title: fact.title,
      body: [fact.body],
      sourceIds: fact.sourceIds,
    }))
    const content: MuscularStructureLearningContent = {
      learningObjective: `Identify the ${structure.displayName} in the chapter 2 identification challenge.`,
      identificationCue: locationFact
        ? `Use this sourced location fact: ${locationFact.body}`
        : 'Use the sourced concept sections below to identify this muscle.',
      commonConfusion: confusionFact?.body,
      sourceIds: uniqueStrings(structure.facts.flatMap(fact => [...fact.sourceIds])),
      conceptSections,
      reviewed: true,
    }
    return [structure.anatomyId, content] as const
  })
  return new Map<AnatomyId, MuscularStructureLearningContent>(entries)
}

const reviewedMuscularContent = buildReviewedContent()

export function getMuscularLearningContent(anatomyId: string | AnatomyId): MuscularStructureLearningContent | undefined {
  return reviewedMuscularContent.get(anatomyId as AnatomyId)
}

/**
 * Returns content only for the muscle namespace. Skeletal structures return
 * `undefined` so the existing skeleton path in learningContent.ts stays authoritative.
 */
export function getReviewedMuscularLearningContent(structure: AnatomyStructure): MuscularStructureLearningContent | undefined {
  if (!structure.id.startsWith('anatomy:muscle:')) return undefined

  const reviewed = reviewedMuscularContent.get(structure.id)
  if (reviewed) return reviewed

  // Honest boundary for any future unreviewed muscle/subdivision ID. No anatomy
  // fact is inferred from the ID, display name, or nearby reviewed records.
  return {
    learningObjective: 'No reviewed M2 curriculum content is available for this muscle ID.',
    identificationCue: 'Do not infer anatomy facts for this unreviewed muscle ID.',
    sourceIds: [],
    conceptSections: [],
    reviewed: false,
  }
}
