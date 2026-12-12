import { spawn, execFileSync } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { chromium, expect } from '@playwright/test'

const PORT = 4183
const BASE_URL = `http://127.0.0.1:${PORT}`
const OUT_DIR = path.resolve('docs/integration/screenshots')

const server = spawn(`npm run dev -- --host 127.0.0.1 --port ${PORT} --strictPort`, {
  cwd: process.cwd(),
  shell: true,
  stdio: 'ignore',
  detached: true,
})

async function waitForServer() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(BASE_URL)
      if (response.ok) return
    } catch {
      // Vite has not bound the port yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error(`Dev server did not become ready at ${BASE_URL}`)
}

function stopServer() {
  if (!server.pid) return
  try {
    execFileSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
  } catch {
    // The process may already have exited.
  }
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  await waitForServer()

  const browser = await chromium.launch({ headless: true })
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
    const page = await context.newPage()
    const shot = (name) => page.screenshot({ path: path.join(OUT_DIR, name), animations: 'disabled' })

    // Title
    await page.goto(BASE_URL)
    await expect(page.getByRole('heading', { name: 'AN-ATOMIZED' })).toBeVisible()
    await shot('01-title.png')

    // Chapter selection
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Choose a chapter' })).toBeVisible()
    await shot('02-chapter-selection.png')

    // Anatomy viewer
    await page.getByRole('button', { name: 'Open Skeleton' }).click()
    await page.getByRole('button', { name: 'Atlas reference', exact: true }).click()
    await expect(page.locator('.model-stage')).toHaveAttribute('data-model-ready', 'true', { timeout: 90_000 })
    await page.waitForTimeout(1200)
    await shot('03-anatomy-viewer.png')

    // Learn + Practice (generic lesson keeps the full milestone-1 phase flow)
    await page.goto(BASE_URL)
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.getByRole('button', { name: 'Open Skeleton' }).click()
    await page.getByRole('button', { name: 'Open Spine lesson' }).click()
    await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Learn')
    await shot('04-learn.png')

    await page.getByRole('button', { name: 'Start Practice' }).click()
    await expect(page.locator('.lesson-phase-step.is-current')).toHaveText('Practice')
    await shot('05-practice.png')

    // Skull challenge
    await page.goto(BASE_URL)
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.getByRole('button', { name: 'Open Skeleton' }).click()
    await page.getByRole('button', { name: 'Open Skull lesson' }).click()
    await expect(page.getByRole('heading', { name: 'Name this bone' })).toBeVisible()
    await shot('06-challenge.png')

    // Completion via a generic lesson attempt
    await page.goto(BASE_URL)
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await page.getByRole('button', { name: 'Open Skeleton' }).click()
    await page.getByRole('button', { name: 'Open Spine lesson' }).click()
    await page.getByRole('button', { name: 'Start Practice' }).click()
    await page.getByRole('button', { name: 'Start Challenge' }).click()
    const stageText = await page.locator('.challenge-stage-count').textContent()
    const total = Number(stageText?.split('/')[1]?.trim() ?? '0')
    if (!Number.isFinite(total) || total < 2) throw new Error(`Unexpected challenge stage count: ${stageText}`)
    for (let index = 0; index < total; index += 1) {
      await page.locator('#challenge-answer').fill('not an anatomical structure')
      await page.locator('#challenge-answer').press('Enter')
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
      await page.getByRole('button', { name: 'Continue' }).click()
    }
    await expect(page.getByRole('heading', { name: 'Lesson Review' })).toBeVisible()
    await shot('07-completion.png')

    await context.close()
    console.log(`Wrote bot10 screenshots to ${OUT_DIR}`)
  } finally {
    await browser.close()
    stopServer()
  }
}

main().catch((error) => {
  stopServer()
  console.error(error)
  process.exitCode = 1
})
