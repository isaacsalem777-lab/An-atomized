import {
  createMuscleProfileId,
  MUSCLE_GROUP_SLUGS,
  MUSCLE_SIDES,
  type MuscleGroupSlug,
  type MuscleSide,
} from './data/muscleIds'

/**
 * Pure M2 visual metadata. Bot4 owns all Three.js material implementation; this module contains no runtime
 * imports, colors as numbers, or material instances. Lookups are keyed only by explicit visualProfileId.
 */
export type MuscleVisualProfile = {
  readonly id: string
  readonly groupSlug: MuscleGroupSlug
  readonly side: MuscleSide
  readonly baseColorFamily: string
  readonly fiberDirectionHint: string
  readonly gloss: 'matte' | 'satin' | 'semi-gloss'
  readonly subsurfaceFeel: 'low' | 'medium' | 'high'
  readonly tendonAccent: {
    readonly colorFamily: string
    readonly visibleByDefault: boolean
  }
}

type MuscleVisualIntent = Omit<MuscleVisualProfile, 'id' | 'groupSlug' | 'side'>

const intentByGroup: Readonly<Record<MuscleGroupSlug, MuscleVisualIntent>> = {
  'pectoralis-major': {
    baseColorFamily: 'deep-rose-red',
    fiberDirectionHint: 'fanning-from-sternum-to-humerus',
    gloss: 'satin',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'latissimus-dorsi': {
    baseColorFamily: 'muted-crimson',
    fiberDirectionHint: 'superficial-diagonal-inferomedial',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  deltoid: {
    baseColorFamily: 'rich-red',
    fiberDirectionHint: 'cap-like-radiating-to-deltoid-tuberosity',
    gloss: 'satin',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'bone-white', visibleByDefault: true },
  },
  trapezius: {
    baseColorFamily: 'brick-red',
    fiberDirectionHint: 'converging-to-clavicle-acromion-and-scapular-spine',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'bone-white', visibleByDefault: true },
  },
  supraspinatus: {
    baseColorFamily: 'deep-red',
    fiberDirectionHint: 'supraspinous-fossa-to-greater-tubercle',
    gloss: 'satin',
    subsurfaceFeel: 'low',
    tendonAccent: { colorFamily: 'bone-white', visibleByDefault: true },
  },
  infraspinatus: {
    baseColorFamily: 'deep-red',
    fiberDirectionHint: 'infraspinous-fossa-to-greater-tubercle',
    gloss: 'satin',
    subsurfaceFeel: 'low',
    tendonAccent: { colorFamily: 'bone-white', visibleByDefault: true },
  },
  'teres-minor': {
    baseColorFamily: 'burgundy-red',
    fiberDirectionHint: 'lateral-border-to-greater-tubercle',
    gloss: 'satin',
    subsurfaceFeel: 'low',
    tendonAccent: { colorFamily: 'bone-white', visibleByDefault: true },
  },
  subscapularis: {
    baseColorFamily: 'deep-red',
    fiberDirectionHint: 'subscapular-fossa-to-lesser-tubercle',
    gloss: 'matte',
    subsurfaceFeel: 'low',
    tendonAccent: { colorFamily: 'bone-white', visibleByDefault: true },
  },
  'serratus-anterior': {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'rib-slips-to-scapular-border',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'bone-white', visibleByDefault: true },
  },
  'biceps-brachii': {
    baseColorFamily: 'bright-red',
    fiberDirectionHint: 'parallel-longitudinal',
    gloss: 'satin',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'triceps-brachii': {
    baseColorFamily: 'deep-red',
    fiberDirectionHint: 'longitudinal-converging-to-olecranon',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'rectus-abdominis': {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'vertical-with-tendinous-intersections',
    gloss: 'satin',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'ivory', visibleByDefault: true },
  },
  'external-oblique': {
    baseColorFamily: 'muted-red',
    fiberDirectionHint: 'inferomedial-hands-in-pockets',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'ivory', visibleByDefault: true },
  },
}

export const muscleVisualProfiles: readonly MuscleVisualProfile[] = MUSCLE_GROUP_SLUGS.flatMap((groupSlug) =>
  MUSCLE_SIDES.map((side): MuscleVisualProfile => ({
    id: createMuscleProfileId(groupSlug, side),
    groupSlug,
    side,
    ...intentByGroup[groupSlug],
  })),
)

export const muscleVisualProfilesById: ReadonlyMap<string, MuscleVisualProfile> = new Map(
  muscleVisualProfiles.map((profile) => [profile.id, profile]),
)

export function getMuscleVisualProfile(profileId: string): MuscleVisualProfile | undefined {
  return muscleVisualProfilesById.get(profileId)
}

export function requireMuscleVisualProfile(profileId: string): MuscleVisualProfile {
  const profile = getMuscleVisualProfile(profileId)
  if (!profile) throw new Error(`Unknown muscle visual profile "${profileId}".`)
  return profile
}
