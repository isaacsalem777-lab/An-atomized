import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { anatomyCatalog, anatomyIds, createAnatomyCatalog, createAnatomyId, structures, type AnatomyReference, type MeshAssociation } from '../src/data/anatomy'

const modelDirectory = '../public/assets/anatomy/bodyparts3d/skeleton-3.0/'
const manifest = JSON.parse(readFileSync(new URL(`${modelDirectory}manifest.json`, import.meta.url), 'utf8')) as {
  runtime: { bytes: number; sha256: string }
  structures: { id: string; fma: string; sourceName: string }[]
}

test('preserves application IDs and maps every structure to the imported source manifest', () => {
  expect(structures).toHaveLength(242)
  expect(manifest.structures).toHaveLength(242)
  expect(structures).toHaveLength(manifest.structures.length)
  expect(new Set(structures.map((structure) => structure.id)).size).toBe(manifest.structures.length)
  expect(new Set(structures.flatMap((structure) => structure.meshAssociations.map(({ sourceMeshId }) => sourceMeshId))).size)
    .toBe(manifest.structures.length)

  manifest.structures.forEach((source) => {
    const structure = structures.find(({ meshAssociations }) => meshAssociations[0]?.sourceMeshId === source.id)
    expect(structure).toBeDefined()
    expect(structure?.sourceName).toBe(source.sourceName)
    expect(structure?.externalIds).toContainEqual({
      system: source.fma.startsWith('FMA') ? 'FMA' : 'BodyParts3D',
      identifier: source.fma,
    })
  })

  expect(anatomyIds.leftZygomaticBone).not.toBe(anatomyIds.rightZygomaticBone)
  expect(anatomyIds.leftMaxilla).not.toBe(anatomyIds.rightMaxilla)

  const leftZygomatic = anatomyCatalog.structuresById.get(anatomyIds.leftZygomaticBone)
  const rightZygomatic = anatomyCatalog.structuresById.get(anatomyIds.rightZygomaticBone)
  expect(leftZygomatic?.laterality).toBe('left')
  expect(rightZygomatic?.laterality).toBe('right')
  expect(leftZygomatic?.externalIds).toContainEqual({ system: 'FMA', identifier: 'FMA52893' })
  expect(rightZygomatic?.externalIds).toContainEqual({ system: 'FMA', identifier: 'FMA52892' })
  expect(leftZygomatic?.id).toBe('anatomy:bone:zygomatic:left')
  expect(rightZygomatic?.id).toBe('anatomy:bone:zygomatic:right')

  const nonFmaRecords = structures.filter((structure) => structure.externalIds?.some(({ identifier }) => identifier.startsWith('BP')))
  expect(nonFmaRecords).toHaveLength(2)
  expect(nonFmaRecords.every((structure) => structure.externalIds?.some(({ system }) => system === 'BodyParts3D'))).toBe(true)
})

test('organizes the skull as 8 cranial and 14 facial bones and places the hyoid in the neck', () => {
  const skull = structures.filter((structure) => structure.region === 'Skull')
  const cranialBones = skull.filter((structure) => structure.subgroup === 'Cranial bones')
  const facialBones = skull.filter((structure) => structure.subgroup === 'Facial bones')
  const hyoid = structures.find((structure) => structure.name === 'Hyoid bone')

  expect(cranialBones).toHaveLength(8)
  expect(facialBones).toHaveLength(14)
  expect(new Set(skull.map((structure) => structure.id)).size).toBe(22)
  expect(hyoid?.region).toBe('Neck')
  expect(hyoid?.subgroup).toBeUndefined()
})

test('cites reviewed sources for every supplemental location and function claim', () => {
  const referenceStructures = structures.filter((structure) => structure.location || structure.function)

  expect(referenceStructures).toHaveLength(22)
  referenceStructures.forEach((structure) => {
    for (const field of ['location', 'function'] as const) {
      if (structure[field] !== undefined) {
        expect(structure.references?.some((reference) =>
          reference.reviewStatus === 'reviewed' && reference.supports.includes(field),
        )).toBe(true)
      }
    }
    expect(structure.references?.[0]).toMatchObject({
      title: 'Anatomy & Physiology 2e: 7.2 The Skull',
      publisher: 'OpenStax, Rice University',
      url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull',
      reviewStatus: 'reviewed',
    })
  })

  const frontalBone = anatomyCatalog.structuresById.get(anatomyIds.frontalBone)
  if (!frontalBone) throw new Error('Frontal bone record is missing')
  expect(() => createAnatomyCatalog([{ ...frontalBone, references: [] }])).toThrow('location has no reference')

  const occipitalBone = structures.find((structure) => structure.name === 'Occipital bone')
  if (!occipitalBone) throw new Error('Occipital bone record is missing')
  expect(() => createAnatomyCatalog([{ ...occipitalBone, references: [] }])).toThrow('location has no reference')
})

