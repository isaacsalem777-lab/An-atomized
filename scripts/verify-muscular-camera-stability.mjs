import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout } from 'node:timers/promises'

const port = Number(process.argv[2])
const artifactDir = process.argv[3]
const expectReset = process.argv.includes('--expect-reset')
assert(port >= 1024 && port <= 65535 && artifactDir, 'Explicit Bot5 port and artifact directory are required')
await mkdir(artifactDir, { recursive: true })
const gate = process.env.ANATOMIZED_ARM_START_GATE
if (gate) {
  const deadline = Date.now() + 15000
  while (!existsSync(gate)) {
    assert(Date.now() < deadline, 'Browser START receipt was not recorded')
    await setTimeout(100)
  }
}

const snapshot = JSON.parse(await readFile('docs/m3/runtime-coverage.json', 'utf8'))
const headNeck = snapshot.records.filter(row => row.lessons.includes('head-neck-identification')).map(row => row.id)
const browser = await chromium.launch({ args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const exitOnStop = setInterval(() => {
  if (existsSync(join(artifactDir, 'STOP'))) void browser.close()
}, 500)
const report = { port, workerCount: 1, expectReset }
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  await context.addInitScript(targetIds => {
    localStorage.setItem('an-atomized-progress', JSON.stringify({
      schemaVersion: 1, chapters: {}, muscularMilestone3: {
        'head-neck-identification': { version: 2, targetIds, identification: { correct: targetIds.length, total: targetIds.length, durationMs: 0 } },
      },
    }))
  }, headNeck)
  const page = await context.newPage()
  await page.goto('http://127.0.0.1:' + port + '/')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: /open muscular/i }).click()
  await page.getByRole('button', { name: 'Open Arm lesson', exact: true }).click()
  const stage = page.locator('.model-stage')
  const canvas = stage.locator('canvas')
  const input = page.getByLabel('Your answer')
  await expect(stage).toHaveAttribute('data-muscular-ready', 'true', { timeout: 60000 })
  await expect(input).toBeEnabled()
  const waitPaint = () => page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const screenshot = async name => {
    await waitPaint()
    return canvas.screenshot({ path: join(artifactDir, name + '.png') })
  }
  const initial = await screenshot('1-initial')
  const bounds = await canvas.boundingBox()
  assert(bounds)
  const dragX = bounds.x + bounds.width * .5
  const dragY = bounds.y + bounds.height * .5
  await page.mouse.move(dragX, dragY)
  await page.mouse.down()
  await page.mouse.move(dragX + 125, dragY + 20, { steps: 12 })
  await page.mouse.up()
  const rotated = await screenshot('2-rotated')
  assert(!rotated.equals(initial), 'Orbit drag must change the visible model')
  await input.fill('b')
  await expect(input).toHaveValue('b')
  const typed = await screenshot('3-typed')
  report.keystrokeRetainedRotation = typed.equals(rotated)
  report.keystrokeReturnedToInitial = typed.equals(initial)
  await page.getByRole('button', { name: 'Reset camera', exact: true }).click()
  const reset = await screenshot('4-reset')
  report.resetReturnedToInitial = reset.equals(initial)
  console.log(JSON.stringify(report, null, 2))
  assert.equal(report.keystrokeRetainedRotation, !expectReset, 'typing must honor the expected camera behavior')
  assert.equal(report.keystrokeReturnedToInitial, expectReset, 'the frame must match the expected angle')
  assert.equal(report.resetReturnedToInitial, true, 'the Reset camera control must still restore the home position')
  report.pass = true
} finally {
  clearInterval(exitOnStop)
  await browser.close()
  await writeFile(join(artifactDir, 'camera-browser-result.json'), JSON.stringify(report, null, 2) + '\n')
}
