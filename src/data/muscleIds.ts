export type MuscleSide = 'left' | 'right'
export type MuscleLaterality = MuscleSide | 'unpaired'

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

/** Bot2 HEPHESTUS geometry-backed M3 head/neck whole-muscle groups. */
export const M3_HEAD_NECK_MUSCLE_GROUP_SLUGS = [
  'splenius-capitis',
  'splenius-cervicis',
  'depressor-supercilii',
  'depressor-septi-nasi',
  'transversus-menti',
  'palatopharyngeus',
  'posterior-cricoarytenoid',
  'lateral-cricoarytenoid',
  'iliocostalis-cervicis',
  'longissimus-cervicis',
  'spinalis-capitis',
  'spinalis-cervicis',
  'semispinalis-cervicis',
  'cricothyroid',
  'occipitofrontalis',
  'levator-labii-superioris-alaeque-nasi',
  'auricularis-anterior',
  'auricularis-superior',
  'auricularis-posterior',
  'styloglossus',
  'palatoglossus',
  'rectus-capitis-anterior',
  'rectus-capitis-lateralis',
  'rectus-capitis-posterior-major',
  'rectus-capitis-posterior-minor',
  'obliquus-capitis-superior',
  'obliquus-capitis-inferior',
  'semispinalis-capitis',
  'tensor-tympani',
  'stapedius',
  'levator-veli-palatini',
  'tensor-veli-palatini',
  'uvular-muscle',
  'salpingopharyngeus',
  'oblique-arytenoid',
  'transverse-arytenoid',
  'thyroarytenoid',
] as const

export const EXPANDED_MUSCLE_GROUP_SLUGS = [...MUSCLE_GROUP_SLUGS, 'gastrocnemius', 'soleus', 'tibialis-anterior', 'temporalis', 'medial-pterygoid', 'masseter', 'lateral-pterygoid', 'zygomaticus-major', 'zygomaticus-minor', 'buccinator', 'orbicularis-oculi', 'orbicularis-oris', 'depressor-anguli-oris', 'depressor-labii-inferioris', 'risorius',
  'superior-rectus', 'inferior-rectus', 'medial-rectus', 'lateral-rectus', 'superior-oblique', 'inferior-oblique', 'levator-palpebrae-superioris', 'diaphragm', 'transversus-thoracis', 'longus-colli', 'longus-capitis', 'digastric', 'omohyoid', 'superior-pharyngeal-constrictor', 'middle-pharyngeal-constrictor', 'inferior-pharyngeal-constrictor', 'mentalis', 'procerus', 'platysma', 'genioglossus', 'hyoglossus', 'stylopharyngeus', 'corrugator-supercilii', 'levator-anguli-oris', 'levator-labii-superioris', 'nasalis', 'levator-scapulae', 'longissimus-capitis', 'mylohyoid', 'stylohyoid', 'geniohyoid', 'sternohyoid', 'sternothyroid', 'thyrohyoid', "sternocleidomastoid", "anterior-scalene", "middle-scalene", "posterior-scalene", 'gluteus-maximus', 'gluteus-medius', 'gluteus-minimus', 'brachialis', 'brachioradialis', 'coracobrachialis', 'anconeus', 'pronator-quadratus', 'abductor-digiti-minimi-of-hand', 'palmaris-longus', 'flexor-carpi-radialis', 'extensor-carpi-radialis-longus', 'extensor-carpi-radialis-brevis', 'extensor-digitorum', 'extensor-digiti-minimi', 'extensor-carpi-ulnaris', 'flexor-carpi-ulnaris', 'abductor-pollicis-longus', 'extensor-indicis', 'extensor-pollicis-brevis', 'extensor-pollicis-longus', 'flexor-pollicis-longus', 'flexor-digitorum-profundus', 'flexor-digitorum-superficialis', 'fibularis-longus', 'fibularis-brevis', 'tibialis-posterior', 'flexor-hallucis-longus', 'flexor-digitorum-longus', 'sartorius', 'gracilis', 'adductor-longus', 'adductor-brevis', 'pectineus', 'abductor-hallucis', 'flexor-digitorum-brevis', 'extensor-digitorum-brevis', 'extensor-hallucis-brevis', 'adductor-hallucis', 'tensor-fasciae-latae', 'quadratus-femoris', 'piriformis', 'semitendinosus', 'semimembranosus', 'pectoralis-minor', 'rhomboid-major', 'rhomboid-minor', 'serratus-posterior-superior', 'serratus-posterior-inferior', 'subclavius', 'quadratus-lumborum', 'iliacus', 'psoas-major', 'coccygeus', 'adductor-magnus', 'extensor-digitorum-longus', 'extensor-hallucis-longus', 'fibularis-tertius', 'popliteus', ...M3_HEAD_NECK_MUSCLE_GROUP_SLUGS] as const
export type FoundationMuscleGroup = (typeof MUSCLE_GROUP_SLUGS)[number]
export type MuscleGroupSlug = (typeof EXPANDED_MUSCLE_GROUP_SLUGS)[number]

export type ParsedMuscleId = {
  readonly groupSlug: string
  readonly subdivisionSlug?: string
  readonly side: MuscleLaterality
}

export type ParsedMuscleProfileId = {
  readonly groupSlug: string
  readonly side?: MuscleLaterality
  readonly subdivisionSlug?: string
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const muscleIdPattern = /^anatomy:muscle:([a-z0-9]+(?:-[a-z0-9]+)*)(?::([a-z0-9]+(?:-[a-z0-9]+)*))?:(left|right|unpaired)$/
const muscleProfileIdPattern = /^muscle-profile:([a-z0-9]+(?:-[a-z0-9]+)*)(?::([a-z0-9]+(?:-[a-z0-9]+)*))?(?::([a-z0-9]+(?:-[a-z0-9]+)*))?$/

export function isMuscleSide(value: string): value is MuscleSide {
  return value === 'left' || value === 'right'
}

export function isMuscleGroupSlug(value: string): value is MuscleGroupSlug {
  return (EXPANDED_MUSCLE_GROUP_SLUGS as readonly string[]).includes(value)
}

export function isMuscleSlug(value: string): boolean {
  return slugPattern.test(value)
}

export function createMuscleId(groupSlug: string, side: MuscleLaterality, subdivisionSlug?: string): string {
  if (!isMuscleSlug(groupSlug)) throw new Error(`Invalid muscle group slug "${groupSlug}".`)
  if (!isMuscleSide(side) && side !== 'unpaired') throw new Error(`Invalid muscle side "${side}".`)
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
    side: match[3] as MuscleLaterality,
  }
}

export function createMuscleProfileId(groupSlug: string, side: MuscleLaterality, subdivisionSlug?: string): string {
  if (!isMuscleSlug(groupSlug)) throw new Error(`Invalid muscle group slug "${groupSlug}".`)
  if (!isMuscleSide(side) && side !== 'unpaired') throw new Error(`Invalid muscle side "${side}".`)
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
  if (third !== undefined && !isMuscleSide(second) && second !== 'unpaired') return undefined
  if (isMuscleSide(second) || second === 'unpaired') {
    return { groupSlug, side: second, subdivisionSlug: third }
  }
  return { groupSlug, subdivisionSlug: second }
}
