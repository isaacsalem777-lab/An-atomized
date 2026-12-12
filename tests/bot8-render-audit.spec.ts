import { expect, test, type Page } from '@playwright/test'
import { HEAD_NECK_LESSON_ID, HEAD_NECK_REQUIRED_IDS } from '../src/data/headNeckCurriculum'
import { muscleStructuresById } from '../src/data/muscleAnatomy'
import { parseMuscleId } from '../src/data/muscleIds'
import type { AnatomyId } from '../src/data/anatomy'

// Mirror muscularCurriculumSource's head/neck progression so the seeded resume
// checkpoint uses the exact storage key the lesson reads.
const eligibleIds = HEAD_NECK_REQUIRED_IDS.filter(id => muscleStructuresById.has(id))
const headStartingGroups = [
  'masseter',
  'temporalis',
  'sternocleidomastoid',
  'orbicularis-oculi',
  'orbicularis-oris',
  'buccinator',
  'zygomaticus-major',
  'levator-scapulae',
]
const headPriority = new Map(headStartingGroups.map((group, index) => [group, index]))
const otherWholeMuscle = headStartingGroups.length

function headTargetPriority(id: string): number {
  const muscle = parseMuscleId(id)
  if (!muscle) return otherWholeMuscle
  if (muscle.subdivisionSlug) return otherWholeMuscle + 1
  return headPriority.get(muscle.groupSlug) ?? otherWholeMuscle
}

const playableIds = [...eligibleIds].sort((a, b) => headTargetPriority(a) - headTargetPriority(b))
let revision = 2166136261
for (const character of JSON.stringify(eligibleIds)) {
  revision = Math.imul(revision ^ character.charCodeAt(0), 16777619)
}
const checkpointKey = JSON.stringify([
  'an-atomized-muscle-resume-v1', true, HEAD_NECK_LESSON_ID, (revision >>> 0).toString(16), playableIds,
])

function checkpointFor(index: number) {
  return {
    guided: true,
    index,
    answer: '',
    awaitingContinue: false,
    results: playableIds.slice(0, index).map(id => ({
      structureId: id,
      originalAnswer: muscleStructuresById.get(id)!.name,
      normalizedAnswer: muscleStructuresById.get(id)!.name.toLowerCase(),
      expectedName: muscleStructuresById.get(id)!.name,
      correct: true,
      durationMs: 0,
    })),
    wrongAttempts: 0,
    elapsedMs: 0,
  }
}

async function openTarget(page: Page, id: AnatomyId) {
  const index = playableIds.indexOf(id)
  expect(index, `target ${id} must be playable`).toBeGreaterThanOrEqual(0)

  await page.addInitScript(({ key, checkpoint }) => {
    window.localStorage.setItem(key, JSON.stringify(checkpoint))
  }, { key: checkpointKey, checkpoint: checkpointFor(index) })

  await page.goto('/?preview=all')
  await expect(page).toHaveTitle('AN-ATOMIZED')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: /open muscular/i }).click()
  await page.getByRole('button', { name: /open head neck identification lesson/i }).click()
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-ready', 'true', { timeout: 30_000 })
  await expect(page.locator('.challenge-main-canvas')).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(index + 1))
  await expect(page.locator('.muscular-typing-example')).toContainText(muscleStructuresById.get(id)!.name)
  await page.waitForTimeout(1200)
  await page.addStyleTag({
    content: '.view-controls, .model-label, .scene-mode-indicator, .viewport-footer { display: none !important; }',
  })
}

const targets: readonly [string, AnatomyId][] = [
  ['deep-cervical', 'anatomy:muscle:semispinalis-cervicis:left'],
  ['longissimus-cervicis', 'anatomy:muscle:longissimus-cervicis:left'],
  ['transverse-arytenoid', 'anatomy:muscle:transverse-arytenoid:unpaired'],
  ['oblique-arytenoid-left', 'anatomy:muscle:oblique-arytenoid:left'],
  ['oblique-arytenoid-right', 'anatomy:muscle:oblique-arytenoid:right'],
]

for (const [slug, id] of targets) {
  test(`captures ${slug} with head/neck X-ray highlighting`, async ({ page }) => {
    test.setTimeout(90_000)
    await openTarget(page, id)
    await page.locator('.challenge-main-canvas canvas').screenshot({
      path: `test-results/bot8-render-audit/${slug}.png`,
    })
    const stage = page.locator('.model-stage')
    await expect(stage).toHaveAttribute('data-layer', 'muscular')
    await expect(stage).toHaveAttribute('data-muscular-selected-id', '')
  })
}

test('wireframe toggle updates the head/neck muscular layer', async ({ page }) => {
  test.setTimeout(90_000)
  await openTarget(page, 'anatomy:muscle:semispinalis-cervicis:left')
  const clip = (await page.locator('.challenge-main-canvas canvas').boundingBox())!
  const capture = (name: string) => page.screenshot({
    clip,
    path: `test-results/bot8-render-audit/${name}.png`,
  })
  const before = await capture('wireframe-before')
  await page.waitForTimeout(600)
  const baseline = await capture('wireframe-baseline')
  await page.locator('.view-controls button[aria-label="Toggle wireframe"]').evaluate(el => (el as HTMLButtonElement).click())
  await page.waitForTimeout(600)
  const after = await capture('wireframe-after')
  test.info().attach('muscular-wireframe-before', { body: before, contentType: 'image/png' })
  test.info().attach('muscular-wireframe-baseline', { body: baseline, contentType: 'image/png' })
  test.info().attach('muscular-wireframe-after', { body: after, contentType: 'image/png' })
  expect(Buffer.compare(before, after), 'wireframe toggle made no visible change in the muscular layer').not.toBe(0)
})
