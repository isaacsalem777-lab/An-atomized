import { expect, test } from '@playwright/test'
import {
  allStructures,
  anatomyCatalog,
  anatomyIds,
  createAnatomyCatalog,
  createAnatomyId,
  structures,
  type AnatomyReference,
  type AnatomyReferenceClaimField,
} from '../src/data/anatomy'
import {
  getMuscleStructure,
  MUSCLE_GROUP_FMA_IDS,
  MUSCLE_SOURCE_IDS,
  muscleStructures,
  ROTATOR_CUFF_GROUP_SLUGS,
} from '../src/data/muscleAnatomy'
import {
  createMuscleId,
  createMuscleProfileId,
  EXPANDED_MUSCLE_GROUP_SLUGS,
  MUSCLE_GROUP_SLUGS,
  MUSCLE_SIDES,
  parseMuscleId,
} from '../src/data/muscleIds'

const expectedParentIds = MUSCLE_GROUP_SLUGS.flatMap((groupSlug) =>
  MUSCLE_SIDES.map((side) => createMuscleId(groupSlug, side)),
).sort()

test('preserves the 242-structure skeleton and all 26 Milestone 2 selectable muscle parents', () => {
  expect(structures).toHaveLength(242)
  expect(structures.every((structure) => structure.system === 'Bone and joints')).toBe(true)
  expect(allStructures).toHaveLength(structures.length + muscleStructures.length)
  expect(anatomyCatalog.structuresById.size).toBe(allStructures.length)

  const parents = muscleStructures.filter(structure => expectedParentIds.includes(structure.id))
  expect(parents.map(({ id }) => id).sort()).toEqual(expectedParentIds)
  expect(new Set(muscleStructures.map(({ id }) => id)).size).toBe(muscleStructures.length)

  for (const id of expectedParentIds) {
    const fromCatalog = anatomyCatalog.structuresById.get(createAnatomyId(id))
    const fromRegistry = getMuscleStructure(createAnatomyId(id))
    expect(fromCatalog).toBeDefined()
    expect(fromRegistry).toBe(fromCatalog)
    expect(fromCatalog?.system).toBe('Muscular')
  }

  expect(anatomyCatalog.structuresById.get(anatomyIds.leftZygomaticBone)?.id).toBe('anatomy:bone:zygomatic:left')
  expect(anatomyCatalog.structuresById.get(anatomyIds.rightZygomaticBone)?.id).toBe('anatomy:bone:zygomatic:right')
})

test('enforces side-terminal ID grammar and same-side parent IDs', () => {
  for (const structure of muscleStructures) {
    const parsed = parseMuscleId(structure.id)
    expect(parsed).toBeDefined()
    expect(parsed?.side).toBe(structure.laterality)
    expect(Boolean(parsed?.subdivisionSlug)).toBe(Boolean(structure.parentId))
    if (structure.parentId && parsed) {
      expect(structure.parentId).toBe(createMuscleId(parsed.groupSlug, parsed.side))
      expect(anatomyCatalog.structuresById.get(structure.parentId)?.parentId).toBeUndefined()
    }
    expect(EXPANDED_MUSCLE_GROUP_SLUGS).toContain(parsed?.groupSlug)
    expect(structure.id.endsWith(`:${structure.laterality}`)).toBe(true)
  }

  expect(parseMuscleId('anatomy:muscle:deltoid:left:anterior')).toBeUndefined()
  expect(parseMuscleId('anatomy:muscle:deltoid:midline')).toBeUndefined()
  expect(parseMuscleId('anatomy:muscle:Deltoid:left')).toBeUndefined()
  expect(parseMuscleId('anatomy:muscle:pectoralis-major:clavicular:left')).toBeDefined()
  expect(parseMuscleId('anatomy:muscle:pectoralis-major:left:clavicular')).toBeUndefined()
  expect(anatomyCatalog.structuresById.get(createAnatomyId('anatomy:muscle:pectoralis-major:clavicular:left'))?.subdivisionRole).toBe('selectable-part')
  expect(anatomyCatalog.structuresById.has(createAnatomyId('anatomy:muscle:rectus-abdominis:tendinous-intersections:left')))
    .toBe(false)

  expect(MUSCLE_GROUP_FMA_IDS).toEqual({
    'pectoralis-major': 'fma9627',
    'latissimus-dorsi': 'fma13357',
    deltoid: 'fma32521',
    trapezius: 'fma9626',
    supraspinatus: 'fma9629',
    infraspinatus: 'fma32546',
    'teres-minor': 'fma32550',
    subscapularis: 'fma13413',
    'serratus-anterior': 'fma13397',
    'biceps-brachii': 'fma37670',
    'triceps-brachii': 'fma37688',
    'rectus-abdominis': 'fma9628',
    'external-oblique': 'fma13335',
  })
})

