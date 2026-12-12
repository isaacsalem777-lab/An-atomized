import skeletonStructures from './skeleton-structures.json' with { type: 'json' }
import { createMuscleId, isMuscleGroupSlug, parseMuscleId, parseMuscleProfileId } from './muscleIds'
import { muscleStructures } from './muscleAnatomy'

import { createAnatomyId, type AnatomyId } from './anatomyId'

export { createAnatomyId, type AnatomyId } from './anatomyId'
export type Laterality = 'left' | 'right' | 'midline' | 'unpaired'
export type MeshFormat = 'obj' | 'glb' | 'gltf' | 'fbx'

export const anatomyIds = {
  frontalBone: createAnatomyId('anatomy:bone:frontal'),
  leftZygomaticBone: createAnatomyId('anatomy:bone:zygomatic:left'),
  rightZygomaticBone: createAnatomyId('anatomy:bone:zygomatic:right'),
  leftMaxilla: createAnatomyId('anatomy:bone:maxilla:left'),
  rightMaxilla: createAnatomyId('anatomy:bone:maxilla:right'),
  mandible: createAnatomyId('anatomy:bone:mandible'),
} as const

export type ExternalIdentifier = {
  readonly system: string
  readonly identifier: string
}

export type MeshAssociation = {
  readonly id: string
  readonly source: string
  readonly sourceMeshId: string
  readonly format: MeshFormat
  readonly url: string
  /** Bot2 GLB node to resolve with getObjectByName; skeleton OBJ associations omit this. */
  readonly nodePath?: string
  /** Per-mesh content hash from the Bot2 runtime manifest. */
  readonly sha256?: string
  /** manifest.runtime.sha256; pair with url as the viewer cache key. */
  readonly runtimeSha256?: string
}

export type AnatomyRelationship = {
  readonly type: string
  readonly targetId: AnatomyId
}

export type AnatomyReferenceClaimField =
  | 'location'
  | 'function'
  | 'origin'
  | 'insertion'
  | 'action'
  | 'innervation'
  | 'subdivision'
  | 'relationship'

export type AnatomyReference = {
  readonly id: string
  readonly title: string
  readonly publisher: string
  readonly url: string
  readonly supports: readonly AnatomyReferenceClaimField[]
  readonly reviewStatus: 'reviewed' | 'pending-review'
}

export type EducationalMetadata = {
  readonly difficulty?: string
  readonly learningObjectives?: readonly string[]
  readonly tags?: readonly string[]
}

export type AnatomyStructure = {
  readonly id: AnatomyId
  readonly name: string
  readonly sourceName?: string
  readonly system: string
  readonly region: string
  readonly subgroup?: string
  readonly laterality: Laterality
  readonly externalIds?: readonly ExternalIdentifier[]
  readonly meshAssociations: readonly MeshAssociation[]
  readonly description?: string
  readonly sourceNote?: string
  readonly location?: string
  readonly function?: string
  readonly references?: readonly AnatomyReference[]
  readonly relationships?: readonly AnatomyRelationship[]
  readonly educational?: EducationalMetadata

  // Bot1 M2 muscle extension. Skeletal records never set these fields.
  readonly aliases?: readonly string[]
  readonly parentId?: AnatomyId
  readonly subdivisionRole?: 'selectable-head' | 'selectable-part' | 'descriptive-region'
  readonly selectable?: boolean
  readonly descriptiveRegions?: readonly { readonly id: string; readonly label: string }[]
  readonly origin?: string
  readonly insertion?: string
  readonly actions?: {
    readonly primary: readonly string[]
    readonly secondary?: readonly string[]
  }
  readonly innervation?: string
  readonly visualProfileId?: string
  readonly assetReadiness?: 'planned' | 'available'
}

export type MeshAssociationRecord = {
  readonly structure: AnatomyStructure
  readonly association: MeshAssociation
}

export type AnatomyCatalog = {
  structuresById: ReadonlyMap<AnatomyId, AnatomyStructure>
  meshAssociationsById: ReadonlyMap<string, MeshAssociationRecord>
}

type SkeletonSourceStructure = {
  id: string
  fma: string
  name: string
  sourceName: string
  group: string
  subgroup?: string
  description: string
  note: string
}

const legacyAnatomyIds: Readonly<Record<string, AnatomyId>> = {
  FMA52734: anatomyIds.frontalBone,
  FMA52893: anatomyIds.leftZygomaticBone,
  FMA52892: anatomyIds.rightZygomaticBone,
  FMA53650: anatomyIds.leftMaxilla,
  FMA53649: anatomyIds.rightMaxilla,
  FMA52748: anatomyIds.mandible,
}

