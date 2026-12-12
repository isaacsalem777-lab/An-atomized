import { expect, test } from '@playwright/test'
import { getSkeletalChallenge } from '../src/data/skeletalLessons'

const regions = [
  ['Skull', 'frontal'],
  ['Spine', 'Atlas (C1)'],
  ['Ribs', 'first rib'],
  ['Arms', 'clavicle'],
  ['Legs', 'femur'],
  ['Pelvis', 'hip bone'],
  ['Hands', 'scaphoid'],
  ['Feet', 'talus'],
] as const

for (const [region, firstAnswer] of regions) {
  test(`${region} opens directly into regional identification`, async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('ascii-art')).toHaveCount(0)
    await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Progress', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: 'Open Skeleton' }).click()
    await expect(page.getByRole('button', { name: 'Atlas reference', exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Progress', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: `Open ${region} lesson` }).click()

    const challenge = page.getByRole('region', { name: `${region} identification challenge` })
    await expect(challenge.getByRole('heading', { name: 'Name this bone' })).toBeVisible()
    await expect(challenge.getByRole('group', { name: 'On-screen keyboard' })).toBeVisible()
    const answer = challenge.getByRole('textbox', { name: 'Your answer' })
    await expect(answer).toBeEnabled({ timeout: 20_000 })
    const viewport = page.viewportSize()!
    expect(await challenge.getByTestId('challenge-main-canvas').boundingBox()).toMatchObject({
      x: 0, y: 0, width: viewport.width, height: viewport.height,
    })
    await expect(challenge.getByRole('region', { name: 'Previous target preview' })).toBeVisible()
    await expect(challenge.locator('.challenge-model-count')).toHaveCount(0)
    if (region === 'Feet') {
      const model = challenge.getByTestId('challenge-main-canvas')
      await expect(model).toHaveAttribute('data-visible-region-count', '27')
      await expect(model).toHaveAttribute('data-structure-count', '1')
    }
    if (region === 'Hands') {
      const model = challenge.getByTestId('challenge-main-canvas')
      await expect(model).toHaveAttribute('data-hand', 'right')
      await expect(model).toHaveAttribute('data-visible-region-count', '27')
      await expect(model).toHaveAttribute('data-structure-count', '1')
      await expect(challenge.getByText('Right hand', { exact: true })).toBeVisible()
    }
    await answer.fill(firstAnswer)
    await challenge.getByRole('button', { name: 'Submit answer' }).click()
    if (region === 'Pelvis') {
      await expect(challenge.getByRole('heading', { name: 'Pelvis Challenge Complete' })).toBeVisible()
      await challenge.getByRole('button', { name: 'Return to lessons' }).click()
    } else {
      await expect(challenge.locator('.challenge-answer-card .challenge-kicker')).toContainText('TARGET 02 /')
      await challenge.getByRole('button', { name: 'Exit challenge' }).click()
    }
    await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
  })
}

test('Hand targets cover each hand in order without pairing sides', () => {
  const { targets } = getSkeletalChallenge('hands')
  expect(targets.map(target => target.hand)).toEqual([
    ...Array(27).fill('right'),
    ...Array(27).fill('left'),
  ])
  expect(targets.every(target => target.structureIds.length === 1)).toBe(true)
  expect(new Set(targets.flatMap(target => target.structureIds)).size).toBe(54)
})