test('uses unique verified FMA side IDs and no duplicate external identifiers', () => {
  const expectedSideIds = [
    'fma13374', 'fma13373',
    'fma13359', 'fma13358',
    'fma32543', 'fma32542',
    'fma13420', 'fma13419',
    'fma32545', 'fma32544',
    'fma32548', 'fma32547',
    'fma32554', 'fma32553',
    'fma13415', 'fma13414',
    'fma13399', 'fma13398',
    'fma37672', 'fma37671',
    'fma37690', 'fma37689',
    'fma13378', 'fma13377',
    'fma13337', 'fma13336',
  ].sort()

  const identifiers = muscleStructures.filter(structure => expectedParentIds.includes(structure.id)).flatMap((structure) =>
    (structure.externalIds ?? []).map(({ system, identifier }) => {
      expect(system).toBe('FMA')
      return identifier
    }),
  )
  expect(identifiers.sort()).toEqual(expectedSideIds)
  expect(new Set(identifiers).size).toBe(26)
  for (const groupFma of Object.values(MUSCLE_GROUP_FMA_IDS)) {
    expect(identifiers).not.toContain(groupFma)
  }
})

test('rejects phantom identities and preserves the verified rotator cuff set', () => {
  expect([...ROTATOR_CUFF_GROUP_SLUGS].sort()).toEqual([
    'infraspinatus', 'subscapularis', 'supraspinatus', 'teres-minor',
  ])

  const forbidden = [
    'internal-oblique', 'transversus-abdominis', 'teres-major', 'pyramidalis',
    'midline', 'provisional', 'linea-alba', 'tendinous-intersections',
  ]
  const supportedGluteals = [
    'anatomy:muscle:gluteus-maximus:left', 'anatomy:muscle:gluteus-maximus:right',
    'anatomy:muscle:gluteus-medius:left', 'anatomy:muscle:gluteus-medius:right',
    'anatomy:muscle:gluteus-minimus:left', 'anatomy:muscle:gluteus-minimus:right',
  ]
  const registeredGluteals = muscleStructures.filter(structure =>
    structure.id.includes('gluteus') || /gluteus/i.test(structure.name),
  )
  expect(registeredGluteals.map(({ id }) => id).sort()).toEqual(supportedGluteals)
  for (const group of ['brachialis', 'brachioradialis', 'coracobrachialis']) {
    const registered = muscleStructures.filter(({ id }) => parseMuscleId(id)?.groupSlug === group)
    expect(registered.map(({ id }) => id).sort()).toEqual([
      'anatomy:muscle:' + group + ':left',
      'anatomy:muscle:' + group + ':right',
    ])
  }
  for (const structure of muscleStructures) {
    for (const token of forbidden) {
      expect(structure.id).not.toContain(token)
      expect(structure.name.toLowerCase()).not.toContain(token)
    }
  }
})

