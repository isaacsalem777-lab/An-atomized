import { chromium } from '@playwright/test'

const BASE_URL = process.env.KILO_BASE_URL || 'http://127.0.0.1:4318'
const log = (...a) => console.log('[kilo-probe]', ...a)

async function main() {
  const browser = await chromium.launch({ headless: true })
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const page = await context.newPage()
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(1200)
    await page.getByRole('button', { name: /unseal|archive|start|enter/i }).first().click()
    await page.waitForTimeout(800)
    await page.getByRole('button', { name: /muscular/i }).first().click()
    await page.waitForTimeout(800)
    await page.getByRole('button', { name: /head\s*(?:&|and)?\s*neck/i }).first().click()
    await page.waitForTimeout(1500)

    const answerVal = await page.locator('#challenge-answer').inputValue().catch(() => '<none>')
    log('challenge-answer value=', JSON.stringify(answerVal))

    // Find every element whose trimmed text is exactly "Masseter" and report its nature.
    const hits = await page.evaluate(() => {
      const out = []
      const walk = document.querySelectorAll('*')
      for (const el of walk) {
        const own = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim()
        if (own === 'Masseter') {
          const cs = getComputedStyle(el)
          const r = el.getBoundingClientRect()
          out.push({
            tag: el.tagName,
            id: el.id || null,
            cls: el.className && typeof el.className === 'string' ? el.className : null,
            ariaHidden: el.getAttribute('aria-hidden'),
            role: el.getAttribute('role'),
            visible: cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 0 && r.height > 0,
            rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
            dataAttrs: Object.keys(el.dataset || {}),
          })
        }
      }
      return out
    })
    log('Masseter text nodes:', JSON.stringify(hits, null, 2))

    // Also check the answer input's value attribute vs property, and any data-answer on ancestors.
    const dataAnswer = await page.evaluate(() => {
      const el = document.querySelector('#challenge-answer')
      if (!el) return null
      let n = el
      const chain = []
      for (let i = 0; i < 5 && n; i += 1) {
        chain.push({ tag: n.tagName, id: n.id || null, dataAnswer: n.getAttribute && n.getAttribute('data-answer'), value: n.value })
        n = n.parentElement
      }
      return chain
    })
    log('answer chain:', JSON.stringify(dataAnswer, null, 2))

    // Submit the example word; if it advances, check whether the example text is static.
    await page.locator('#challenge-answer').fill('Masseter')
    await page.locator('#challenge-answer').press('Enter')
    await page.waitForTimeout(1200)
    const after = (await page.locator('body').innerText()).replace(/\s+/g, ' ').trim()
    log('after submit BODY=', after.slice(0, 420))
    const ex2 = await page.locator('.muscular-typing-example').innerText().catch(() => '<none>')
    log('example text after submit=', JSON.stringify(ex2))
    const progress = await page.locator('[class*=progress], [class*=count]').first().innerText().catch(() => '<none>')
    log('progress after submit=', JSON.stringify(progress.replace(/\s+/g, ' ').trim()))

    await context.close()
  } finally {
    await browser.close()
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1 })