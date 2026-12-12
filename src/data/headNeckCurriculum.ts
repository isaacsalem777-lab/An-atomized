import { createAnatomyId, type AnatomyId } from './anatomyId'
import type { AnatomyReferenceClaimField, AnatomyStructure } from './anatomy'
import { getMuscleStructure } from './muscleAnatomy'

/**
 * Bot3 continuation registry for the single user-facing `head-neck-identification`
 * lesson. This file adds curriculum data only: it does not create AnatomyStructure
 * records, meshes, aliases-as-identities, routes, assessments, or completion logic.
 *
 * At the binding base (2325f91) only 107 of the 220 required IDs had reviewed
 * runtime muscle records. Bot7 7b1228f reconciles 22 named subdivisions into the
 * singular curriculum registry and adopts Bot1.2 ee6b70c's anatomy-only unpaired
 * transversus menti classification (240 IDs total); unresolved IDs remain non-playable.
 * No anatomy fact is inferred from an ID slug or from a nearby muscle.
 */

export type HeadNeckConceptSection = {
  readonly id: string
  readonly title: string
  readonly body: readonly string[]
  readonly sourceIds: readonly string[]
}

export type HeadNeckLessonContent = {
  readonly lessonId: string
  readonly chapterId: 2
  readonly objectives: readonly string[]
  readonly conceptSections: readonly HeadNeckConceptSection[]
  readonly structureIds: readonly AnatomyId[]
  readonly practicePrompt: string
  readonly challengeType: 'identification'
}

export type HeadNeckSource = {
  readonly id: string
  readonly nativeId: string
  readonly register: 'HEAD-NECK-RUNTIME-ANCHOR'
  readonly title: string
  readonly url: string
  readonly publisher: string
  readonly supports: readonly AnatomyReferenceClaimField[]
}

export type HeadNeckSourcedFact = {
  readonly id: string
  readonly title: string
  readonly body: string
  readonly sourceIds: readonly string[]
  readonly unresolved: boolean
}

export type HeadNeckStructureContent = {
  readonly canonicalId: AnatomyId
  readonly sortPosition: number
  readonly integrationStatus: 'integrated' | 'unresolved'
  readonly displayName: string
  /** Runtime answer name. Null until a reviewed record exists; never inferred from the ID. */
  readonly canonicalAnswer: string | null
  /** Answer aliases only; they are not identities and never appear in structureIds. */
  readonly answerAliases: readonly string[]
  readonly laterality: AnatomyStructure['laterality'] | null
  readonly subdivision: string | null
  readonly parentId: AnatomyId | null
  readonly ta2Id: string | null
  readonly fmaId: string | null
  readonly facts: readonly HeadNeckSourcedFact[]
  readonly unresolvedFacts: readonly string[]
}

export type HeadNeckAppGuidance = {
  readonly lessonId: string
  readonly completionPrompt: string
  readonly persistenceNotes: readonly string[]
}

export const HEAD_NECK_LESSON_ID = 'head-neck-identification'
export const HEAD_NECK_REQUIRED_COUNT = 240

/**
 * Exact `workers.bot3.targetIds` from head-neck-assignments.json at the binding
 * continuation base. Order is authoritative and is reused as `sortPosition`.
 */