const skullReference = (id: string): AnatomyReference => ({
  id,
  title: 'Anatomy & Physiology 2e: 7.2 The Skull',
  publisher: 'OpenStax, Rice University',
  url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull',
  supports: ['location', 'function'],
  reviewStatus: 'reviewed',
})

const legacyReference: Readonly<Record<string, Pick<AnatomyStructure, 'location' | 'function' | 'references'>>> = {
  FMA52734: {
    location: 'Anterior skull, forming the forehead and the roof of the orbit.',
    function: 'Forms the floor of the anterior cranial cavity over the frontal lobes.',
    references: [skullReference('openstax-skull-frontal')],
  },
  FMA52788: {
    location: 'Right superior and lateral cranial vault; the paired parietal bones meet at the sagittal suture.',
    function: 'Forms the roof and upper right side of the cranial cavity, protecting the brain.',
    references: [skullReference('openstax-skull-parietal-right')],
  },
  FMA52789: {
    location: 'Left superior and lateral cranial vault; the paired parietal bones meet at the sagittal suture.',
    function: 'Forms the roof and upper left side of the cranial cavity, protecting the brain.',
    references: [skullReference('openstax-skull-parietal-left')],
  },
  FMA52738: {
    location: 'Right inferolateral skull, inferior to the right parietal bone.',
    function: 'Houses the middle and inner ear structures and forms the mandibular fossa of the temporomandibular joint.',
    references: [skullReference('openstax-skull-temporal-right')],
  },
  FMA52739: {
    location: 'Left inferolateral skull, inferior to the left parietal bone.',
    function: 'Houses the middle and inner ear structures and forms the mandibular fossa of the temporomandibular joint.',
    references: [skullReference('openstax-skull-temporal-left')],
  },
  FMA52735: {
    location: 'Posterior and inferior skull, forming the posterior cranial base.',
    function: 'Contains the foramen magnum for the spinal cord and articulates with the first cervical vertebra through the occipital condyles.',
    references: [skullReference('openstax-skull-occipital')],
  },
  FMA52736: {
    location: 'Central skull base between the cranial and facial bones.',
    function: 'Central bone of the cranial base with wing-like lesser wings; its sella turcica houses the pituitary gland.',
    references: [skullReference('openstax-skull-sphenoid')],
  },
  FMA52740: {
    location: 'Between the orbits, contributing to the nasal cavity and the anterior cranial floor.',
    function: 'Its cribriform plate transmits olfactory nerve fibers; it also forms part of the nasal septum and medial orbital wall.',
    references: [skullReference('openstax-skull-ethmoid')],
  },
  FMA52893: {
    location: 'Lateral face; the cheekbone forms part of the lateral wall of the orbit.',
    function: 'Its temporal process forms the anterior portion of the zygomatic arch.',
    references: [skullReference('openstax-skull-zygomatic-left')],
  },
  FMA52892: {
    location: 'Lateral face; the cheekbone forms part of the lateral wall of the orbit.',
    function: 'Its temporal process forms the anterior portion of the zygomatic arch.',
    references: [skullReference('openstax-skull-zygomatic-right')],
  },
  FMA53650: {
    location: 'Upper jaw, inferior to the orbit; contributes to the medial floor of the orbit and lateral base of the nose.',
    function: 'Supports the upper teeth and forms the anterior three-quarters of the hard palate.',
    references: [skullReference('openstax-skull-maxilla-left')],
  },
  FMA53649: {
    location: 'Upper jaw, inferior to the orbit; contributes to the medial floor of the orbit and lateral base of the nose.',
    function: 'Supports the upper teeth and forms the anterior three-quarters of the hard palate.',
    references: [skullReference('openstax-skull-maxilla-right')],
  },
  FMA52748: {
    location: 'Lower jaw; its condyle articulates with the temporal bone at the temporomandibular joint.',
    function: 'Supports the lower teeth and moves at the temporomandibular joint to open and close the mouth.',
    references: [skullReference('openstax-skull-mandible')],
  },
  FMA53647: {
    location: 'One of two small bones that articulate with each other to form the bony base (bridge) of the nose.',
    function: 'They also support the cartilages that form the lateral walls of the nose.',
    references: [skullReference('openstax-skull-nasal-right')],
  },
  FMA53648: {
    location: 'One of two small bones that articulate with each other to form the bony base (bridge) of the nose.',
    function: 'They also support the cartilages that form the lateral walls of the nose.',
    references: [skullReference('openstax-skull-nasal-left')],
  },
  FMA53645: {
    location: 'A small, rectangular bone forming the anterior, medial wall of the orbit.',
    function: 'Its lacrimal fossa and nasolacrimal canal conduct lacrimal fluid from the medial corner of the eye into the nasal cavity behind the inferior nasal concha.',
    references: [skullReference('openstax-skull-lacrimal-right')],
  },
  FMA53646: {
    location: 'A small, rectangular bone forming the anterior, medial wall of the orbit.',
    function: 'Its lacrimal fossa and nasolacrimal canal conduct lacrimal fluid from the medial corner of the eye into the nasal cavity behind the inferior nasal concha.',
    references: [skullReference('openstax-skull-lacrimal-left')],
  },
  FMA53655: {
    location: 'One of a pair of irregularly shaped bones that contribute small areas to the lateral walls of the nasal cavity and the medial wall of each orbit.',
    function: 'Its horizontal plate joins its counterpart at the midline to form the posterior quarter of the hard palate.',
    references: [skullReference('openstax-skull-palatine-right')],
  },
  FMA53656: {
    location: 'One of a pair of irregularly shaped bones that contribute small areas to the lateral walls of the nasal cavity and the medial wall of each orbit.',
    function: 'Its horizontal plate joins its counterpart at the midline to form the posterior quarter of the hard palate.',
    references: [skullReference('openstax-skull-palatine-left')],
  },
  FMA54737: {
    location: 'A curved bony plate projecting into the nasal cavity from the lower lateral wall.',
    function: 'As one of the nasal conchae, it contributes to the swirling of incoming air, which helps to warm and moisturize it.',
    references: [skullReference('openstax-skull-inferior-nasal-concha-right')],
  },
  FMA54738: {
    location: 'A curved bony plate projecting into the nasal cavity from the lower lateral wall.',
    function: 'As one of the nasal conchae, it contributes to the swirling of incoming air, which helps to warm and moisturize it.',
    references: [skullReference('openstax-skull-inferior-nasal-concha-left')],
  },
  FMA9710: {
    location: 'Triangular-shaped and forms the posterior-inferior part of the nasal septum.',
    references: [{ ...skullReference('openstax-skull-vomer'), supports: ['location'] }],
  },
}

