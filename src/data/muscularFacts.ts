import { type AnatomyReference, type AnatomyStructure } from './anatomy'



export const muscleFactFields = ['location', 'origin', 'insertion', 'action', 'innervation'] as const
export type MuscleFactField = typeof muscleFactFields[number]
export type MuscleFact = {
  field: MuscleFactField | 'location'
  values: readonly string[]
  references: readonly AnatomyReference[]
}

export function getMuscleFact(structure: AnatomyStructure, field: MuscleFact['field']): MuscleFact | undefined {
  const value = field === 'action' ? structure.actions?.primary : structure[field]
  const values = typeof value === 'string' ? [value] : value
  const references = structure.references?.filter(reference =>
    reference.reviewStatus === 'reviewed' && reference.url.startsWith('https://') && reference.supports.includes(field))
  if (!values?.length || values.some(item => !item.trim()) || !references?.length) return undefined
  return { field, values, references }
}