const REQUIRED_TARGET_ID_VALUES = [
  'anatomy:muscle:occipitofrontalis:left',
  'anatomy:muscle:occipitofrontalis:right',
  'anatomy:muscle:orbicularis-oculi:left',
  'anatomy:muscle:orbicularis-oculi:right',
  'anatomy:muscle:orbicularis-oris:unpaired',
  'anatomy:muscle:corrugator-supercilii:left',
  'anatomy:muscle:corrugator-supercilii:right',
  'anatomy:muscle:nasalis:left',
  'anatomy:muscle:nasalis:right',
  'anatomy:muscle:levator-labii-superioris:left',
  'anatomy:muscle:levator-labii-superioris:right',
  'anatomy:muscle:depressor-anguli-oris:left',
  'anatomy:muscle:depressor-anguli-oris:right',
  'anatomy:muscle:zygomaticus-major:left',
  'anatomy:muscle:zygomaticus-major:right',
  'anatomy:muscle:buccinator:left',
  'anatomy:muscle:buccinator:right',
  'anatomy:muscle:risorius:left',
  'anatomy:muscle:risorius:right',
  'anatomy:muscle:mentalis:left',
  'anatomy:muscle:mentalis:right',
  'anatomy:muscle:platysma:left',
  'anatomy:muscle:platysma:right',
  'anatomy:muscle:superior-rectus:left',
  'anatomy:muscle:superior-rectus:right',
  'anatomy:muscle:inferior-rectus:left',
  'anatomy:muscle:inferior-rectus:right',
  'anatomy:muscle:lateral-rectus:left',
  'anatomy:muscle:lateral-rectus:right',
  'anatomy:muscle:medial-rectus:left',
  'anatomy:muscle:medial-rectus:right',
  'anatomy:muscle:superior-oblique:left',
  'anatomy:muscle:superior-oblique:right',
  'anatomy:muscle:inferior-oblique:left',
  'anatomy:muscle:inferior-oblique:right',
  'anatomy:muscle:levator-palpebrae-superioris:left',
  'anatomy:muscle:levator-palpebrae-superioris:right',
  'anatomy:muscle:masseter:left',
  'anatomy:muscle:masseter:right',
  'anatomy:muscle:temporalis:left',
  'anatomy:muscle:temporalis:right',
  'anatomy:muscle:medial-pterygoid:left',
  'anatomy:muscle:medial-pterygoid:right',
  'anatomy:muscle:lateral-pterygoid:left',
  'anatomy:muscle:lateral-pterygoid:right',
  'anatomy:muscle:genioglossus:left',
  'anatomy:muscle:genioglossus:right',
  'anatomy:muscle:styloglossus:left',
  'anatomy:muscle:styloglossus:right',
  'anatomy:muscle:hyoglossus:left',
  'anatomy:muscle:hyoglossus:right',
  'anatomy:muscle:palatoglossus:left',
  'anatomy:muscle:palatoglossus:right',
  'anatomy:muscle:sternocleidomastoid:left',
  'anatomy:muscle:sternocleidomastoid:right',
  'anatomy:muscle:digastric:left',
  'anatomy:muscle:digastric:right',
  'anatomy:muscle:stylohyoid:left',
  'anatomy:muscle:stylohyoid:right',
  'anatomy:muscle:mylohyoid:left',
  'anatomy:muscle:mylohyoid:right',
  'anatomy:muscle:geniohyoid:left',
  'anatomy:muscle:geniohyoid:right',
  'anatomy:muscle:sternohyoid:left',
  'anatomy:muscle:sternohyoid:right',
  'anatomy:muscle:sternothyroid:left',
  'anatomy:muscle:sternothyroid:right',
  'anatomy:muscle:thyrohyoid:left',
  'anatomy:muscle:thyrohyoid:right',
  'anatomy:muscle:omohyoid:left',
  'anatomy:muscle:omohyoid:right',
  'anatomy:muscle:anterior-scalene:left',
  'anatomy:muscle:anterior-scalene:right',
  'anatomy:muscle:middle-scalene:left',
  'anatomy:muscle:middle-scalene:right',
  'anatomy:muscle:posterior-scalene:left',
  'anatomy:muscle:posterior-scalene:right',
  'anatomy:muscle:splenius-capitis:left',
  'anatomy:muscle:splenius-capitis:right',
  'anatomy:muscle:splenius-cervicis:left',
  'anatomy:muscle:splenius-cervicis:right',
  'anatomy:muscle:semispinalis-capitis:left',
  'anatomy:muscle:semispinalis-capitis:right',
  'anatomy:muscle:longissimus-capitis:left',
  'anatomy:muscle:longissimus-capitis:right',
  'anatomy:muscle:longus-colli:left',
  'anatomy:muscle:longus-colli:right',
  'anatomy:muscle:longus-capitis:left',
  'anatomy:muscle:longus-capitis:right',
  'anatomy:muscle:rectus-capitis-anterior:left',
  'anatomy:muscle:rectus-capitis-anterior:right',
  'anatomy:muscle:rectus-capitis-lateralis:left',
  'anatomy:muscle:rectus-capitis-lateralis:right',
  'anatomy:muscle:scalenus-minimus:left',
  'anatomy:muscle:scalenus-minimus:right',
  'anatomy:muscle:levator-glandulae-thyroideae:unpaired',
  'anatomy:muscle:rectus-capitis-posterior-major:left',
  'anatomy:muscle:rectus-capitis-posterior-major:right',
  'anatomy:muscle:rectus-capitis-posterior-minor:left',
  'anatomy:muscle:rectus-capitis-posterior-minor:right',
  'anatomy:muscle:obliquus-capitis-superior:left',
  'anatomy:muscle:obliquus-capitis-superior:right',
  'anatomy:muscle:obliquus-capitis-inferior:left',
  'anatomy:muscle:obliquus-capitis-inferior:right',
  'anatomy:muscle:auricularis-anterior:left',
  'anatomy:muscle:auricularis-anterior:right',
  'anatomy:muscle:auricularis-superior:left',
  'anatomy:muscle:auricularis-superior:right',
  'anatomy:muscle:auricularis-posterior:left',
  'anatomy:muscle:auricularis-posterior:right',
  'anatomy:muscle:helicis-major:left',
  'anatomy:muscle:helicis-major:right',
  'anatomy:muscle:helicis-minor:left',
  'anatomy:muscle:helicis-minor:right',
  'anatomy:muscle:tragicus:left',
  'anatomy:muscle:tragicus:right',
  'anatomy:muscle:muscle-of-terminal-notch-of-auricle:left',
  'anatomy:muscle:muscle-of-terminal-notch-of-auricle:right',
  'anatomy:muscle:pyramidal-muscle-of-auricle:left',
  'anatomy:muscle:pyramidal-muscle-of-auricle:right',
  'anatomy:muscle:antitragicus:left',
  'anatomy:muscle:antitragicus:right',
  'anatomy:muscle:transverse-muscle-of-auricle:left',
  'anatomy:muscle:transverse-muscle-of-auricle:right',
  'anatomy:muscle:oblique-muscle-of-auricle:left',
  'anatomy:muscle:oblique-muscle-of-auricle:right',
  'anatomy:muscle:tensor-tympani:left',
  'anatomy:muscle:tensor-tympani:right',
  'anatomy:muscle:stapedius:left',
  'anatomy:muscle:stapedius:right',
  'anatomy:muscle:procerus:left',
  'anatomy:muscle:procerus:right',
  'anatomy:muscle:depressor-septi-nasi:left',
  'anatomy:muscle:depressor-septi-nasi:right',
  'anatomy:muscle:depressor-supercilii:left',
  'anatomy:muscle:depressor-supercilii:right',
  'anatomy:muscle:transversus-menti:unpaired',
  'anatomy:muscle:zygomaticus-minor:left',
  'anatomy:muscle:zygomaticus-minor:right',
  'anatomy:muscle:levator-labii-superioris-alaeque-nasi:left',
  'anatomy:muscle:levator-labii-superioris-alaeque-nasi:right',
  'anatomy:muscle:depressor-labii-inferioris:left',
  'anatomy:muscle:depressor-labii-inferioris:right',
  'anatomy:muscle:levator-anguli-oris:left',
  'anatomy:muscle:levator-anguli-oris:right',
  'anatomy:muscle:superior-longitudinal-muscle-of-tongue:left',
  'anatomy:muscle:superior-longitudinal-muscle-of-tongue:right',
  'anatomy:muscle:inferior-longitudinal-muscle-of-tongue:left',
  'anatomy:muscle:inferior-longitudinal-muscle-of-tongue:right',
  'anatomy:muscle:transverse-muscle-of-tongue:left',
  'anatomy:muscle:transverse-muscle-of-tongue:right',
  'anatomy:muscle:vertical-muscle-of-tongue:left',
  'anatomy:muscle:vertical-muscle-of-tongue:right',
  'anatomy:muscle:levator-veli-palatini:left',
  'anatomy:muscle:levator-veli-palatini:right',
  'anatomy:muscle:tensor-veli-palatini:left',
  'anatomy:muscle:tensor-veli-palatini:right',
  'anatomy:muscle:uvular-muscle:left',
  'anatomy:muscle:uvular-muscle:right',
  'anatomy:muscle:palatopharyngeus:left',
  'anatomy:muscle:palatopharyngeus:right',
  'anatomy:muscle:superior-pharyngeal-constrictor:left',
  'anatomy:muscle:superior-pharyngeal-constrictor:right',
  'anatomy:muscle:middle-pharyngeal-constrictor:left',
  'anatomy:muscle:middle-pharyngeal-constrictor:right',
  'anatomy:muscle:inferior-pharyngeal-constrictor:left',
  'anatomy:muscle:inferior-pharyngeal-constrictor:right',
  'anatomy:muscle:stylopharyngeus:left',
  'anatomy:muscle:stylopharyngeus:right',
  'anatomy:muscle:salpingopharyngeus:left',
  'anatomy:muscle:salpingopharyngeus:right',
  'anatomy:muscle:cricothyroid:left',
  'anatomy:muscle:cricothyroid:right',
  'anatomy:muscle:posterior-cricoarytenoid:left',
  'anatomy:muscle:posterior-cricoarytenoid:right',
  'anatomy:muscle:ceratocricoid:left',
  'anatomy:muscle:ceratocricoid:right',
  'anatomy:muscle:lateral-cricoarytenoid:left',
  'anatomy:muscle:lateral-cricoarytenoid:right',
  'anatomy:muscle:thyroarytenoid:left',
  'anatomy:muscle:thyroarytenoid:right',
  'anatomy:muscle:oblique-arytenoid:left',
  'anatomy:muscle:oblique-arytenoid:right',
  'anatomy:muscle:transverse-arytenoid:unpaired',
  'anatomy:muscle:transversus-nuchae:left',
  'anatomy:muscle:transversus-nuchae:right',
  'anatomy:muscle:levator-scapulae:left',
  'anatomy:muscle:levator-scapulae:right',
  'anatomy:muscle:iliocostalis-cervicis:left',
  'anatomy:muscle:iliocostalis-cervicis:right',
  'anatomy:muscle:longissimus-cervicis:left',
  'anatomy:muscle:longissimus-cervicis:right',
  'anatomy:muscle:spinalis-capitis:left',
  'anatomy:muscle:spinalis-capitis:right',
  'anatomy:muscle:spinalis-cervicis:left',
  'anatomy:muscle:spinalis-cervicis:right',
  'anatomy:muscle:semispinalis-cervicis:left',
  'anatomy:muscle:semispinalis-cervicis:right',
  'anatomy:muscle:lateral-pterygoid:superior:left',
  'anatomy:muscle:lateral-pterygoid:superior:right',
  'anatomy:muscle:lateral-pterygoid:inferior:left',
  'anatomy:muscle:lateral-pterygoid:inferior:right',
  'anatomy:muscle:medial-pterygoid:deep:left',
  'anatomy:muscle:medial-pterygoid:deep:right',
  'anatomy:muscle:medial-pterygoid:superficial:left',
  'anatomy:muscle:medial-pterygoid:superficial:right',
  'anatomy:muscle:sternocleidomastoid:sternal:left',
  'anatomy:muscle:sternocleidomastoid:sternal:right',
  'anatomy:muscle:sternocleidomastoid:clavicular:left',
  'anatomy:muscle:sternocleidomastoid:clavicular:right',
  'anatomy:muscle:masseter:superficial:left',
  'anatomy:muscle:masseter:superficial:right',
  'anatomy:muscle:masseter:deep:left',
  'anatomy:muscle:masseter:deep:right',
  'anatomy:muscle:orbicularis-oculi:orbital:left',
  'anatomy:muscle:orbicularis-oculi:orbital:right',
  'anatomy:muscle:orbicularis-oculi:palpebral:left',
  'anatomy:muscle:orbicularis-oculi:palpebral:right',
  // Bot7 7b1228f: named subdivisions are curriculum targets even when geometry is absent.
  'anatomy:muscle:orbicularis-oculi:ciliary:left',
  'anatomy:muscle:orbicularis-oculi:ciliary:right',
  'anatomy:muscle:orbicularis-oculi:deep-palpebral:left',
  'anatomy:muscle:orbicularis-oculi:deep-palpebral:right',
  'anatomy:muscle:orbicularis-oris:marginal:unpaired',
  'anatomy:muscle:orbicularis-oris:labial:unpaired',
  'anatomy:muscle:nasalis:transverse:left',
  'anatomy:muscle:nasalis:transverse:right',
  'anatomy:muscle:nasalis:alar:left',
  'anatomy:muscle:nasalis:alar:right',
  'anatomy:muscle:occipitofrontalis:frontal:left',
  'anatomy:muscle:occipitofrontalis:frontal:right',
  'anatomy:muscle:occipitofrontalis:occipital:left',
  'anatomy:muscle:occipitofrontalis:occipital:right',
  'anatomy:muscle:digastric:anterior:left',
  'anatomy:muscle:digastric:anterior:right',
  'anatomy:muscle:digastric:posterior:left',
  'anatomy:muscle:digastric:posterior:right',
  'anatomy:muscle:omohyoid:superior:left',
  'anatomy:muscle:omohyoid:superior:right',
  'anatomy:muscle:omohyoid:inferior:left',
  'anatomy:muscle:omohyoid:inferior:right',
] as const

