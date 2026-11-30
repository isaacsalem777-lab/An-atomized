import { expect, test } from '@playwright/test'
import {
  anatomyCatalog,
  createAnatomyCatalog,
  createAnatomyId,
  type AnatomyStructure,
} from '../src/data/anatomy'
import { muscleStructures } from '../src/data/muscleAnatomy'
import { createMuscleId, MUSCLE_GROUP_SLUGS, MUSCLE_SIDES } from '../src/data/muscleIds'
import manifest from '../public/assets/anatomy/muscular/manifest.json' with { type: 'json' }

const expectedIds = MUSCLE_GROUP_SLUGS.flatMap((groupSlug) => MUSCLE_SIDES.map((side) => createMuscleId(groupSlug, side)))
const meshById = new Map(manifest.meshes.map((mesh) => [mesh.structureId, mesh]))

test('wires all 26 Bot2 runtime meshes into the Bot1 catalog meshAssociationsById', () => {
  expect(manifest.readiness).toBe('runtime-ready')
  expect(meshById.size).toBe(26)
  expect(expectedIds).toHaveLength(26)

  for (const id of expectedIds) {
    const structure = anatomyCatalog.structuresById.get(createAnatomyId(id))
    const mesh = meshById.get(id)

    expect(structure).toBeDefined()
    expect(mesh).toBeDefined()
    expect(structure?.assetReadiness).toBe('available')
    expect(structure?.meshAssociations).toHaveLength(1)

    const association = structure!.meshAssociations[0]
    expect(association.id).toBe(mesh!.assetId)
    expect(association.sourceMeshId).toBe(mesh!.sourceMeshId)
    expect(association.format).toBe(mesh!.format)
    expect(association.url).toBe(mesh!.url)
    expect(association.nodePath).toBe(mesh!.nodePath)
    expect(association.sha256).toBe(mesh!.sha256)
    expect(association.runtimeSha256).toBe(manifest.runtime.sha256)
    expect(anatomyCatalog.meshAssociationsById.get(association.id)?.structure.id).toBe(id)
  }
})

test('keeps runtime mesh IDs unique and prohibits selectable subdivisions', () => {
  expect(new Set(manifest.meshes.map((mesh) => mesh.assetId)).size).toBe(26)
  expect(new Set(manifest.meshes.map((mesh) => mesh.sourceMeshId)).size).toBe(26)
  expect(new Set(manifest.meshes.map((mesh) => mesh.nodePath)).size).toBe(26)
  expect(manifest.meshes.some((mesh) => 'subdivisionOf' in mesh)).toBe(false)
  expect(manifest.runtime.bytes).toBeGreaterThan(0)
  expect(manifest.runtime.sha256).toMatch(/^[a-f0-9]{64}$/)
})

test('uses the frozen singular action provenance claim token', () => {
  for (const structure of muscleStructures) {
    const supports = (structure.references ?? []).flatMap((reference) => reference.supports)
    expect(supports).not.toContain('actions')
    expect(supports).toContain('action')
  }

  const base = muscleStructures[0]
  const invalid = {
    ...base,
    relationships: [],
    references: [{ ...base.references![0], supports: ['actions'] }],
  } as unknown as AnatomyStructure
  expect(() => createAnatomyCatalog([invalid])).toThrow(/unsupported claim field "actions"/)
})
