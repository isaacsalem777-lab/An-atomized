import { expect, test, type Page } from '@playwright/test'
import { structures } from '../src/data/anatomy'
import { getSkeletalChallenge } from '../src/data/skeletalLessons'

const representativeStructures = [
  ['Frontal bone', 'anatomy:bone:frontal', 'frontal-bone', 'FMA52734'],
  ['Left zygomatic bone', 'anatomy:bone:zygomatic:left', 'left-zygomatic-bone', 'FMA52893'],
  ['Sixth cervical vertebra (C6)', 'anatomy:skeleton:fma12524', 'sixth-cervical-vertebra-c6', 'FMA12524'],
  ['Body of sternum', 'anatomy:skeleton:fma7487', 'body-of-sternum', 'FMA7487'],
  ['Right hip bone', 'anatomy:skeleton:fma16586', 'right-hip-bone', 'FMA16586'],
  ['Left humerus', 'anatomy:skeleton:fma23131', 'left-humerus', 'FMA23131'],
  ['Left femur', 'anatomy:skeleton:fma24475', 'left-femur', 'FMA24475'],
  ['Right lower costal cartilages', 'anatomy:skeleton:bodyparts3d-bp28', 'right-lower-costal-cartilages', 'BP28'],
] as const

async function openSkull(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skull lesson', exact: true }).click()
  return page.getByRole('region', { name: 'Skull identification challenge' })
}

test('loads the source model for the approved route and preserves catalog identities', async ({ page }) => {
  let release = () => {}
  const load = new Promise<void>(resolve => { release = resolve })
  await page.route('**/skeleton.glb', async route => { await load; await route.continue() })
  const challenge = await openSkull(page)
  await expect(page).toHaveTitle('AN-ATOMIZED')
  try {
    await expect(challenge.getByText('Loading and validating the skeleton model…')).toBeVisible()
    await expect(challenge.getByRole('textbox', { name: 'Your answer' })).toBeDisabled()
  } finally {
    release()
  }
  await expect(challenge.getByRole('textbox', { name: 'Your answer' })).toBeEnabled({ timeout: 20_000 })
  expect(structures).toHaveLength(242)
  for (const [name, id, meshId, externalId] of representativeStructures) {
    const structure = structures.find(item => item.id === id)
    expect(structure?.name).toBe(name)
    expect(structure?.meshAssociations.map(item => item.sourceMeshId)).toContain(meshId)
    expect(structure?.externalIds?.map(item => item.identifier)).toContain(externalId)
  }
})

test('highlight, attribution, and answer controls stay available while changing targets', async ({ page }) => {
  const challenge = await openSkull(page)
  const asset = challenge.getByRole('link', { name: /BodyParts3D.*CC BY-SA 2\.1 JP/ })
  await expect(asset).toHaveAttribute('href', 'https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en')
  const answer = challenge.getByRole('textbox', { name: 'Your answer' })
  const model = challenge.getByTestId('challenge-main-canvas')
  await expect(answer).toBeEnabled({ timeout: 20_000 })
  await expect(model.locator('canvas')).toBeVisible()
  const { targets } = getSkeletalChallenge('skull')
  for (const [index, target] of targets.slice(0, 2).entries()) {
    await expect(model).toHaveAttribute('data-structure-count', String(target.structureIds.length))
    await answer.fill(target.answer)
    await challenge.getByRole('button', { name: 'Submit answer' }).click()
    await expect(challenge.locator('.challenge-kicker')).toContainText(`TARGET 0${index + 2} /`)
  }
  await expect(challenge.getByRole('region', { name: 'Previous target preview' }).locator('canvas')).toBeVisible()
})

test('releases the viewport on navigation and reloads the model when the lesson is reopened', async ({ page }) => {
  let requests = 0
  await page.route('**/skeleton.glb', async route => { requests += 1; await route.continue() })
  const challenge = await openSkull(page)
  const answer = challenge.getByRole('textbox', { name: 'Your answer' })
  await expect(answer).toBeEnabled({ timeout: 20_000 })
  const previousRequests = requests
  await challenge.getByRole('button', { name: 'Exit challenge' }).click()
  await expect(page.getByTestId('challenge-main-canvas')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Open Skull lesson', exact: true }).click()
  await expect(answer).toBeEnabled({ timeout: 20_000 })
  expect(requests).toBeGreaterThan(previousRequests)
})

test('navigation remains usable at desktop and mobile widths', async ({ page }) => {
  for (const [width, height] of [[1280, 900], [390, 844]]) {
    await page.setViewportSize({ width, height })
    const challenge = await openSkull(page)
    await expect(challenge.getByRole('group', { name: 'On-screen keyboard' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await challenge.getByRole('button', { name: 'Exit challenge' }).click()
    await page.getByRole('button', { name: 'Back to chapters' }).click()
    await page.getByRole('button', { name: 'Back to title' }).click()
    await expect(page.getByRole('button', { name: 'Unseal archive', exact: true })).toBeVisible()
  }
})

test('reports a missing GLB and retries the complete model load', async ({ page }) => {
  let fail = true
  let retryRequests = 0
  await page.route('**/skeleton.glb', async route => {
    if (fail) return route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not found' })
    retryRequests += 1
    return route.continue()
  })
  const challenge = await openSkull(page)
  const model = challenge.getByTestId('challenge-main-canvas')
  const answer = challenge.getByRole('textbox', { name: 'Your answer' })
  await expect(challenge.getByRole('alert')).toContainText('HTTP 404')
  await expect(answer).toBeDisabled()
  await expect(model).not.toHaveAttribute('data-structure-count')

  fail = false
  await challenge.getByRole('button', { name: 'Retry loading model' }).click()
  await expect(answer).toBeEnabled({ timeout: 20_000 })
  await expect(model).toHaveAttribute('data-structure-count', '1')
  expect(retryRequests).toBeGreaterThan(0)
})

test('reports invalid GLB data without treating it as an empty model', async ({ page }) => {
  await page.route('**/skeleton.glb', route => route.fulfill({
    status: 200, contentType: 'application/octet-stream', body: 'this is not valid GLB data',
  }))
  const challenge = await openSkull(page)
  await expect(challenge.getByRole('alert')).toContainText('not a valid binary glTF file')
  await expect(challenge.getByRole('textbox', { name: 'Your answer' })).toBeDisabled()
  await expect(challenge.getByTestId('challenge-main-canvas')).not.toHaveAttribute('data-structure-count')
})

test('reports a GLB server failure distinctly from missing or invalid data', async ({ page }) => {
  await page.route('**/skeleton.glb', route => route.fulfill({
    status: 503, contentType: 'text/plain', body: 'Temporarily unavailable',
  }))
  const challenge = await openSkull(page)
  await expect(challenge.getByRole('alert')).toContainText('HTTP 503')
  await expect(challenge.getByRole('alert')).not.toContainText(/HTTP 404|not a valid binary glTF/)
  await expect(challenge.getByRole('textbox', { name: 'Your answer' })).toBeDisabled()
})

test('explains unavailable WebGL 2 and keeps non-3D navigation available', async ({ page }) => {
  await page.addInitScript(`
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (type === 'webgl2') return null
      return getContext.call(this, type, ...args)
    }
  `)
  const challenge = await openSkull(page)
  await expect(challenge.getByText('3D rendering is unavailable', { exact: true })).toBeVisible()
  await expect(challenge.getByRole('textbox', { name: 'Your answer' })).toBeDisabled()
  await expect(challenge.getByTestId('challenge-main-canvas')).not.toHaveAttribute('data-structure-count')
  await challenge.getByRole('button', { name: 'Exit challenge' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
})
