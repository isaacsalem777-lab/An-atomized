import { expect, test, type Page } from '@playwright/test'
import { muscleStructuresById } from '../src/data/muscleAnatomy'
import {
  HEAD_NECK_LESSON_ID,
  HEAD_NECK_LESSONS,
  HEAD_NECK_REQUIRED_COUNT,
  HEAD_NECK_REQUIRED_IDS,
  HEAD_NECK_LEGACY_ID_ALIASES,
} from '../src/data/headNeckCurriculum'
import { m3HeadNeckStructures } from '../src/data/m3HeadNeckStructures'
import { getMuscleFact, muscleFactFields } from '../src/data/muscularFacts'
import coverage from '../docs/m3/inventory/head-neck-coverage.json' with { type: 'json' }
import baselineCoverage from '../docs/m3/inventory/head-neck-coverage.baseline.json' with { type: 'json' }

const FACT_FIELDS = ['location', ...muscleFactFields]
const EXPECTED_BATCH5_LICENCES = {
  'CC BY-SA 4.0': 4,
  'CC BY-SA 2.1 JP': 10,
  '3D Slicer License (BSD-style); notice retained': 4,
}

test('the singular head/neck registry exposes 240 reconciled targets', () => {
  expect(HEAD_NECK_LESSONS).toHaveLength(1)
  expect(HEAD_NECK_LESSONS[0].lessonId).toBe(HEAD_NECK_LESSON_ID)
  expect(HEAD_NECK_REQUIRED_IDS).toHaveLength(HEAD_NECK_REQUIRED_COUNT)
  expect(new Set(HEAD_NECK_LESSONS[0].structureIds)).toEqual(new Set(HEAD_NECK_REQUIRED_IDS))

  const playable = HEAD_NECK_REQUIRED_IDS.filter(id =>
    muscleStructuresById.has(id))
  expect(playable).toHaveLength(187)
  expect(playable).toContain('anatomy:muscle:masseter:left')
  expect(playable).toContain('anatomy:muscle:masseter:right')
  for (const id of [
    'anatomy:muscle:depressor-supercilii:left',
    'anatomy:muscle:depressor-supercilii:right',
    'anatomy:muscle:transversus-menti:unpaired',
    'anatomy:muscle:occipitofrontalis:frontal:left',
    'anatomy:muscle:occipitofrontalis:frontal:right',
    'anatomy:muscle:occipitofrontalis:occipital:left',
    'anatomy:muscle:occipitofrontalis:occipital:right',
    'anatomy:muscle:digastric:anterior:left',
    'anatomy:muscle:digastric:anterior:right',
    'anatomy:muscle:digastric:posterior:left',
    'anatomy:muscle:digastric:posterior:right',
  ]) expect(playable).toContain(id)
  expect(playable.filter(id => id.includes(':transverse-arytenoid:'))).toEqual(['anatomy:muscle:transverse-arytenoid:unpaired'])
  expect(HEAD_NECK_REQUIRED_IDS.filter(id => id.includes(':transversus-menti:'))).toEqual([
    'anatomy:muscle:transversus-menti:unpaired',
  ])
  expect(HEAD_NECK_REQUIRED_IDS).not.toContain('anatomy:muscle:transversus-menti:left')
  expect(HEAD_NECK_REQUIRED_IDS).not.toContain('anatomy:muscle:transversus-menti:right')
  expect(HEAD_NECK_LEGACY_ID_ALIASES['anatomy:muscle:transversus-menti:left']).toBe('anatomy:muscle:transversus-menti:unpaired')
  expect(HEAD_NECK_LEGACY_ID_ALIASES['anatomy:muscle:transversus-menti:right']).toBe('anatomy:muscle:transversus-menti:unpaired')
  expect(HEAD_NECK_REQUIRED_IDS).toContain('anatomy:muscle:orbicularis-oculi:ciliary:left')
  expect(HEAD_NECK_REQUIRED_IDS).toContain('anatomy:muscle:omohyoid:inferior:right')
})