const regionsByGroup: Readonly<Record<string, string>> = {
  Skull: 'Skull',
  'Vertebral column': 'Spine',
  Thorax: 'Thorax',
  Pelvis: 'Pelvis',
  'Right upper limb': 'Upper limbs',
  'Left upper limb': 'Upper limbs',
  'Right lower limb': 'Lower limbs',
  'Left lower limb': 'Lower limbs',
}

const regionOverridesBySourceId: Readonly<Record<string, string>> = {
  'hyoid-bone': 'Neck',
}

function getOwnedAnatomyId(source: SkeletonSourceStructure): AnatomyId {
  const legacyId = legacyAnatomyIds[source.fma]
  if (legacyId) return legacyId
  const sourceIdentifier = source.fma.startsWith('FMA') ? source.fma.toLowerCase() : `bodyparts3d-${source.fma.toLowerCase()}`
  return createAnatomyId(`anatomy:skeleton:${sourceIdentifier}`)
}

function getLaterality(source: SkeletonSourceStructure): Laterality {
  const label = `${source.name} ${source.group}`.toLowerCase()
  if (/\bleft\b/.test(label)) return 'left'
  if (/\bright\b/.test(label)) return 'right'
  return 'unpaired'
}

export const structures: readonly AnatomyStructure[] = (skeletonStructures as SkeletonSourceStructure[]).map((source) => {
  const region = regionOverridesBySourceId[source.id] ?? regionsByGroup[source.group]
  if (!region) throw new Error(`Unknown BodyParts3D skeleton group "${source.group}" for "${source.id}".`)
  const externalIdSystem = /^FMA\d+$/.test(source.fma) ? 'FMA' : 'BodyParts3D'
  const legacy = legacyReference[source.fma]

  return {
    id: getOwnedAnatomyId(source),
    name: source.name,
    sourceName: source.sourceName,
    system: 'Bone and joints',
    region,
    subgroup: source.subgroup,
    laterality: getLaterality(source),
    externalIds: [{ system: externalIdSystem, identifier: source.fma }],
    meshAssociations: [{
      id: `bodyparts3d-3.0:${source.id}`,
      source: 'BodyParts3D 3.0',
      sourceMeshId: source.id,
      format: 'glb',
      url: '/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb',
    }],
    description: source.description,
    sourceNote: source.note,
    ...legacy,
  }
})

