export type MuscleSide = 'left' | 'right'

export const MUSCLE_SIDES: readonly MuscleSide[] = ['left', 'right']

export const MUSCLE_GROUP_SLUGS = [
  'pectoralis-major',
  'latissimus-dorsi',
  'deltoid',
  'trapezius',
  'supraspinatus',
  'infraspinatus',
  'teres-minor',
  'subscapularis',
  'serratus-anterior',
  'biceps-brachii',
  'triceps-brachii',
  'rectus-abdominis',
  'external-oblique',
] as const

export type MuscleGroupSlug = (typeof MUSCLE_GROUP_SLUGS)[number]

export type ParsedMuscleId = {
  readonly groupSlug: string
  readonly subdivisionSlug?: string
  readonly side: MuscleSide
}

export type ParsedMuscleProfileId = {
  readonly groupSlug: string
  readonly side?: MuscleSide
  readonly subdivisionSlug?: string
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const muscleIdPattern = /^anatomy:muscle:([a-z0-9]+(?:-[a-z0-9]+)*)(?::([a-z0-9]+(?:-[a-z0-9]+)*))?:(left|right)$/
const muscleProfileIdPattern = /^muscle-profile:([a-z0-9]+(?:-[a-z0-9]+)*)(?::([a-z0-9]+(?:-[a-z0-9]+)*))?(?::([a-z0-9]+(?:-[a-z0-9]+)*))?$/

export function isMuscleSide(value: string): value is MuscleSide {
  return value === 'left' || value === 'right'
}

export function isMuscleGroupSlug(value: string): value is MuscleGroupSlug {
  return (MUSCLE_GROUP_SLUGS as readonly string[]).includes(value)
}

export function isMuscleSlug(value: string): boolean {
  return slugPattern.test(value)
}

export function createMuscleId(groupSlug: string, side: MuscleSide, subdivisionSlug?: string): string {
  if (!isMuscleSlug(groupSlug)) throw new Error(`Invalid muscle group slug "${groupSlug}".`)
  if (!isMuscleSide(side)) throw new Error(`Invalid muscle side "${side}".`)
  if (subdivisionSlug !== undefined && !isMuscleSlug(subdivisionSlug)) {
    throw new Error(`Invalid muscle subdivision slug "${subdivisionSlug}".`)
  }
  return subdivisionSlug === undefined
    ? `anatomy:muscle:${groupSlug}:${side}`
    : `anatomy:muscle:${groupSlug}:${subdivisionSlug}:${side}`
}

export function parseMuscleId(value: string): ParsedMuscleId | undefined {
  const match = muscleIdPattern.exec(value)
  if (!match) return undefined
  return {
    groupSlug: match[1],
    subdivisionSlug: match[2],
    side: match[3] as MuscleSide,
  }
}

export function createMuscleProfileId(groupSlug: string, side: MuscleSide, subdivisionSlug?: string): string {
  if (!isMuscleSlug(groupSlug)) throw new Error(`Invalid muscle group slug "${groupSlug}".`)
  if (!isMuscleSide(side)) throw new Error(`Invalid muscle side "${side}".`)
  if (subdivisionSlug !== undefined && !isMuscleSlug(subdivisionSlug)) {
    throw new Error(`Invalid muscle subdivision slug "${subdivisionSlug}".`)
  }
  return subdivisionSlug === undefined
    ? `muscle-profile:${groupSlug}:${side}`
    : `muscle-profile:${groupSlug}:${side}:${subdivisionSlug}`
}

export function parseMuscleProfileId(value: string): ParsedMuscleProfileId | undefined {
  const match = muscleProfileIdPattern.exec(value)
  if (!match) return undefined
  const [, groupSlug, second, third] = match
  if (third !== undefined && !isMuscleSide(second)) return undefined
  if (isMuscleSide(second)) {
    return { groupSlug, side: second, subdivisionSlug: third }
  }
  return { groupSlug, subdivisionSlug: second }
}
