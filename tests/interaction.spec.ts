import { expect, test } from '@playwright/test'
import { structures } from '../src/data/anatomy'

function structureFromSourceId(sourceId: string) {
  const structure = structures.find(({ meshAssociations }) => meshAssociations.some(({ sourceMeshId }) => sourceMeshId === sourceId))
  if (!structure) throw new Error(`The ${sourceId} test structure is missing`)
  return { id: structure.id, name: structure.name }
}

const anatomy = [
  structureFromSourceId('frontal-bone'),
  structureFromSourceId('mandible'),
  structureFromSourceId('left-femur'),
]
const occipital = structureFromSourceId('occipital-bone')

async function openAtlas(page: import('@playwright/test').Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Atlas reference', exact: true }).click()
  await expect(page.locator('.model-stage')).toHaveAttribute('data-model-ready', 'true')
}

test('hides and restores individual structures and show-all restores the whole set', async ({ page }) => {
  await openAtlas(page)
  const stage = page.locator('.model-stage')

  for (const structure of anatomy) {
    await page.getByRole('button', { name: `Hide ${structure.name}` }).click()
    await expect(stage).toHaveAttribute('data-visible-count', '241')
    await page.getByRole('button', { name: `Show ${structure.name}` }).click()
    await expect(stage).toHaveAttribute('data-visible-count', '242')
  }

  for (const structure of anatomy) {
    await page.getByRole('button', { name: `Hide ${structure.name}` }).click()
  }
  await expect(stage).toHaveAttribute('data-visible-count', '239')
  await expect(stage).toContainText('3 structures hidden')
  await page.getByRole('button', { name: 'Show all structures' }).click()
  await expect(stage).toHaveAttribute('data-visible-count', '242')
})

test('isolates representative structures and restores the previous visibility configuration', async ({ page }) => {
  await openAtlas(page)
  const stage = page.locator('.model-stage')
  await page.getByRole('button', { name: 'Hide Frontal bone' }).click()
  await page.getByRole('button', { name: 'Hide Mandible' }).click()
  await expect(stage).toHaveAttribute('data-visible-count', '240')

  for (const structure of anatomy) {
    await page.getByRole('button', { name: `Select ${structure.name}` }).click()
    await page.getByRole('button', { name: `Isolate ${structure.name}` }).click()
    await expect(stage).toHaveAttribute('data-isolation-id', structure.id)
    await expect(stage).toHaveAttribute('data-visible-count', '1')
    await page.getByRole('button', { name: 'Exit isolation' }).click()
    await expect(stage).toHaveAttribute('data-isolation-id', '')
    await expect(stage).toHaveAttribute('data-visible-count', '240')
  }

  await expect(page.getByRole('button', { name: 'Select Frontal bone' }).locator('..')).toContainText('Hidden')
  await expect(page.getByRole('button', { name: 'Select Mandible' }).locator('..')).toContainText('Hidden')
  await page.getByRole('button', { name: 'Show all structures' }).click()
  await expect(stage).toHaveAttribute('data-visible-count', '242')
})