test('cites a reviewed OpenStax reference for every cranial bone claim', () => {
  const cranialBones = structures.filter(
    (structure) => structure.region === 'Skull' && structure.subgroup === 'Cranial bones',
  )

  expect(cranialBones).toHaveLength(8)
  expect(cranialBones.map(({ name }) => name).sort()).toEqual([
    'Frontal bone',
    'Right parietal bone',
    'Left parietal bone',
    'Occipital bone',
    'Right temporal bone',
    'Left temporal bone',
    'Sphenoid bone',
    'Ethmoid bone',
  ].sort())

  for (const bone of cranialBones) {
    for (const field of ['location', 'function'] as const) {
      expect(bone[field]).toBeTruthy()
      expect(bone.references?.some((reference) =>
        reference.reviewStatus === 'reviewed'
        && reference.supports.includes(field)
        && reference.title === 'Anatomy & Physiology 2e: 7.2 The Skull'
        && reference.publisher === 'OpenStax, Rice University'
        && reference.url === 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull',
      )).toBe(true)
    }
  }

  const referenceIds = structures.flatMap((structure) => (structure.references ?? []).map(({ id }) => id))
  expect(referenceIds).toHaveLength(22)
  expect(new Set(referenceIds).size).toBe(referenceIds.length)
})

test('rejects invalid reference metadata', () => {
  const frontalBone = anatomyCatalog.structuresById.get(anatomyIds.frontalBone)
  if (!frontalBone) throw new Error('Frontal bone record is missing')
  const reference = frontalBone.references?.[0]
  if (!reference) throw new Error('Frontal bone reference is missing')

  const withReferenceChange = (changes: Record<string, unknown>) => ({
    ...frontalBone,
    references: [{ ...reference, ...changes } as unknown as AnatomyReference],
  })

  expect(() => createAnatomyCatalog([withReferenceChange({ reviewStatus: 'invalid' })])).toThrow(
    `Anatomy structure "${frontalBone.id}" has invalid reference review status "invalid".`,
  )
  expect(() => createAnatomyCatalog([withReferenceChange({
    url: 'http://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull',
  })])).toThrow(`Anatomy structure "${frontalBone.id}" reference URL must use HTTPS.`)
  expect(() => createAnatomyCatalog([withReferenceChange({ supports: [] })])).toThrow(
    `Anatomy structure "${frontalBone.id}" reference "${reference.id}" must support at least one claim.`,
  )
  expect(() => createAnatomyCatalog([withReferenceChange({ supports: ['location', 'function', 'structure'] })])).toThrow(
    `Anatomy structure "${frontalBone.id}" reference "${reference.id}" has unsupported claim field "structure".`,
  )
  expect(() => createAnatomyCatalog([{
    ...withReferenceChange({ supports: ['function'] }),
    function: undefined,
  }])).toThrow(`Anatomy structure "${frontalBone.id}" reference "${reference.id}" supports missing claim "function".`)
})

test('rejects duplicate reference IDs within and across structures', () => {
  const frontalBone = anatomyCatalog.structuresById.get(anatomyIds.frontalBone)
  const mandible = anatomyCatalog.structuresById.get(anatomyIds.mandible)
  if (!frontalBone) throw new Error('Frontal bone record is missing')
  if (!mandible) throw new Error('Mandible record is missing')
  const reference = frontalBone.references?.[0]
  if (!reference) throw new Error('Frontal bone reference is missing')

  expect(() => createAnatomyCatalog([{
    ...frontalBone,
    references: [reference, reference],
  }])).toThrow(`Duplicate reference ID "${reference.id}" on anatomy structure "${frontalBone.id}".`)

  expect(() => createAnatomyCatalog([frontalBone, {
    ...mandible,
    references: [{ ...reference }],
  }])).toThrow(
    `Duplicate reference ID "${reference.id}" on anatomy structures "${frontalBone.id}" and "${mandible.id}".`,
  )
})

