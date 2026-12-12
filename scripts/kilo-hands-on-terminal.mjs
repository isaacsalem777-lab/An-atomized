import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'

const BASE_URL = process.env.KILO_BASE_URL || 'http://127.0.0.1:4318'
const OUT_DIR = process.env.KILO_SHOT_DIR || 'checkout/-creative-review/quality-correction/kilo-terminal'

const log = (...a) => console.log('[kilo-hands-on]', ...a)

async function visibleLabels(page, tag) {
  try {
    const heads = await page.getByRole('heading').allInnerTexts()
    const buttons = await page.getByRole('button').allInnerTexts()
    log(tag, 'headings=', JSON.stringify(heads))
    log(tag, 'buttons=', JSON.stringify(buttons.map((b) => b.replace(/\s+/g, ' ').trim()).filter(Boolean)))
  } catch (e) {
    log(tag, 'label-scan-error', e.message)
  }
}

async function dumpText(page, tag) {
  try {
    const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ').trim()
    log(tag, 'BODY=', body.slice(0, 600))
    const live = await page.locator('[role=status], [aria-live], .feedback, [class*=feedback], [class*=status], [class*=result]').allInnerTexts().catch(() => [])
    if (live.length) log(tag, 'STATUS=', JSON.stringify(live.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean)))
    const target = await page.locator('[class*=target], [class*=prompt], [data-target], [data-answer]').first().innerText().catch(() => '')
    if (target) log(tag, 'TARGET=', target.replace(/\s+/g, ' ').trim().slice(0, 200))
  } catch (e) {
    log(tag, 'text-dump-error', e.message)
  }
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  const report = { base: BASE_URL, steps: [], notes: [] }
  log('runner pid=', process.pid, 'base=', BASE_URL)
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') report.notes.push('console.error: ' + m.text()) })
    const shot = async (name) => { const p = path.join(OUT_DIR, name); await page.screenshot({ path: p, animations: 'disabled' }); report.steps.push(name); log('shot', p) }

    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(1500)
    await visibleLabels(page, 'title')
    await shot('01-title.png')

    // Enter the app (terminal build uses "UNSEAL ARCHIVE")
    const startBtn = page.getByRole('button', { name: /unseal|unseat|archive|start|enter|begin/i }).first()
    if (await startBtn.count()) { log('entry button:', (await startBtn.innerText()).replace(/\s+/g, ' ').trim()); await startBtn.click(); await page.waitForTimeout(1000) }
    await visibleLabels(page, 'chapters')
    await shot('02-chapters.png')

    // Drill into the Muscular chapter, then open the Head & Neck lesson.
    const chapterBtn = page.getByRole('button', { name: /muscular/i }).first()
    if (await chapterBtn.count()) { log('chapter:', (await chapterBtn.innerText()).replace(/\s+/g, ' ').trim().slice(0, 60)); await chapterBtn.click(); await page.waitForTimeout(1000) }
    await visibleLabels(page, 'lessons')
    await shot('03-lessons.png')

    const lessonBtn = page.getByRole('button', { name: /head\s*(?:&|and)?\s*neck/i }).first()
    let opened = false
    if (await lessonBtn.count()) { await lessonBtn.click(); opened = true; log('opened head/neck lesson by name') }
    if (!opened) {
      const anyLesson = page.getByRole('button', { name: /open .* lesson|lesson/i }).first()
      if (await anyLesson.count()) { await anyLesson.click(); opened = true; log('opened a lesson (fallback):', await anyLesson.innerText().catch(() => '?')) }
    }
    await page.waitForTimeout(1200)
    await visibleLabels(page, 'lesson')
    await dumpText(page, 'lesson')
    await shot('04-lesson-learn.png')

    // Learn -> Practice/Test transition
    const practiceBtn = page.getByRole('button', { name: /start practice|practice/i }).first()
    if (await practiceBtn.count()) { await practiceBtn.click(); await page.waitForTimeout(900) }
    await visibleLabels(page, 'practice')
    await shot('04-practice.png')

    // Keyboard input into the answer field (if present)
    const answer = page.locator('#challenge-answer, input[type=text], textarea').first()
    if (await answer.count()) {
      await answer.click()
      await page.keyboard.type('Splenius capitis')
      await page.waitForTimeout(400)
      await shot('05-keyboard-typed.png')
      report.notes.push('typed answer via keyboard into ' + (await answer.getAttribute('id') || 'input'))
      // Submit a deliberately wrong answer to observe incorrect feedback
      await answer.fill('definitely not a muscle')
      await answer.press('Enter')
      await page.waitForTimeout(800)
      await visibleLabels(page, 'after-submit')
      await dumpText(page, 'after-submit')
      await shot('06-incorrect-feedback.png')
    } else {
      report.notes.push('no answer input found on practice screen')
      await shot('05-no-answer-input.png')
    }

    // On-screen keyboard presence
    const onScreenKeys = await page.locator('.on-screen-keyboard, [class*=keyboard] button').count()
    report.notes.push('on-screen keyboard buttons: ' + onScreenKeys)

    await context.close()
    log('DONE steps=', report.steps.length, 'notes=', report.notes.length)
  } finally {
    await browser.close()
  }
  console.log(JSON.stringify(report, null, 2))
}

main().catch((e) => { console.error(e); process.exitCode = 1 })