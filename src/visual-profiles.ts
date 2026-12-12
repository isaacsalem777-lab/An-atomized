import { masticationSubdivisionFacts } from './data/masticationMuscleFacts'
import { shoulderBackPartFacts } from './data/shoulderBackPartFacts'
import { pectoralisPartFacts } from './data/pectoralisPartFacts'
import { upperArmHeadFacts } from './data/upperArmHeadFacts'
import {
  createMuscleProfileId,
  EXPANDED_MUSCLE_GROUP_SLUGS,
  M3_HEAD_NECK_MUSCLE_GROUP_SLUGS,
  MUSCLE_SIDES,
  type MuscleGroupSlug,
  type MuscleLaterality,
} from './data/muscleIds'

/**
 * Pure M2 visual metadata. Bot4 owns all Three.js material implementation; this module contains no runtime
 * imports, colors as numbers, or material instances. Lookups are keyed only by explicit visualProfileId.
 */
export type MuscleVisualProfile = {
  readonly id: string
  readonly groupSlug: MuscleGroupSlug
  readonly side: MuscleLaterality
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

const extraocularIntent: MuscleVisualIntent = {
  baseColorFamily: 'warm-red',
  fiberDirectionHint: 'orbital-wall-to-sclera',
  gloss: 'matte',
  subsurfaceFeel: 'medium',
  tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
}

const m3HeadNeckIntent: MuscleVisualIntent = {
  baseColorFamily: 'muted-red',
  fiberDirectionHint: 'geometry-backed-head-and-neck-fibres',
  gloss: 'matte',
  subsurfaceFeel: 'low',
  tendonAccent: { colorFamily: 'ivory', visibleByDefault: false },
}

const m3HeadNeckIntentByGroup = Object.fromEntries(
  M3_HEAD_NECK_MUSCLE_GROUP_SLUGS.map(groupSlug => [groupSlug, m3HeadNeckIntent]),
) as Readonly<Record<(typeof M3_HEAD_NECK_MUSCLE_GROUP_SLUGS)[number], MuscleVisualIntent>>

const intentByGroup: Readonly<Record<MuscleGroupSlug, MuscleVisualIntent>> = {
  ...m3HeadNeckIntentByGroup,
  brachialis: { ...extraocularIntent, fiberDirectionHint: 'anterior-humerus-to-proximal-ulna' },
  brachioradialis: { ...extraocularIntent, fiberDirectionHint: 'lateral-humerus-to-distal-radius' },
  coracobrachialis: { ...extraocularIntent, fiberDirectionHint: 'coracoid-process-to-medial-humerus' },
  anconeus: { ...extraocularIntent, fiberDirectionHint: 'lateral-humerus-to-posterior-ulna' },
  'pronator-quadratus': { ...extraocularIntent, fiberDirectionHint: 'transverse-distal-ulna-to-radius' },
  'abductor-digiti-minimi-of-hand': { ...extraocularIntent, fiberDirectionHint: 'pisiform-to-little-finger-proximal-phalanx' },
  'palmaris-longus': { ...extraocularIntent, fiberDirectionHint: 'medial-epicondyle-to-palmar-aponeurosis' },
  'flexor-carpi-radialis': { ...extraocularIntent, fiberDirectionHint: 'medial-epicondyle-to-second-metacarpal' },
  'extensor-carpi-radialis-longus': { ...extraocularIntent, fiberDirectionHint: 'lateral-humerus-to-second-metacarpal' },
  'extensor-carpi-radialis-brevis': { ...extraocularIntent, fiberDirectionHint: 'lateral-epicondyle-to-third-metacarpal' },
  'extensor-digitorum': { ...extraocularIntent, fiberDirectionHint: 'lateral-epicondyle-to-digits' },
  'extensor-digiti-minimi': { ...extraocularIntent, fiberDirectionHint: 'lateral-epicondyle-to-little-finger' },
  'extensor-carpi-ulnaris': { ...extraocularIntent, fiberDirectionHint: 'lateral-epicondyle-ulna-to-fifth-metacarpal' },
  'flexor-carpi-ulnaris': { ...extraocularIntent, fiberDirectionHint: 'medial-epicondyle-ulna-to-pisiform' },
  'abductor-pollicis-longus': { ...extraocularIntent, fiberDirectionHint: 'posterior-forearm-to-first-metacarpal' },
  'extensor-indicis': { ...extraocularIntent, fiberDirectionHint: 'posterior-ulna-to-index-finger' },
  'extensor-pollicis-brevis': { ...extraocularIntent, fiberDirectionHint: 'posterior-radius-to-thumb-proximal-phalanx' },
  'extensor-pollicis-longus': { ...extraocularIntent, fiberDirectionHint: 'posterior-ulna-to-thumb-distal-phalanx' },
  'flexor-pollicis-longus': { ...extraocularIntent, fiberDirectionHint: 'anterior-radius-to-thumb-distal-phalanx' },
  'flexor-digitorum-profundus': { ...extraocularIntent, fiberDirectionHint: 'anterior-ulna-to-distal-phalanges' },
  'flexor-digitorum-superficialis': { ...extraocularIntent, fiberDirectionHint: 'medial-epicondyle-to-middle-phalanges' },
  'fibularis-longus': { ...extraocularIntent, fiberDirectionHint: 'lateral-fibula-to-plantar-foot' },
  'fibularis-brevis': { ...extraocularIntent, fiberDirectionHint: 'lateral-fibula-to-fifth-metatarsal' },
  'tibialis-posterior': { ...extraocularIntent, fiberDirectionHint: 'posterior-tibia-fibula-to-plantar-foot' },
  'flexor-hallucis-longus': { ...extraocularIntent, fiberDirectionHint: 'posterior-fibula-to-great-toe' },
  'flexor-digitorum-longus': { ...extraocularIntent, fiberDirectionHint: 'posterior-tibia-to-toes' },
  'sartorius': { ...extraocularIntent, fiberDirectionHint: 'asis-to-medial-tibia' },
  'gracilis': { ...extraocularIntent, fiberDirectionHint: 'pubis-to-medial-tibia' },
  'adductor-longus': { ...extraocularIntent, fiberDirectionHint: 'pubis-to-linea-aspera' },
  'adductor-brevis': { ...extraocularIntent, fiberDirectionHint: 'pubis-to-proximal-femur' },
  'pectineus': { ...extraocularIntent, fiberDirectionHint: 'pubis-to-pectineal-line' },
  'abductor-hallucis': { ...extraocularIntent, fiberDirectionHint: 'calcaneus-to-great-toe' },
  'flexor-digitorum-brevis': { ...extraocularIntent, fiberDirectionHint: 'calcaneus-to-middle-phalanges' },
  'extensor-digitorum-brevis': { ...extraocularIntent, fiberDirectionHint: 'dorsal-calcaneus-to-toes' },
  'extensor-hallucis-brevis': { ...extraocularIntent, fiberDirectionHint: 'dorsal-calcaneus-to-great-toe' },
  'adductor-hallucis': { ...extraocularIntent, fiberDirectionHint: 'metatarsals-to-great-toe' },
  'tensor-fasciae-latae': { ...extraocularIntent, fiberDirectionHint: 'iliac-crest-to-iliotibial-tract' },
  'quadratus-femoris': { ...extraocularIntent, fiberDirectionHint: 'ischial-tuberosity-to-femur' },
  'piriformis': { ...extraocularIntent, fiberDirectionHint: 'sacrum-to-greater-trochanter' },
  'semitendinosus': { ...extraocularIntent, fiberDirectionHint: 'ischial-tuberosity-to-medial-tibia' },
  'semimembranosus': { ...extraocularIntent, fiberDirectionHint: 'ischial-tuberosity-to-medial-tibia' },
  'pectoralis-minor': { ...extraocularIntent, fiberDirectionHint: 'ribs-to-coracoid-process' },
  'rhomboid-major': { ...extraocularIntent, fiberDirectionHint: 'thoracic-spine-to-medial-scapula' },
  'rhomboid-minor': { ...extraocularIntent, fiberDirectionHint: 'cervical-thoracic-spine-to-medial-scapula' },
  'serratus-posterior-superior': { ...extraocularIntent, fiberDirectionHint: 'upper-spine-to-upper-ribs' },
  'serratus-posterior-inferior': { ...extraocularIntent, fiberDirectionHint: 'lower-spine-to-lower-ribs' },
  'subclavius': { ...extraocularIntent, fiberDirectionHint: 'first-rib-to-clavicle' },
  'quadratus-lumborum': { ...extraocularIntent, fiberDirectionHint: 'iliac-crest-to-twelfth-rib' },
  'iliacus': { ...extraocularIntent, fiberDirectionHint: 'iliac-fossa-to-lesser-trochanter' },
  'psoas-major': { ...extraocularIntent, fiberDirectionHint: 'lumbar-spine-to-lesser-trochanter' },
  'coccygeus': { ...extraocularIntent, fiberDirectionHint: 'ischial-spine-to-coccyx' },
  'adductor-magnus': { ...extraocularIntent, fiberDirectionHint: 'ischiopubic-ramus-to-femur' },
  'extensor-digitorum-longus': { ...extraocularIntent, fiberDirectionHint: 'anterior-leg-to-toes' },
  'extensor-hallucis-longus': { ...extraocularIntent, fiberDirectionHint: 'anterior-fibula-to-great-toe' },
  'fibularis-tertius': { ...extraocularIntent, fiberDirectionHint: 'distal-fibula-to-fifth-metatarsal' },
  'popliteus': { ...extraocularIntent, fiberDirectionHint: 'lateral-femur-to-posterior-tibia' },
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
  gastrocnemius: {
    baseColorFamily: 'deep-red',
    fiberDirectionHint: 'calf-to-calcaneal-tendon',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  soleus: {
    baseColorFamily: 'deep-red',
    fiberDirectionHint: 'posterior-leg-to-calcaneal-tendon',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'tibialis-anterior': {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'anterior-tibia-to-medial-foot',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  temporalis: {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'temporal-fossa-to-mandible',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'medial-pterygoid': {
    baseColorFamily: 'deep-red',
    fiberDirectionHint: 'pterygoid-plate-to-medial-mandible',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  masseter: {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'zygomatic-arch-to-mandible',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'lateral-pterygoid': {
    baseColorFamily: 'deep-red',
    fiberDirectionHint: 'sphenoid-to-mandibular-condyle',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'zygomaticus-major': {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'zygomatic-bone-to-mouth-corner',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'zygomaticus-minor': {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'zygomatic-bone-to-upper-lip',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  buccinator: {
    baseColorFamily: 'deep-red',
    fiberDirectionHint: 'cheek-wall-to-mouth-corner',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'orbicularis-oculi': {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'around-the-eye-opening',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'levator-palpebrae-superioris': extraocularIntent,
  'sternocleidomastoid': { ...extraocularIntent, fiberDirectionHint: 'along-the-lateral-neck' },
  'anterior-scalene': { ...extraocularIntent, fiberDirectionHint: 'along-the-lateral-neck' },
  'middle-scalene': { ...extraocularIntent, fiberDirectionHint: 'along-the-lateral-neck' },
  'posterior-scalene': { ...extraocularIntent, fiberDirectionHint: 'along-the-lateral-neck' },
  'mylohyoid': { ...extraocularIntent, fiberDirectionHint: 'along-the-anterior-neck' },
  'stylohyoid': { ...extraocularIntent, fiberDirectionHint: 'along-the-anterior-neck' },
  'geniohyoid': { ...extraocularIntent, fiberDirectionHint: 'along-the-anterior-neck' },
  'sternohyoid': { ...extraocularIntent, fiberDirectionHint: 'along-the-anterior-neck' },
  'sternothyroid': { ...extraocularIntent, fiberDirectionHint: 'along-the-anterior-neck' },
  'thyrohyoid': { ...extraocularIntent, fiberDirectionHint: 'along-the-anterior-neck' },
  'corrugator-supercilii': { ...extraocularIntent, fiberDirectionHint: 'facial-expression' },
  'levator-anguli-oris': { ...extraocularIntent, fiberDirectionHint: 'facial-expression' },
  'levator-labii-superioris': { ...extraocularIntent, fiberDirectionHint: 'facial-expression' },
  'nasalis': { ...extraocularIntent, fiberDirectionHint: 'facial-expression' },
  'levator-scapulae': { ...extraocularIntent, fiberDirectionHint: 'along-the-posterior-neck' },
  'longissimus-capitis': { ...extraocularIntent, fiberDirectionHint: 'along-the-posterior-neck' },
  'genioglossus': { ...extraocularIntent, fiberDirectionHint: 'toward-the-tongue' },
  'hyoglossus': { ...extraocularIntent, fiberDirectionHint: 'toward-the-tongue' },
  'stylopharyngeus': { ...extraocularIntent, fiberDirectionHint: 'skull-base-to-pharynx' },
  mentalis: { ...extraocularIntent, fiberDirectionHint: 'along-the-facial-surface' },
  procerus: { ...extraocularIntent, fiberDirectionHint: 'along-the-facial-surface' },
  platysma: { ...extraocularIntent, fiberDirectionHint: 'upper-chest-to-mandible' },
  'digastric': { ...extraocularIntent, fiberDirectionHint: 'toward-the-hyoid' },
  'omohyoid': { ...extraocularIntent, fiberDirectionHint: 'toward-the-hyoid' },
  'superior-pharyngeal-constrictor': { ...extraocularIntent, fiberDirectionHint: 'around-the-pharynx' },
  'middle-pharyngeal-constrictor': { ...extraocularIntent, fiberDirectionHint: 'around-the-pharynx' },
  'inferior-pharyngeal-constrictor': { ...extraocularIntent, fiberDirectionHint: 'around-the-pharynx' },
  'longus-colli': { ...extraocularIntent, fiberDirectionHint: 'along-anterior-vertebral-column' },
  'longus-capitis': { ...extraocularIntent, fiberDirectionHint: 'cervical-transverse-processes-to-skull-base' },
  'gluteus-maximus': { ...extraocularIntent, fiberDirectionHint: 'posterior-pelvis-to-lateral-thigh' },
  'gluteus-medius': { ...extraocularIntent, fiberDirectionHint: 'fan-from-lateral-ilium-to-greater-trochanter' },
  'gluteus-minimus': { ...extraocularIntent, fiberDirectionHint: 'fan-from-deep-lateral-ilium-to-greater-trochanter' },
  'transversus-thoracis': {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'sternum-to-costal-cartilages',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  diaphragm: {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'peripheral-attachments-to-central-tendon',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'superior-rectus': extraocularIntent,
  'inferior-rectus': extraocularIntent,
  'medial-rectus': extraocularIntent,
  'lateral-rectus': extraocularIntent,
  'superior-oblique': extraocularIntent,
  'inferior-oblique': extraocularIntent,
  'depressor-anguli-oris': { ...extraocularIntent, fiberDirectionHint: 'mandible-to-mouth-corner' },
  'depressor-labii-inferioris': { ...extraocularIntent, fiberDirectionHint: 'mandible-to-lower-lip' },
  risorius: { ...extraocularIntent, fiberDirectionHint: 'lateral-cheek-to-mouth-corner' },
  'orbicularis-oris': {
    baseColorFamily: 'warm-red',
    fiberDirectionHint: 'around-the-mouth-opening',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'pale-gold', visibleByDefault: true },
  },
  'external-oblique': {
    baseColorFamily: 'muted-red',
    fiberDirectionHint: 'inferomedial-hands-in-pockets',
    gloss: 'matte',
    subsurfaceFeel: 'medium',
    tendonAccent: { colorFamily: 'ivory', visibleByDefault: true },
  },
}

const parentProfiles = EXPANDED_MUSCLE_GROUP_SLUGS.flatMap((groupSlug) =>
  (groupSlug === 'orbicularis-oris' || groupSlug === 'diaphragm' || groupSlug === 'transverse-arytenoid' || groupSlug === 'transversus-menti' ? ['unpaired'] as const : MUSCLE_SIDES).map((side): MuscleVisualProfile => ({
    id: createMuscleProfileId(groupSlug, side),
    groupSlug,
    side,
    ...intentByGroup[groupSlug],
  })),
)

export const muscleVisualProfiles: readonly MuscleVisualProfile[] = [
  ...parentProfiles,
  ...parentProfiles.flatMap(profile => {
    const facts = profile.groupSlug === 'biceps-brachii' || profile.groupSlug === 'triceps-brachii'
      ? upperArmHeadFacts[profile.groupSlug]
      : profile.groupSlug === 'pectoralis-major' ? pectoralisPartFacts
      : profile.groupSlug === 'deltoid' || profile.groupSlug === 'trapezius' ? shoulderBackPartFacts[profile.groupSlug]
      : profile.groupSlug === 'masseter' || profile.groupSlug === 'lateral-pterygoid' ? masticationSubdivisionFacts[profile.groupSlug]
      : undefined
    const parts = profile.groupSlug === 'gastrocnemius' ? ['medial', 'lateral']
      : profile.groupSlug === 'orbicularis-oculi' ? ['orbital', 'palpebral']
      : profile.groupSlug === 'occipitofrontalis' ? ['frontal', 'occipital']
      : profile.groupSlug === 'digastric' ? ['anterior', 'posterior']
      : Object.keys(facts ?? {})
    return parts.map(head => ({
      ...profile,
      id: createMuscleProfileId(profile.groupSlug, profile.side, head),
    }))
  }),
]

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