test('keeps all registered muscles runtime-mesh-backed', () => {
  for (const structure of muscleStructures) {
    expect(structure.selectable).toBe(true)
    expect(structure.assetReadiness).toBe('available')
    expect(structure.meshAssociations).toHaveLength(!structure.parentId && ['gastrocnemius', 'masseter', 'lateral-pterygoid', 'orbicularis-oculi'].includes(parseMuscleId(structure.id)?.groupSlug ?? '') ? 2 : 1)
    if (structure.parentId) expect(['selectable-head', 'selectable-part']).toContain(structure.subdivisionRole)
    else expect(structure.subdivisionRole).toBeUndefined()
    expect(structure.visualProfileId).toBe(createMuscleProfileId(
      parseMuscleId(structure.id)?.groupSlug ?? '',
      parseMuscleId(structure.id)!.side,
      parseMuscleId(structure.id)?.subdivisionSlug,
    ))
  }

  const rectus = getMuscleStructure(createAnatomyId('anatomy:muscle:rectus-abdominis:left'))
  expect(rectus?.descriptiveRegions?.some(({ id }) => id === 'tendinous-intersections')).toBe(true)
  const serratus = getMuscleStructure(createAnatomyId('anatomy:muscle:serratus-anterior:right'))
  expect(serratus?.descriptiveRegions?.some(({ id }) => id === 'rib-digitation-regions')).toBe(true)
  const latissimus = getMuscleStructure(createAnatomyId('anatomy:muscle:latissimus-dorsi:left'))
  expect(latissimus?.descriptiveRegions?.some(({ id }) => id === 'fiber-orientation-regions')).toBe(true)
})

test('cites reviewed HTTPS sources for every displayed muscle claim', () => {
  const claimFields: readonly AnatomyReferenceClaimField[] = [
    'location', 'origin', 'insertion', 'action', 'innervation', 'relationship',
  ]
  const allReferenceIds = allStructures.flatMap((structure) =>
    (structure.references ?? []).map((reference) => reference.id),
  )
  expect(new Set(allReferenceIds).size).toBe(allReferenceIds.length)

  for (const structure of muscleStructures) {
    const references = structure.references ?? []
    expect(references.length).toBeGreaterThan(0)
    for (const reference of references) {
      expect(reference.reviewStatus).toBe('reviewed')
      expect(new URL(reference.url).protocol).toBe('https:')
      expect(reference.supports.length).toBeGreaterThan(0)
    }
    for (const field of claimFields) {
      const present = field === 'relationship'
        ? (structure.relationships?.length ?? 0) > 0
        : structure[field] !== undefined
      if (present) {
        expect(references.some((reference) => reference.reviewStatus === 'reviewed' && reference.supports.includes(field)))
          .toBe(true)
      }
    }
  }
  expect(MUSCLE_SOURCE_IDS).toHaveLength(13)
})

test('rejects muscle records that violate the ID, selectability, provenance, or profile rules', () => {
  const leftPectoralis = getMuscleStructure(createAnatomyId('anatomy:muscle:pectoralis-major:left'))
  if (!leftPectoralis?.references?.[0]) throw new Error('Left pectoralis reference is missing')

  expect(() => createAnatomyCatalog([{ ...leftPectoralis, selectable: false }])).toThrow('must be selectable')
  expect(() => createAnatomyCatalog([{
    ...leftPectoralis,
    id: createAnatomyId('anatomy:muscle:pectoralis-major:left:clavicular'),
  }])).toThrow('Invalid muscle anatomy ID')
  expect(() => createAnatomyCatalog([{
    ...leftPectoralis,
    visualProfileId: 'muscle-profile:pectoralis-major:clavicular:left',
  }])).toThrow('mismatched visualProfileId')
  expect(() => createAnatomyCatalog([{
    ...leftPectoralis,
    references: [{
      ...leftPectoralis.references[0],
      supports: ['origin', 'not-a-claim'],
    } as unknown as AnatomyReference],
  }])).toThrow('unsupported claim field')

  const rightPectoralis = {
    ...leftPectoralis,
    id: createAnatomyId('anatomy:muscle:pectoralis-major:right'),
    laterality: 'right' as const,
    visualProfileId: 'muscle-profile:pectoralis-major:right',
  }
  expect(() => createAnatomyCatalog([leftPectoralis, rightPectoralis])).toThrow('Duplicate external identifier')
})