export function createAnatomyCatalog(records: readonly AnatomyStructure[]): AnatomyCatalog {
  const structuresById = new Map<AnatomyId, AnatomyStructure>()
  const meshAssociationsById = new Map<string, MeshAssociationRecord>()
  const externalIdentifiers = new Map<string, AnatomyId>()
  const referenceIds = new Map<string, AnatomyId>()
  const validLateralities = new Set<string>(['left', 'right', 'midline', 'unpaired'])
  const validMeshFormats = new Set<string>(['obj', 'glb', 'gltf', 'fbx'])
  const validReferenceStatuses = new Set<string>(['reviewed', 'pending-review'])
  const validReferenceFields = new Set<AnatomyReferenceClaimField>([
    'location', 'function', 'origin', 'insertion', 'action', 'innervation', 'subdivision', 'relationship',
  ])
  const requireText = (value: string, field: string) => {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new Error(`${field} must be a non-empty string.`)
    }
  }

  records.forEach((structure) => {
    createAnatomyId(structure.id)
    requireText(structure.name, `Anatomy structure "${structure.id}" name`)
    requireText(structure.system, `Anatomy structure "${structure.id}" system`)
    requireText(structure.region, `Anatomy structure "${structure.id}" region`)
    if (!validLateralities.has(structure.laterality)) {
      throw new Error(`Anatomy structure "${structure.id}" has invalid laterality "${structure.laterality}".`)
    }
    if (structure.system === 'Muscular') {
      const parsedId = parseMuscleId(structure.id)
      if (!parsedId || !isMuscleGroupSlug(parsedId.groupSlug)) {
        throw new Error(`Invalid muscle anatomy ID "${structure.id}": expected anatomy:muscle:<group>[:<subdivision>]:<side>.`)
      }
      if (parsedId.side !== structure.laterality) {
        throw new Error(`Muscle "${structure.id}" laterality "${structure.laterality}" disagrees with its side-terminal ID.`)
      }
      if (structure.selectable !== true) {
        throw new Error(`Muscular structure "${structure.id}" must be selectable to enter the catalog.`)
      }
      if (structure.subdivisionRole === 'descriptive-region') {
        throw new Error(`Descriptive region "${structure.id}" must not enter the catalog as a selectable structure.`)
      }
      if (structure.parentId !== undefined) {
        if (!parsedId.subdivisionSlug || structure.parentId !== createMuscleId(parsedId.groupSlug, parsedId.side)) {
          throw new Error("Muscle subdivision must reference its corresponding same-side parent: " + structure.id)
        }
        if (structure.subdivisionRole !== 'selectable-head' && structure.subdivisionRole !== 'selectable-part') {
          throw new Error(`Muscle subdivision "${structure.id}" must declare subdivisionRole "selectable-head" or "selectable-part".`)
        }
        if (structure.assetReadiness !== 'available' || structure.meshAssociations.length === 0) {
          throw new Error(`Muscle subdivision "${structure.id}" requires an independently registered mesh before selectability.`)
        }
      } else if (structure.subdivisionRole !== undefined || parsedId.subdivisionSlug !== undefined) {
        throw new Error(`Muscle parent "${structure.id}" must not declare a subdivisionRole.`)
      }
      const parsedProfile = typeof structure.visualProfileId === 'string'
        ? parseMuscleProfileId(structure.visualProfileId)
        : undefined
      if (!parsedProfile
        || parsedProfile.groupSlug !== parsedId.groupSlug
        || parsedProfile.side !== parsedId.side
        || parsedProfile.subdivisionSlug !== parsedId.subdivisionSlug) {
        throw new Error(`Muscle "${structure.id}" has a mismatched visualProfileId "${structure.visualProfileId}".`)
      }
    }
    if (structuresById.has(structure.id)) {
      throw new Error(`Duplicate anatomy ID: ${structure.id}`)
    }
    structuresById.set(structure.id, structure)

    structure.externalIds?.forEach(({ system, identifier }) => {
      requireText(system, `Anatomy structure "${structure.id}" external identifier system`)
      requireText(identifier, `Anatomy structure "${structure.id}" external identifier`)
      const key = `${system}\u0000${identifier}`
      const existingStructureId = externalIdentifiers.get(key)
      if (existingStructureId) {
        throw new Error(
          `Duplicate external identifier "${system}:${identifier}" on anatomy structures "${existingStructureId}" and "${structure.id}".`,
        )
      }
      externalIdentifiers.set(key, structure.id)
    })

    structure.meshAssociations.forEach((association) => {
      requireText(association.id, `Anatomy structure "${structure.id}" mesh association ID`)
      requireText(association.source, `Mesh association "${association.id}" source`)
      requireText(association.sourceMeshId, `Mesh association "${association.id}" source mesh ID`)
      requireText(association.url, `Mesh association "${association.id}" URL`)
      if (!validMeshFormats.has(association.format)) {
        throw new Error(`Mesh association "${association.id}" has unsupported format "${association.format}".`)
      }
      if (meshAssociationsById.has(association.id)) {
        throw new Error(`Duplicate mesh association ID: ${association.id}`)
      }
      meshAssociationsById.set(association.id, { structure, association })
    })

    for (const [field, value] of [
      ['description', structure.description],
      ['location', structure.location],
      ['function', structure.function],
    ] as const) {
      if (value !== undefined) requireText(value, `Anatomy structure "${structure.id}" ${field}`)
    }

    const structureFieldForClaim = (field: AnatomyReferenceClaimField): keyof AnatomyStructure =>
      field === 'action' ? 'actions' : field as keyof AnatomyStructure
    const citedFields = new Set<string>()
    structure.references?.forEach((reference) => {
      requireText(reference.id, `Anatomy structure "${structure.id}" reference ID`)
      requireText(reference.title, `Anatomy structure "${structure.id}" reference title`)
      requireText(reference.publisher, `Anatomy structure "${structure.id}" reference publisher`)
      requireText(reference.url, `Anatomy structure "${structure.id}" reference URL`)
      const existingStructureId = referenceIds.get(reference.id)
      if (existingStructureId === structure.id) {
        throw new Error(`Duplicate reference ID "${reference.id}" on anatomy structure "${structure.id}".`)
      }
      if (existingStructureId) {
        throw new Error(
          `Duplicate reference ID "${reference.id}" on anatomy structures "${existingStructureId}" and "${structure.id}".`,
        )
      }
      referenceIds.set(reference.id, structure.id)
      try {
        if (new URL(reference.url).protocol !== 'https:') throw new Error()
      } catch {
        throw new Error(`Anatomy structure "${structure.id}" reference URL must use HTTPS.`)
      }
      if (!validReferenceStatuses.has(reference.reviewStatus)) {
        throw new Error(`Anatomy structure "${structure.id}" has invalid reference review status "${reference.reviewStatus}".`)
      }
      if (reference.supports.length === 0) {
        throw new Error(`Anatomy structure "${structure.id}" reference "${reference.id}" must support at least one claim.`)
      }
      const hasClaim = (field: AnatomyReferenceClaimField): boolean => {
        if (field === 'subdivision') {
          return structure.subdivisionRole !== undefined || (structure.descriptiveRegions?.length ?? 0) > 0
        }
        if (field === 'relationship') return (structure.relationships?.length ?? 0) > 0
        return structure[structureFieldForClaim(field)] !== undefined
      }
      reference.supports.forEach((field) => {
        if (!validReferenceFields.has(field)) {
          throw new Error(`Anatomy structure "${structure.id}" reference "${reference.id}" has unsupported claim field "${field}".`)
        }
        if (!hasClaim(field)) {
          throw new Error(`Anatomy structure "${structure.id}" reference "${reference.id}" supports missing claim "${field}".`)
        }
        citedFields.add(field)
      })
    })

    const requiredClaimFields: readonly AnatomyReferenceClaimField[] = structure.system === 'Muscular'
      ? ['location', 'origin', 'insertion', 'action', 'innervation', 'relationship']
      : ['location', 'function']
    for (const field of requiredClaimFields) {
      const present = field === 'relationship'
        ? (structure.relationships?.length ?? 0) > 0
        : field === 'subdivision'
          ? structure.subdivisionRole !== undefined || (structure.descriptiveRegions?.length ?? 0) > 0
          : structure[structureFieldForClaim(field)] !== undefined
      if (present && !citedFields.has(field)) {
        throw new Error(`Anatomy structure "${structure.id}" ${field} has no reference.`)
      }
    }
  })

  records.forEach((structure) => {
    structure.relationships?.forEach(({ type, targetId }) => {
      requireText(type, `Anatomy structure "${structure.id}" relationship type`)
      if (!structuresById.has(targetId)) {
        throw new Error(`Anatomy structure "${structure.id}" references unknown relationship target "${targetId}".`)
      }
    })
  })

  return { structuresById, meshAssociationsById }
}

/**
 * The skeletal catalog export remains byte-stable at 242 BodyParts3D records. M2 muscles are additive:
 * they join the runtime catalog only through `allStructures`, never by mutating `structures`.
 */
export const allStructures: readonly AnatomyStructure[] = [...structures, ...muscleStructures]

export const anatomyCatalog = createAnatomyCatalog(allStructures)
