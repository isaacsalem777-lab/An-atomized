import { expect, test, type Page } from '@playwright/test'
import { structures } from '../src/data/anatomy'
import { getSkeletalChallenge, type SkeletalLessonId } from '../src/data/skeletalLessons'

async function openIdentification(page: Page, lesson = 'Skull') {
  await page.goto('/')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await expect(page.getByRole('button', { name: 'Atlas reference', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: `Open ${lesson} lesson`, exact: true }).click()
  const challenge = page.getByRole('region', { name: `${lesson} identification challenge` })
  await expect(challenge.getByRole('textbox', { name: 'Your answer' })).toBeEnabled({ timeout: 20_000 })
  return challenge
}

test('updates current and previous 3D targets only after a correct answer', async ({ page }) => {
  const challenge = await openIdentification(page)
  const answer = challenge.getByRole('textbox', { name: 'Your answer' })
  const previous = challenge.getByRole('region', { name: 'Previous target preview' })
  await expect(previous).toContainText('No previous bone')
  await answer.fill('incorrect')
  await answer.press('Enter')
  await expect(challenge.locator('.challenge-kicker')).toContainText('TARGET 01 /')
  await expect(previous).toContainText('No previous bone')

  await answer.fill(getSkeletalChallenge('skull').targets[0].answer)
  await answer.press('Enter')
  await expect(challenge.locator('.challenge-kicker')).toContainText('TARGET 02 /')
  await expect(previous).toContainText('Previous preview')
  await expect(previous.locator('canvas')).toBeVisible()
})

test('isolates the current highlight while switching between single and paired skull targets', async ({ page }) => {
  const challenge = await openIdentification(page)
  const stage = challenge.getByTestId('challenge-main-canvas')
  const answer = challenge.getByRole('textbox', { name: 'Your answer' })
  const { targets } = getSkeletalChallenge('skull')
  const paired = targets.findIndex(target => target.structureIds.length > 1)
  expect(paired).toBeGreaterThan(0)
  await expect(stage).toHaveAttribute('data-structure-count', String(targets[0].structureIds.length))
  const regionCount = await stage.getAttribute('data-visible-region-count')
  expect(Number(regionCount)).toBeGreaterThan(targets[0].structureIds.length)

  for (let index = 0; index < paired; index += 1) {
    await answer.fill(targets[index].answer)
    await answer.press('Enter')
    await expect(challenge.locator('.challenge-kicker')).toContainText(`TARGET ${String(index + 2).padStart(2, '0')} /`)
  }
  await expect(stage).toHaveAttribute('data-structure-count', String(targets[paired].structureIds.length))
  await expect(stage).toHaveAttribute('data-visible-region-count', regionCount!)
  await expect(challenge.getByText('Both left and right bones are highlighted.', { exact: false })).toBeVisible()
})

test('the approved lesson buttons cover the skeletal catalog and load the matching regional targets', async ({ page }) => {
  const regions: Array<[string, SkeletalLessonId]> = [
    ['Skull', 'skull'], ['Spine', 'spine'], ['Ribs', 'ribs'], ['Arms', 'arms'],
    ['Legs', 'legs'], ['Pelvis', 'pelvis'], ['Hands', 'hands'], ['Feet', 'feet'],
  ]
  expect(structures).toHaveLength(242)
  const catalog = new Set(structures.map(structure => structure.id))
  for (const [, id] of regions) {
    const { targets } = getSkeletalChallenge(id)
    expect(targets.length).toBeGreaterThan(0)
    for (const target of targets) {
      expect(target.structureIds.length).toBeGreaterThan(0)
      expect(target.structureIds.every(structureId => catalog.has(structureId))).toBe(true)
    }
  }

  const challenge = await openIdentification(page, 'Spine')
  await expect(challenge.getByTestId('challenge-main-canvas')).toHaveAttribute(
    'data-structure-count', String(getSkeletalChallenge('spine').targets[0].structureIds.length),
  )
  await challenge.getByRole('button', { name: 'Exit challenge' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Open .+ lesson$/ })).toHaveCount(regions.length)
  for (const [region] of regions) {
    await expect(page.getByRole('button', { name: `Open ${region} lesson`, exact: true })).toBeEnabled()
  }
})

test('rotates the rendered target without changing the active identification prompt', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const challenge = await openIdentification(page)
  const stage = challenge.getByTestId('challenge-main-canvas')
  const canvas = stage.locator('canvas')
  await expect(canvas).toBeVisible()
  const rect = await canvas.boundingBox()
  if (!rect) throw new Error('Challenge canvas has no bounds')
  const point = { x: rect.x + rect.width * 0.3, y: rect.y + rect.height * 0.32 }
  const before = await canvas.screenshot()
  await page.mouse.move(point.x, point.y)
  await page.mouse.down()
  await page.mouse.move(point.x + 100, point.y + 55, { steps: 12 })
  await page.mouse.up()
  await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(false)
  await expect(challenge.locator('.challenge-kicker')).toContainText('TARGET 01 /')
  await expect(stage).toHaveAttribute('data-structure-count', '1')
})

test('keeps the mobile challenge input, keyboard and navigation usable without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const challenge = await openIdentification(page)
  const answer = challenge.getByRole('textbox', { name: 'Your answer' })
  const keyboard = challenge.getByRole('group', { name: 'On-screen keyboard' })
  await expect(keyboard).toBeVisible()
  await answer.fill(getSkeletalChallenge('skull').targets[0].answer)
  await challenge.getByRole('button', { name: 'Submit answer' }).click()
  await expect(challenge.locator('.challenge-kicker')).toContainText('TARGET 02 /')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await challenge.getByRole('button', { name: 'Exit challenge' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
})
