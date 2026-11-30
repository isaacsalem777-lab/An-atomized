import { expect, test } from '@playwright/test'
import { anatomyCatalog, structures } from '../src/data/anatomy'
import { getStructureLearningContent } from '../src/data/learningContent'

test('returns structure-specific learning content for skull structures', () => {
  const frontal = anatomyCatalog.structuresById.get('anatomy:bone:frontal')
  expect(frontal).toBeTruthy()
  const content = getStructureLearningContent(frontal!)
  expect(content.learningObjective.length).toBeGreaterThan(10)
  expect(content.identificationCue.length).toBeGreaterThan(10)
})

test('all cataloged skull bones have curated learning content', () => {
  const skullBones = structures.filter(s => s.region === 'Skull' && (s.subgroup === 'Cranial bones' || s.subgroup === 'Facial bones'))
  expect(skullBones.length).toBe(22)
  for (const structure of skullBones) {
    const content = getStructureLearningContent(structure)
    expect(content.learningObjective, `${structure.id} missing objective`).toBeTruthy()
    expect(content.identificationCue, `${structure.id} missing cue`).toBeTruthy()
  }
})

test('falls back to generated learning content for structures without curated entries', () => {
  const nonSkull = structures.find(s => s.region !== 'Skull')
  expect(nonSkull).toBeTruthy()
  const content = getStructureLearningContent(nonSkull!)
  expect(content.learningObjective).toContain(nonSkull!.name)
  expect(content.learningObjective.toLowerCase()).toContain('identify')
  expect(content.identificationCue.length).toBeGreaterThan(0)
})

test('handles missing educational metadata honestly without inventing facts', () => {
  const minimal = {
    id: 'anatomy:test:minimal',
    name: 'Test structure',
    system: 'Test system',
    region: 'Test region',
    laterality: 'unpaired',
    meshAssociations: [],
  } as any
  const content = getStructureLearningContent(minimal)
  expect(content.learningObjective).toContain('Test structure')
  expect(content.learningObjective.toLowerCase()).toContain('identify')
  expect(content.learningObjective.toLowerCase()).not.toContain('located in the thorax')
  expect(content.identificationCue).toContain('highlighted 3D model')
  expect(content.identificationCue.toLowerCase()).not.toContain('artery')
  expect(content.commonConfusion).toBeUndefined()
})