test('cites reviewed OpenStax skull claims for all 14 facial bones with unique reference IDs', () => {
  const facialBones = structures.filter((structure) => structure.region === 'Skull' && structure.subgroup === 'Facial bones')
  expect(facialBones).toHaveLength(14)

  const openStaxSkull = {
    title: 'Anatomy & Physiology 2e: 7.2 The Skull',
    publisher: 'OpenStax, Rice University',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull',
  }

  facialBones.forEach((structure) => {
    expect(structure.location?.trim()).toBeTruthy()
    if (structure.name !== 'Vomer') expect(structure.function?.trim()).toBeTruthy()
    for (const field of ['location', 'function'] as const) {
      if (structure[field] === undefined) continue
      const supportingReferences = (structure.references ?? []).filter((reference) =>
        reference.reviewStatus === 'reviewed' && reference.supports.includes(field))
      expect(supportingReferences).not.toHaveLength(0)
      expect(supportingReferences.some((reference) => reference.title === openStaxSkull.title
        && reference.publisher === openStaxSkull.publisher
        && reference.url === openStaxSkull.url)).toBe(true)
    }
  })

  const newlyCitedNames = [
    'Right nasal bone', 'Left nasal bone',
    'Right lacrimal bone', 'Left lacrimal bone',
    'Right palatine bone', 'Left palatine bone',
    'Right inferior nasal concha', 'Left inferior nasal concha',
    'Vomer',
  ]
  const newlyCited = newlyCitedNames.map((name) => {
    const structure = facialBones.find((candidate) => candidate.name === name)
    if (!structure) throw new Error(`${name} record is missing`)
    return structure
  })
  const unsupportedPhrases = ['smallest facial bone', 'groove for the tear sac', 'L-shaped', 'scroll-shaped']
  newlyCited.forEach((structure) => {
    for (const field of ['location', 'function'] as const) {
      const claim = (structure[field] ?? '').toLowerCase()
      unsupportedPhrases.forEach((phrase) => expect(claim).not.toContain(phrase.toLowerCase()))
    }
  })

  const vomer = facialBones.find(({ name }) => name === 'Vomer')
  if (!vomer) throw new Error('Vomer record is missing')
  expect(vomer.function).toBeUndefined()
  expect(vomer.references).toHaveLength(1)
  expect(vomer.references?.[0]?.supports).toEqual(['location'])

  const citedReferences = structures.flatMap((structure) => structure.references ?? [])
  expect(citedReferences).toHaveLength(22)
  expect(new Set(citedReferences.map((reference) => reference.id)).size).toBe(citedReferences.length)

  const rightLacrimal = facialBones.find(({ name }) => name === 'Right lacrimal bone')
  if (!rightLacrimal) throw new Error('Right lacrimal bone record is missing')
  expect(() => createAnatomyCatalog([{ ...rightLacrimal, references: [] }])).toThrow('location has no reference')
})

test('matches the bundled GLB size and checksum recorded in its manifest', () => {
  const model = readFileSync(new URL(`${modelDirectory}skeleton.glb`, import.meta.url))
  expect(model.byteLength).toBe(manifest.runtime.bytes)
  expect(createHash('sha256').update(model).digest('hex')).toBe(manifest.runtime.sha256)
})

test('resolves multiple mesh associations to the same stable anatomy ID independent of record order', () => {
  const structure = anatomyCatalog.structuresById.get(anatomyIds.leftZygomaticBone)
  if (!structure) throw new Error('Left zygomatic record is missing')
  const originalAssociation = structure.meshAssociations[0]
  if (!originalAssociation) throw new Error('Left zygomatic mesh association is missing')

  const replacementAssociation: MeshAssociation = {
    id: 'replacement-model:left-zygoma-v2',
    source: 'ReplacementModel',
    sourceMeshId: 'zygoma-surface-v2',
    format: 'glb',
    url: '/assets/replacement/zygoma-v2.glb',
  }
  const extendedStructure = {
    ...structure,
    meshAssociations: [replacementAssociation, originalAssociation],
  }
  const records = structures
    .filter((record) => record.id !== structure.id)
    .concat(extendedStructure)
    .reverse()
  const catalog = createAnatomyCatalog(records)

  expect(catalog.meshAssociationsById.size).toBe(structures.length + 1)
  expect(catalog.meshAssociationsById.get(originalAssociation.id)?.structure.id).toBe(structure.id)
  expect(catalog.meshAssociationsById.get(replacementAssociation.id)?.structure.id).toBe(structure.id)
  expect(catalog.structuresById.get(structure.id)?.id).toBe('anatomy:bone:zygomatic:left')
  expect(catalog.meshAssociationsById.get(replacementAssociation.id)?.association.sourceMeshId).toBe('zygoma-surface-v2')
})

test('validates anatomy ID namespaces, mesh association uniqueness, and relationship targets', () => {
  expect(createAnatomyId('anatomy:bone:frontal')).toBe(anatomyIds.frontalBone)
  expect(() => createAnatomyId('FMA:FMA52734')).toThrow('IDs must use the anatomy: namespace')

  const frontalBone = anatomyCatalog.structuresById.get(anatomyIds.frontalBone)
  if (!frontalBone) throw new Error('Frontal bone record is missing')
  const mandible = anatomyCatalog.structuresById.get(anatomyIds.mandible)
  if (!mandible) throw new Error('Mandible record is missing')
  const association = frontalBone.meshAssociations[0]
  if (!association) throw new Error('Frontal bone mesh association is missing')

  const duplicateExternalIdentifier = {
    ...mandible,
    externalIds: frontalBone.externalIds,
  }
  expect(() => createAnatomyCatalog([frontalBone, duplicateExternalIdentifier])).toThrow(
    'Duplicate external identifier "FMA:FMA52734"',
  )

  const duplicateAssociation = {
    ...frontalBone,
    meshAssociations: [association, association],
  }
  expect(() => createAnatomyCatalog([duplicateAssociation])).toThrow('Duplicate mesh association ID')

  const danglingRelationship = {
    ...frontalBone,
    relationships: [{ type: 'test-only', targetId: anatomyIds.mandible }],
  }
  expect(() => createAnatomyCatalog([danglingRelationship])).toThrow('references unknown relationship target')
})