test('all 67 HEPHESTUS (Bot2) structures are selectable and sourced', () => {
  const ids = m3HeadNeckStructures.map(structure => structure.id)
  expect(ids).toHaveLength(67)
  expect(new Set(ids).size).toBe(67)

  for (const structure of m3HeadNeckStructures) {
    expect(muscleStructuresById.get(structure.id)).toBe(structure)
    expect(structure.selectable).toBe(true)
    expect(structure.assetReadiness).toBe('available')
    expect(structure.meshAssociations).toHaveLength(1)
    expect(structure.meshAssociations[0].sourceMeshId).toBeTruthy()
    expect(structure.meshAssociations[0].url).toMatch(/^\/assets\/anatomy\/muscular\/m3-head-neck-batch[1-9]\.glb$/)
    for (const field of FACT_FIELDS) {
      expect(getMuscleFact(structure, field)?.references.length ?? 0).toBeGreaterThan(0)
    }
    expect(structure.references.every(reference =>
      reference.reviewStatus === 'reviewed' && /^https:\/\//.test(reference.url))).toBe(true)
  }

  for (const id of [
    'anatomy:muscle:occipitofrontalis:frontal:left',
    'anatomy:muscle:occipitofrontalis:frontal:right',
    'anatomy:muscle:occipitofrontalis:occipital:left',
    'anatomy:muscle:occipitofrontalis:occipital:right',
    'anatomy:muscle:digastric:anterior:left',
    'anatomy:muscle:digastric:anterior:right',
    'anatomy:muscle:digastric:posterior:left',
    'anatomy:muscle:digastric:posterior:right',
  ]) {
    const structure = muscleStructuresById.get(id as Parameters<typeof muscleStructuresById.get>[0])
    expect(structure?.parentId, id).toBe(id.replace(/:(frontal|occipital|anterior|posterior):/, ':'))
    expect(['selectable-head', 'selectable-part']).toContain(structure?.subdivisionRole)
    expect(structure?.meshAssociations[0].url, id).toContain('m3-head-neck-batch9.glb')
  }
})

test('lucgrn3 batch 5 licences remain attached per source node', () => {
  const counts: Record<string, number> = {}
  for (const structure of m3HeadNeckStructures) {
    const note = JSON.parse(structure.sourceNote)
    if (note.bundle !== 'm3-head-neck-batch5') continue
    counts[note.license.id] = (counts[note.license.id] ?? 0) + 1
    const expectedUrl = note.license.id === 'CC BY-SA 4.0'
      ? 'https://creativecommons.org/licenses/by-sa/4.0/'
      : note.license.id === 'CC BY-SA 2.1 JP'
        ? 'https://creativecommons.org/licenses/by-sa/2.1/jp/'
        : 'https://www.slicer.org/wiki/LICENSE'
    expect(note.license.url).toBe(expectedUrl)
  }
  expect(counts).toEqual(EXPECTED_BATCH5_LICENCES)
})

test('recomputed coverage matches the accepted HEPHESTUS (Bot2) set', () => {
  const currentById = new Map(coverage.entries.map(row => [row.id, row]))
  const fromBaselineIncomplete = baselineCoverage.incompleteIds.filter(id =>
    currentById.get(id)?.status === 'integrated')
  const fromPromotedScope = baselineCoverage.entries
    .filter(row => row.designation === 'scope-review' && row.status === 'incomplete' &&
      currentById.get(row.id)?.status === 'integrated')
    .map(row => row.id)
  const accepted = [...new Set([
    ...fromBaselineIncomplete,
    ...fromPromotedScope,
    'anatomy:muscle:transversus-menti:unpaired',
  ])]
  expect(coverage.denominator).toBe(240)
  expect(coverage.integrated).toBe(187)
  expect(coverage.incompleteIds).toHaveLength(53)
  expect(coverage.runtimeOutsideBasis).toEqual([])
  expect(coverage.integrated + coverage.incompleteIds.length).toBe(coverage.denominator)
  expect(accepted).toHaveLength(79)
  expect(accepted).toEqual(expect.arrayContaining(m3HeadNeckStructures.map(structure => structure.id)))
  expect(coverage.entries.filter(row => row.designation === 'scope-review' && row.status !== 'integrated'))
    .toHaveLength(14)
})

async function openMuscularLessons(page: Page) {
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: /open muscular/i }).click()
}

test('browser exposes one head/neck lesson and no regional head lesson', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/')
  await openMuscularLessons(page)
  await expect(page.getByRole('button', {
    name: /open head neck identification lesson/i,
  })).toHaveCount(1)
  await expect(page.getByRole('button', { name: /open head lesson/i })).toHaveCount(0)
  await page.getByRole('button', { name: /open head neck identification lesson/i }).click()
  await expect(page.getByRole('heading', { name: 'Type the highlighted muscle name' })).toBeVisible()
})

test('reopening Head and Neck restores the exact prompt and accepted review', async ({ page }) => {
  test.setTimeout(120_000)
  const open = async () => {
    await page.goto('/?preview=all')
    await openMuscularLessons(page)
    await page.getByRole('button', { name: /open head neck identification lesson/i }).click()
    await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-ready', 'true', { timeout: 30_000 })
    await expect(page.getByLabel('Your answer')).toBeEnabled()
  }
  await open()
  const input = page.getByLabel('Your answer')
  await input.fill('Masseter')
  await page.getByRole('button', { name: 'Submit answer' }).click()
  await expect(page.getByRole('region', { name: 'Identified muscle anatomy' })).toBeVisible()
  await open()
  await expect(input).toHaveValue('Masseter')
  await expect(page.getByRole('region', { name: 'Identified muscle anatomy' })).toBeVisible()
  await input.press('Enter')
  await input.fill('Mas')
  const storedProfile = await page.context().storageState()
  const reopened = await page.context().browser()!.newContext({ storageState: storedProfile })
  try {
    const nextPage = await reopened.newPage()
    await nextPage.goto(page.url())
    await openMuscularLessons(nextPage)
    await nextPage.getByRole('button', { name: /open head neck identification lesson/i }).click()
    await expect(nextPage.getByLabel('Your answer')).toHaveValue('Mas')
    await expect(nextPage.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
  } finally {
    await reopened.close()
  }
})

test('every integrated head and neck target has a distinct selectable mesh signature', () => {
  const integrated = coverage.entries.filter(row => row.status === 'integrated')
  const signatures = new Set<string>()
  for (const row of integrated) {
    const structure = muscleStructuresById.get(row.id as Parameters<typeof muscleStructuresById.get>[0])
    expect(structure?.selectable, row.id).toBe(true)
    expect(structure?.laterality, row.id).toBe(row.laterality)
    const meshes = structure!.meshAssociations
    expect(meshes.length, row.id).toBeGreaterThan(0)
    const signature = JSON.stringify(meshes.map(mesh => [mesh.url, mesh.nodePath]).sort())
    expect(signatures.has(signature), row.id).toBe(false)
    signatures.add(signature)
    for (const field of FACT_FIELDS) {
      expect(getMuscleFact(structure!, field)?.references.length ?? 0, row.id + ' ' + field).toBeGreaterThan(0)
    }
  }
})