export const HEAD_NECK_REQUIRED_IDS: readonly AnatomyId[] =
  REQUIRED_TARGET_ID_VALUES.map(value => createAnatomyId(value))

/**
 * Bot1.2 ee6b70c retired the two transversus menti side rows and designated
 * them progress-migration aliases only. They are never curriculum targets,
 * runtime identities, quiz targets or mesh bindings.
 */
export const HEAD_NECK_LEGACY_ID_ALIASES: Readonly<Record<string, AnatomyId>> = Object.freeze({
  'anatomy:muscle:transversus-menti:left': createAnatomyId('anatomy:muscle:transversus-menti:unpaired'),
  'anatomy:muscle:transversus-menti:right': createAnatomyId('anatomy:muscle:transversus-menti:unpaired'),
})

function compareStrings(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0
}

function unique<T>(values: readonly T[]): readonly T[] {
  return [...new Set(values)]
}

function referenceKey(reference: {
  readonly url: string
  readonly title: string
  readonly publisher: string
}): string {
  return `${reference.url}\u0000${reference.title}\u0000${reference.publisher}`
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'source'
}

/** Deterministic 32-bit FNV-1a; avoids a runtime crypto dependency in browser bundles. */
function stableHash(value: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

type ReferenceWithSupport = {
  readonly url: string
  readonly title: string
  readonly publisher: string
  readonly supports: readonly AnatomyReferenceClaimField[]
}

const sourceMap = new Map<string, HeadNeckSource>()
for (const id of HEAD_NECK_REQUIRED_IDS) {
  const structure = getMuscleStructure(id)
  for (const reference of structure?.references ?? []) {
    if (reference.reviewStatus !== 'reviewed' || !reference.url.startsWith('https://')) continue
    const key = referenceKey(reference)
    const existing = sourceMap.get(key)
    if (existing) {
      sourceMap.set(key, {
        ...existing,
        supports: unique([...existing.supports, ...reference.supports]),
      })
      continue
    }
    const digest = stableHash(key)
    sourceMap.set(key, {
      id: `HN-${slugify(reference.title)}-${digest}`,
      nativeId: digest,
      register: 'HEAD-NECK-RUNTIME-ANCHOR',
      title: reference.title,
      url: reference.url,
      publisher: reference.publisher,
      supports: unique([...reference.supports]),
    })
  }
}

export const HEAD_NECK_SOURCES: readonly HeadNeckSource[] =
  [...sourceMap.values()].sort((left, right) => compareStrings(left.id, right.id))

const sourceIdByKey = new Map(
  [...sourceMap.entries()].map(([key, source]) => [key, source.id] as const),
)

function reviewedReferences(structure: AnatomyStructure): readonly ReferenceWithSupport[] {
  return structure.references?.filter(reference =>
    reference.reviewStatus === 'reviewed' && reference.url.startsWith('https://')) ?? []
}

function sourceIdsForClaims(
  structure: AnatomyStructure,
  claims: readonly AnatomyReferenceClaimField[],
): readonly string[] {
  return unique(reviewedReferences(structure)
    .filter(reference => reference.supports.some(support => claims.includes(support)))
    .map(reference => sourceIdByKey.get(referenceKey(reference)))
    .filter((id): id is string => Boolean(id)))
}

function fmaIdFor(structure: AnatomyStructure): string | null {
  const value = structure.externalIds?.find(external => external.system.toUpperCase() === 'FMA')?.identifier
  if (!value) return null
  return /^fma\s*:?/i.test(value) ? `FMA:${value.replace(/^fma\s*:?/i, '')}` : value
}

function ta2IdFor(structure: AnatomyStructure): string | null {
  for (const reference of reviewedReferences(structure)) {
    const match = /TA2\s*[·:-]\s*(\d+)/i.exec(reference.title)
    if (match) return match[1]
  }
  return null
}

function subdivisionFor(structure: AnatomyStructure): string | null {
  return structure.subdivisionRole ?? null
}

function displayNameFor(structure: AnatomyStructure): string {
  const side = structure.laterality === 'left' || structure.laterality === 'right'
    ? `${structure.laterality === 'left' ? 'Left' : 'Right'} `
    : ''
  return `${side}${structure.name}`
}

type FactDefinition = {
  readonly id: string
  readonly title: string
  readonly claims: readonly AnatomyReferenceClaimField[]
  readonly value: (structure: AnatomyStructure) => string | undefined
}

const FACT_DEFINITIONS: readonly FactDefinition[] = [
  {
    id: 'identity',
    title: 'Identity',
    claims: [
      'location', 'origin', 'insertion', 'action', 'innervation',
      'relationship', 'subdivision', 'function',
    ],
    value: structure => `The reviewed canonical label for this target is ${structure.name}.`,
  },
  {
    id: 'location',
    title: 'Location',
    claims: ['location'],
    value: structure => structure.location?.trim(),
  },
  {
    id: 'origin',
    title: 'Origin',
    claims: ['origin'],
    value: structure => structure.origin?.trim(),
  },
  {
    id: 'insertion',
    title: 'Insertion',
    claims: ['insertion'],
    value: structure => structure.insertion?.trim(),
  },
  {
    id: 'action',
    title: 'Action',
    claims: ['action'],
    value: structure => unique([
      ...(structure.actions?.primary ?? []),
      ...(structure.actions?.secondary ?? []),
    ].map(value => value.trim()).filter(Boolean)).join('; ') || undefined,
  },
  {
    id: 'innervation',
    title: 'Innervation',
    claims: ['innervation'],
    value: structure => structure.innervation?.trim(),
  },
]

type ScopeStructureMetadata = {
  readonly displayName: string
  readonly laterality: AnatomyStructure['laterality']
  readonly subdivision: string
  readonly parentId: string
  readonly ta2Id: string | null
  readonly fmaId: string | null
}

/**
 * Curriculum-only metadata for anatomically legitimate named subdivisions.
 * These records are not AnatomyStructure registrations: they add no mesh,
 * alias-as-identity, answer key, assessment item or completion behavior.
 * FMA entries marked generic in the Bot7 evidence package apply to the
 * bilateral/unpaired term rather than to a verified side instance.
 */
const SCOPE_STRUCTURE_METADATA: Readonly<Record<string, ScopeStructureMetadata>> = {
  'anatomy:muscle:orbicularis-oculi:ciliary:left': {
    displayName: 'Ciliary bundle of orbicularis oculi',
    laterality: 'left',
    subdivision: 'ciliary',
    parentId: 'anatomy:muscle:orbicularis-oculi:palpebral:left',
    ta2Id: '2068',
    fmaId: 'FMA:59422',
  },
  'anatomy:muscle:orbicularis-oculi:ciliary:right': {
    displayName: 'Ciliary bundle of orbicularis oculi',
    laterality: 'right',
    subdivision: 'ciliary',
    parentId: 'anatomy:muscle:orbicularis-oculi:palpebral:right',
    ta2Id: '2068',
    fmaId: 'FMA:59421',
  },
  'anatomy:muscle:orbicularis-oculi:deep-palpebral:left': {
    displayName: 'Deep palpebral part of orbicularis oculi',
    laterality: 'left',
    subdivision: 'deep-palpebral',
    parentId: 'anatomy:muscle:orbicularis-oculi:palpebral:left',
    ta2Id: '2069',
    fmaId: 'FMA:59420',
  },
  'anatomy:muscle:orbicularis-oculi:deep-palpebral:right': {
    displayName: 'Deep palpebral part of orbicularis oculi',
    laterality: 'right',
    subdivision: 'deep-palpebral',
    parentId: 'anatomy:muscle:orbicularis-oculi:palpebral:right',
    ta2Id: '2069',
    fmaId: 'FMA:59420',
  },
  'anatomy:muscle:orbicularis-oris:marginal:unpaired': {
    displayName: 'Marginal part of orbicularis oris',
    laterality: 'unpaired',
    subdivision: 'marginal',
    parentId: 'anatomy:muscle:orbicularis-oris:unpaired',
    ta2Id: '2074',
    fmaId: 'FMA:276073',
  },
  'anatomy:muscle:orbicularis-oris:labial:unpaired': {
    displayName: 'Labial part of orbicularis oris',
    laterality: 'unpaired',
    subdivision: 'labial',
    parentId: 'anatomy:muscle:orbicularis-oris:unpaired',
    ta2Id: '2075',
    fmaId: 'FMA:323230',
  },
  'anatomy:muscle:nasalis:transverse:left': {
    displayName: 'Transverse part of nasalis',
    laterality: 'left',
    subdivision: 'transverse',
    parentId: 'anatomy:muscle:nasalis:left',
    ta2Id: '2063',
    fmaId: 'FMA:55613',
  },
  'anatomy:muscle:nasalis:transverse:right': {
    displayName: 'Transverse part of nasalis',
    laterality: 'right',
    subdivision: 'transverse',
    parentId: 'anatomy:muscle:nasalis:right',
    ta2Id: '2063',
    fmaId: 'FMA:55612',
  },
  'anatomy:muscle:nasalis:alar:left': {
    displayName: 'Alar part of nasalis',
    laterality: 'left',
    subdivision: 'alar',
    parentId: 'anatomy:muscle:nasalis:left',
    ta2Id: '2064',
    fmaId: null,
  },
  'anatomy:muscle:nasalis:alar:right': {
    displayName: 'Alar part of nasalis',
    laterality: 'right',
    subdivision: 'alar',
    parentId: 'anatomy:muscle:nasalis:right',
    ta2Id: '2064',
    fmaId: null,
  },
  'anatomy:muscle:occipitofrontalis:frontal:left': {
    displayName: 'Frontal belly of occipitofrontalis',
    laterality: 'left',
    subdivision: 'frontal',
    parentId: 'anatomy:muscle:occipitofrontalis:left',
    ta2Id: null,
    fmaId: 'FMA:46760',
  },
  'anatomy:muscle:occipitofrontalis:frontal:right': {
    displayName: 'Frontal belly of occipitofrontalis',
    laterality: 'right',
    subdivision: 'frontal',
    parentId: 'anatomy:muscle:occipitofrontalis:right',
    ta2Id: null,
    fmaId: 'FMA:46759',
  },
  'anatomy:muscle:occipitofrontalis:occipital:left': {
    displayName: 'Occipital belly of occipitofrontalis',
    laterality: 'left',
    subdivision: 'occipital',
    parentId: 'anatomy:muscle:occipitofrontalis:left',
    ta2Id: null,
    fmaId: 'FMA:46762',
  },
  'anatomy:muscle:occipitofrontalis:occipital:right': {
    displayName: 'Occipital belly of occipitofrontalis',
    laterality: 'right',
    subdivision: 'occipital',
    parentId: 'anatomy:muscle:occipitofrontalis:right',
    ta2Id: null,
    fmaId: 'FMA:46761',
  },
  'anatomy:muscle:digastric:anterior:left': {
    displayName: 'Anterior belly of digastric',
    laterality: 'left',
    subdivision: 'anterior',
    parentId: 'anatomy:muscle:digastric:left',
    ta2Id: '2161',
    fmaId: null,
  },
  'anatomy:muscle:digastric:anterior:right': {
    displayName: 'Anterior belly of digastric',
    laterality: 'right',
    subdivision: 'anterior',
    parentId: 'anatomy:muscle:digastric:right',
    ta2Id: '2161',
    fmaId: null,
  },
  'anatomy:muscle:digastric:posterior:left': {
    displayName: 'Posterior belly of digastric',
    laterality: 'left',
    subdivision: 'posterior',
    parentId: 'anatomy:muscle:digastric:left',
    ta2Id: '2163',
    fmaId: null,
  },
  'anatomy:muscle:digastric:posterior:right': {
    displayName: 'Posterior belly of digastric',
    laterality: 'right',
    subdivision: 'posterior',
    parentId: 'anatomy:muscle:digastric:right',
    ta2Id: '2163',
    fmaId: null,
  },
  'anatomy:muscle:omohyoid:superior:left': {
    displayName: 'Superior belly of omohyoid',
    laterality: 'left',
    subdivision: 'superior',
    parentId: 'anatomy:muscle:omohyoid:left',
    ta2Id: '2170',
    fmaId: null,
  },
  'anatomy:muscle:omohyoid:superior:right': {
    displayName: 'Superior belly of omohyoid',
    laterality: 'right',
    subdivision: 'superior',
    parentId: 'anatomy:muscle:omohyoid:right',
    ta2Id: '2170',
    fmaId: null,
  },
  'anatomy:muscle:omohyoid:inferior:left': {
    displayName: 'Inferior belly of omohyoid',
    laterality: 'left',
    subdivision: 'inferior',
    parentId: 'anatomy:muscle:omohyoid:left',
    ta2Id: '2172',
    fmaId: null,
  },
  'anatomy:muscle:omohyoid:inferior:right': {
    displayName: 'Inferior belly of omohyoid',
    laterality: 'right',
    subdivision: 'inferior',
    parentId: 'anatomy:muscle:omohyoid:right',
    ta2Id: '2172',
    fmaId: null,
  },
}
function unresolvedFact(definition: FactDefinition): HeadNeckSourcedFact {
  return {
    id: definition.id,
    title: definition.title,
    body: `Unresolved: no reviewed runtime ${definition.id} fact is available for this ID at the continuation base.`,
    sourceIds: [],
    unresolved: true,
  }
}

function buildStructureContent(
  id: AnatomyId,
  sortPosition: number,
): HeadNeckStructureContent {
  const structure = getMuscleStructure(id)
  if (!structure) {
    const scope = SCOPE_STRUCTURE_METADATA[id]
    return {
      canonicalId: id,
      sortPosition,
      integrationStatus: 'unresolved',
      displayName: scope?.displayName ?? 'Unresolved head and neck target',
      canonicalAnswer: null,
      answerAliases: [],
      laterality: scope?.laterality ?? null,
      subdivision: scope?.subdivision ?? null,
      parentId: scope ? createAnatomyId(scope.parentId) : null,
      ta2Id: scope?.ta2Id ?? null,
      fmaId: scope?.fmaId ?? null,
      facts: FACT_DEFINITIONS.map(unresolvedFact),
      unresolvedFacts: FACT_DEFINITIONS.map(definition => definition.id),
    }

  }

  const facts = FACT_DEFINITIONS.map((definition) => {
    const value = definition.value(structure)
    const sourceIds = sourceIdsForClaims(structure, definition.claims)
    if (!value || sourceIds.length === 0) return unresolvedFact(definition)
    return {
      id: definition.id,
      title: definition.title,
      body: value,
      sourceIds,
      unresolved: false,
    }
  })
  const unresolvedFacts = facts.filter(fact => fact.unresolved).map(fact => fact.id)

  return {
    canonicalId: id,
    sortPosition,
    integrationStatus: unresolvedFacts.length === 0 ? 'integrated' : 'unresolved',
    displayName: displayNameFor(structure),
    canonicalAnswer: structure.name,
    answerAliases: unique([...(structure.aliases ?? [])].filter(alias => alias.trim())),
    laterality: structure.laterality,
    subdivision: subdivisionFor(structure),
    parentId: structure.parentId ?? null,
    ta2Id: ta2IdFor(structure),
    fmaId: fmaIdFor(structure),
    facts,
    unresolvedFacts,
  }
}

export const HEAD_NECK_STRUCTURES: readonly HeadNeckStructureContent[] =
  HEAD_NECK_REQUIRED_IDS.map((id, index) => buildStructureContent(id, index))

export const HEAD_NECK_INTEGRATED_IDS: readonly AnatomyId[] =
  HEAD_NECK_STRUCTURES
    .filter(content => content.integrationStatus === 'integrated')
    .map(content => content.canonicalId)

export const HEAD_NECK_UNRESOLVED_IDS: readonly AnatomyId[] =
  HEAD_NECK_STRUCTURES
    .filter(content => content.integrationStatus === 'unresolved')
    .map(content => content.canonicalId)

const NOMENCLATURE_SOURCE_IDS: readonly string[] = HEAD_NECK_SOURCES
  .filter(source => source.supports.some(claim => claim === 'relationship' || claim === 'subdivision'))
  .map(source => source.id)

const ANATOMY_CLAIM_SOURCE_IDS: readonly string[] = HEAD_NECK_SOURCES
  .filter(source => source.supports.some(claim =>
    claim === 'location' || claim === 'origin' || claim === 'insertion'
    || claim === 'action' || claim === 'innervation'))
  .map(source => source.id)

const HEAD_NECK_CONCEPT_SECTIONS: readonly HeadNeckConceptSection[] = [
  {
    id: 'head-neck-nomenclature',
    title: 'Head and neck nomenclature',
    body: [
      'The reviewed inventory distinguishes left instances, right instances, unpaired midline identities, and recognized heads or parts of a whole muscle.',
    ],
    sourceIds: NOMENCLATURE_SOURCE_IDS,
  },
  {
    id: 'head-neck-attachment-and-action-evidence',
    title: 'Attachment, action, and innervation evidence',
    body: [
      'Integrated head and neck target records attach location, origin, insertion, action, and innervation claims to reviewed anatomy references.',
    ],
    sourceIds: ANATOMY_CLAIM_SOURCE_IDS,
  },
]

export const HEAD_NECK_PERSISTENCE_NOTES: readonly string[] = [
  'Direct identification remains the only assessment; this registry adds no advanced assessment.',
  'Incorrect answers keep the generic “Not quite. Try again.” feedback and never reveal target-specific anatomy.',
  'Answers are keyed by canonical ID, while aliases remain answer aliases and never create identities.',
  'Exit and resume use the exact saved position in the 220-ID order; no reordering occurs when curriculum expands.',
  'Earned results for already identified IDs are preserved when later batches add facts or geometry.',
  'Unidentified anatomy earns no completion, and a completed lesson emits no duplicate completion event.',
]

export const HEAD_NECK_APP_GUIDANCE: readonly HeadNeckAppGuidance[] = [{
  lessonId: HEAD_NECK_LESSON_ID,
  completionPrompt: 'Head and neck identification practice is complete for the currently verified targets.',
  persistenceNotes: HEAD_NECK_PERSISTENCE_NOTES,
}]

export const HEAD_NECK_LESSONS: readonly HeadNeckLessonContent[] = [{
  lessonId: HEAD_NECK_LESSON_ID,
  chapterId: 2,
  objectives: [
    'Identify each required head and neck target by its canonical ID and reviewed runtime name, including left, right, and unpaired distinctions.',
    'Distinguish whole muscles from required recognized heads and parts without making aliases into identities.',
    'Use only reviewed location, origin, insertion, action, and innervation facts after a correct identification.',
    'Recognize unresolved targets explicitly and do not infer anatomy facts from IDs or adjacent muscles.',
  ],
  conceptSections: HEAD_NECK_CONCEPT_SECTIONS,
  structureIds: HEAD_NECK_REQUIRED_IDS,
  practicePrompt: 'Identify the highlighted head or neck target. After a correct answer, review its sourced facts; an incorrect answer receives the same generic retry prompt and reveals no target-specific answer.',
  challengeType: 'identification',
}]

export const HEAD_NECK_LESSONS_BY_ID: Readonly<Record<string, HeadNeckLessonContent>> =
  Object.fromEntries(HEAD_NECK_LESSONS.map(lesson => [lesson.lessonId, lesson]))

export function getHeadNeckLessonContent(lessonId: string): HeadNeckLessonContent | undefined {
  return HEAD_NECK_LESSONS_BY_ID[lessonId]
}

const headNeckStructuresById: ReadonlyMap<AnatomyId, HeadNeckStructureContent> =
  new Map(HEAD_NECK_STRUCTURES.map(content => [content.canonicalId, content]))

export function getHeadNeckStructureContent(id: string): HeadNeckStructureContent | undefined {
  return headNeckStructuresById.get(id as AnatomyId)
}

export function getHeadNeckSource(id: string): HeadNeckSource | undefined {
  return HEAD_NECK_SOURCES.find(source => source.id === id)
}

export function getHeadNeckAnswerAliases(id: string): readonly string[] {
  return getHeadNeckStructureContent(id)?.answerAliases ?? []
}