test('synchronizes panel selection and filters using the available anatomy catalog', async ({ page }) => {
  await openAtlas(page)
  const stage = page.locator('.model-stage')
  const canvas = page.locator('.viewport canvas')

  await page.getByRole('button', { name: 'Select Left maxilla' }).click()
  await expect(stage).toHaveAttribute('data-selected-id', 'anatomy:bone:maxilla:left')
  const maxillaReferences = page.locator('.structure-information .reference-list')
  await expect(maxillaReferences.getByRole('link', { name: 'Anatomy & Physiology 2e: 7.2 The Skull' })).toHaveAttribute(
    'href', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull',
  )
  await expect(maxillaReferences).toContainText('Supports location, function | Reviewed')

  await page.getByRole('button', { name: `Select ${occipital.name}` }).click()
  await expect(stage).toHaveAttribute('data-selected-id', occipital.id)
  const occipitalReferences = page.locator('.structure-information .reference-list')
  await expect(occipitalReferences.getByRole('link', { name: 'Anatomy & Physiology 2e: 7.2 The Skull' })).toHaveAttribute(
    'href', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull',
  )
  await expect(occipitalReferences).toContainText('Supports location, function | Reviewed')

  await page.getByRole('button', { name: 'Select Right lacrimal bone' }).click()
  await expect(stage).toHaveAttribute('data-selected-id', 'anatomy:skeleton:fma53645')
  const lacrimalReferences = page.locator('.structure-information .reference-list')
  await expect(lacrimalReferences.getByRole('link', { name: 'Anatomy & Physiology 2e: 7.2 The Skull' })).toHaveAttribute(
    'href', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull',
  )
  await expect(lacrimalReferences).toContainText('Supports location, function | Reviewed')

  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('The 3D canvas has no visible bounds')
  await canvas.click({ position: { x: bounds.width * 0.5, y: bounds.height * 0.3 } })
  await expect(page.locator('.right-panel h2')).toHaveText('Body of sternum')
  await expect(stage).toHaveAttribute('data-selected-id', 'anatomy:skeleton:fma7487')

  await page.getByLabel('System filter').selectOption('Bone and joints')
  await expect(stage).toHaveAttribute('data-visible-count', '242')
  await expect(page.getByLabel('Region filter').locator('option')).toHaveText([
    'All regions', 'Skull', 'Neck', 'Spine', 'Thorax', 'Pelvis', 'Upper limbs', 'Lower limbs',
  ])
  await page.getByLabel('Region filter').selectOption('Skull')
  await expect(stage).toHaveAttribute('data-visible-count', '22')
  await expect(page.getByRole('heading', { name: 'Skull, 22 structures' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Cranial bones, 8 structures' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Facial bones, 14 structures' })).toBeVisible()

  await page.getByRole('button', { name: 'Select Left maxilla' }).click()
  await expect(stage).toHaveAttribute('data-selected-id', 'anatomy:bone:maxilla:left')
  await page.getByRole('button', { name: 'Select Right maxilla' }).click()
  await expect(stage).toHaveAttribute('data-selected-id', 'anatomy:bone:maxilla:right')

  await page.getByRole('button', { name: 'Select Left zygomatic bone' }).click()
  await expect(stage).toHaveAttribute('data-selected-id', 'anatomy:bone:zygomatic:left')
  await page.locator('.structure-control-section').getByRole('button', { name: 'Hide Left zygomatic bone' }).click()
  await expect(stage).toHaveAttribute('data-visible-count', '21')
  await page.locator('.structure-control-section').getByRole('button', { name: 'Show Left zygomatic bone' }).click()
  await expect(stage).toHaveAttribute('data-visible-count', '22')

  await page.getByLabel('Region filter').selectOption('Neck')
  await expect(stage).toHaveAttribute('data-visible-count', '1')
  await expect(page.getByRole('heading', { name: 'Subgroup not provided, 1 structure' })).toBeVisible()
  await page.getByRole('button', { name: 'Select Hyoid bone' }).click()
  await expect(stage).toHaveAttribute('data-selected-id', 'anatomy:skeleton:fma52749')
  await expect(page.locator('.structure-tags')).toContainText('Neck')
})

test('adjusts opacity while retaining selection on a translucent 3D structure', async ({ page }) => {
  await openAtlas(page)
  const stage = page.locator('.model-stage')

  await page.getByRole('button', { name: 'Select Mandible' }).click()
  const opacity = page.getByRole('slider', { name: 'Opacity for Mandible' })
  await opacity.focus()
  await opacity.press('Home')
  await expect(opacity).toHaveValue('15')
  await expect(page.locator('.right-panel')).toContainText('Opacity 15%')

  await page.getByRole('button', { name: 'Select Frontal bone' }).click()
  await page.getByRole('button', { name: 'Select Mandible' }).click()
  await expect(page.locator('.right-panel h2')).toHaveText('Mandible')
  await expect(stage).toHaveAttribute('data-selected-id', 'anatomy:bone:mandible')
  await expect(page.getByRole('slider', { name: 'Opacity for Mandible' })).toHaveValue('15')
})

test('keeps reference controls usable and the layout within mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openAtlas(page)
  await expect(page.locator('.sidebar-nav .nav-item')).toHaveCount(2)
  await expect(page.locator('.model-stage')).toHaveAttribute('data-model-ready', 'true')
  await page.getByRole('button', { name: 'Select Left zygomatic bone' }).click()
  await page.locator('.structure-index-section').getByRole('button', { name: 'Hide Left zygomatic bone' }).click()
  await expect(page.locator('.model-stage')).toHaveAttribute('data-visible-count', '241')
  await page.locator('.structure-index-section').getByRole('button', { name: 'Show Left zygomatic bone' }).click()
  await expect(page.locator('.model-stage')).toHaveAttribute('data-visible-count', '242')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})
