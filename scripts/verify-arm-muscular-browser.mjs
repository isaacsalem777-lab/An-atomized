import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { setTimeout } from 'node:timers/promises'
import { join, resolve } from 'node:path'
import { chromium, expect } from '@playwright/test'

const port = Number(process.argv[2])
assert(port >= 1024 && port <= 65535, 'Pass the explicitly granted loopback port')
assert(process.argv[3], 'Pass an evidence output directory')
const rejectProgressWrite = process.argv.includes('--reject-progress-write')
const evidence = resolve(process.argv[3])
await mkdir(evidence, { recursive: true })
const startGate = process.env.ANATOMIZED_ARM_START_GATE
if (startGate) {
  const deadline = Date.now() + 15000
  while (!existsSync(startGate)) {
    assert(Date.now() < deadline, 'Browser START receipt was not recorded')
    await setTimeout(100)
  }
}
const snapshot = JSON.parse(await readFile('docs/m3/runtime-coverage.json', 'utf8'))
const arm = snapshot.records.filter(row => row.lessons.includes('arm'))
const needed = new Set(['Brachialis', 'Brachioradialis', 'Coracobrachialis', 'Anconeus', 'Pronator quadratus'])
assert.equal(arm.filter(row => needed.has(row.name)).length, needed.size)
const prerequisite = snapshot.records.filter(row => row.lessons.includes('head-neck-identification')).map(row => row.id)
const report = { targets: arm.length, workers: 1, port, rejectProgressWrite, timings: {}, checkpoints: {} }
const app = `http://127.0.0.1:${port}/`
const browser = await chromium.launch({ args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const stopCheck = setInterval(() => {
  if (existsSync(join(evidence, 'STOP'))) void browser.close()
}, 500)

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  await context.addInitScript(targetIds => {
    const key = 'an-atomized-progress'
    if (localStorage.getItem(key)) return
    localStorage.setItem(key, JSON.stringify({
      schemaVersion: 1, chapters: {},
      muscularMilestone3: {
        'head-neck-identification': {
          version: 2, targetIds,
          identification: { correct: targetIds.length, total: targetIds.length, durationMs: 0 },
        },
      },
    }))
  }, prerequisite)
  let page = await context.newPage()
  page.setDefaultTimeout(30000)
  page.on('pageerror', error => console.error('PAGE ERROR', error.message))

  const input = () => page.getByLabel('Your answer')
  const phase = () => page.locator('[aria-label="Anatomy identification challenge"]')
  const position = () => page.getByRole('progressbar')
  const facts = () => page.getByRole('region', { name: 'Identified muscle anatomy' })
  const stage = () => page.locator('.model-stage')
  const checkReady = async () => {
    await expect(stage()).toHaveAttribute('data-muscular-ready', 'true', { timeout: 60000 })
    await expect(stage()).toHaveAttribute('data-muscular-render-plan-ready', 'true')
    await expect(stage().locator('canvas')).toBeVisible()
    await expect(input()).toBeEnabled()
  }
  const open = async (expectQuiz = true) => {
    await page.goto(app)
    await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
    await page.getByRole('button', { name: /open muscular/i }).click()
    const before = performance.now()
    await page.getByRole('button', { name: 'Open Arm lesson', exact: true }).click()
    if (expectQuiz) await checkReady()
    return Math.round(performance.now() - before)
  }
  const submit = async value => {
    await input().fill(value)
    await page.getByRole('button', { name: 'Submit answer', exact: true }).click()
  }
  const next = () => page.getByRole('button', { name: 'Next target', exact: true }).click()
  const bundles = ['arm-flexors', 'anconeus-muscle', 'pronator-quadratus-muscle']
  const assets = bundles.map(bundle => page.waitForResponse(
    response => response.url().endsWith(`/${bundle}.glb`) && response.ok(), { timeout: 100000 },
  ))
  report.timings.coldArmReadyMs = await open()
  report.checkedBundles = await Promise.all(assets.map(async (response, index) => {
    const bundle = bundles[index]
    const data = await (await response).body()
    const manifest = JSON.parse(await readFile(`public/assets/anatomy/muscular/${bundle}.manifest.json`, 'utf8'))
    const sha256 = createHash('sha256').update(data).digest('hex')
    assert.equal(sha256, manifest.meshes[0].sha256, bundle)
    return { bundle, sha256, bytes: data.byteLength }
  }))
  await expect(position()).toHaveAttribute('aria-valuemax', String(arm.length))
  await expect(phase()).toHaveAttribute('data-mode', 'learn')
  console.log('Arm ready:', arm.length, 'targets,', report.timings.coldArmReadyMs, 'ms')

  for (const [i, row] of arm.entries()) {
    await expect(position()).toHaveAttribute('aria-valuenow', String(i + 1))
    await expect(phase().locator('.muscular-typing-example')).toHaveText(row.name)
    if (needed.has(row.name)) await stage().screenshot({ path: join(evidence, `learn-${row.name.toLowerCase()}.png`) })
    await submit(row.name)
    await expect(facts()).toBeVisible()
    await next()
  }
  await expect(phase()).toHaveAttribute('data-mode', 'test')
  console.log('Learn completed; Test started')
  await expect(phase().locator('.muscular-typing-example')).toHaveCount(0)
  await checkReady()

  for (const [i, row] of arm.entries()) {
    await expect(position()).toHaveAttribute('aria-valuenow', String(i + 1))
    if (row.name === 'Brachialis') {
      await submit('brachialis left')
      await expect(page.getByRole('status').filter({ hasText: 'Not quite. Try again.' })).toBeVisible()
      await expect(facts()).toHaveCount(0)
      await submit('brachialis muscle right')
      await expect(facts()).toBeVisible()
      const stored = await context.storageState()
      await context.close()
      const restart = await browser.newContext({
        viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', storageState: stored,
      })
      page = await restart.newPage()
      await open()
      await expect(phase()).toHaveAttribute('data-mode', 'test')
      await expect(position()).toHaveAttribute('aria-valuenow', String(i + 1))
      await expect(input()).toHaveValue('brachialis muscle right')
      await expect(facts()).toBeVisible()
      report.checkpoints.reopenedAcceptedBrachialis = true
      console.log('Accepted brachialis review restored in new context')
    } else {
      await submit(row.name)
      await expect(facts()).toBeVisible()
    }
    if (rejectProgressWrite && i === arm.length - 1) {
      await page.evaluate(() => {
        const setItem = Storage.prototype.setItem
        Storage.prototype.setItem = function (key, value) {
          if (this === localStorage && key === 'an-atomized-progress') {
            throw new DOMException('Injected progress write failure', 'QuotaExceededError')
          }
          setItem.call(this, key, value)
        }
      })
    }
    await next()
  }
  await expect(page.getByText(`Identification ${arm.length} / ${arm.length + 1}`)).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('an-atomized-progress')).muscularMilestone3.arm)
  if (rejectProgressWrite) {
    await expect(page.getByRole('heading', { name: 'Lesson results' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toHaveCount(0)
    await expect(page.getByRole('alert')).toContainText('Progress could not be saved')
    assert.equal(saved, undefined, 'the failed write must leave mastery unearned')
  } else {
    await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
    assert.deepEqual(saved.targetIds, arm.map(row => row.id))
    assert.equal(saved.identification.correct, arm.length)
    await open(false)
    await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
  }
  await page.getByRole('button', { name: 'Replay lesson' }).click()
  await expect(phase()).toHaveAttribute('data-mode', 'learn')
  await expect(position()).toHaveAttribute('aria-valuenow', '1')
  report.pass = true
} finally {
  clearInterval(stopCheck)
  await browser.close()
  await writeFile(join(evidence, 'arm-browser-result.json'), JSON.stringify(report, null, 2) + '\n')
}
