import { expect, test } from '@playwright/test'

test('shows the AN-ATOMIZED title screen with one primary Start action', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page).toHaveTitle('AN-ATOMIZED — Anatomy Atlas')
  await expect(page.getByRole('heading', { name: 'AN-ATOMIZED' })).toBeVisible()
  const specimen = page.getByRole('img', { name: 'Three-quarter view of a human skull' })
  await expect(specimen).toBeVisible()
  await expect.poll(() => specimen.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(760)
  await expect(page.locator('.title-telemetry span').first()).toHaveCSS('animation-name', 'title-telemetry-rise')
  const centerOffset = await page.locator('.title-o-wrap').evaluate(wrapper => {
    const atom = wrapper.querySelector('.title-atom')!.getBoundingClientRect()
    const letter = wrapper.querySelector('.title-o')!.getBoundingClientRect()
    return Math.hypot(
      atom.x + atom.width / 2 - letter.x - letter.width / 2,
      atom.y + atom.height / 2 - letter.y - letter.height / 2,
    )
  })
  expect(centerOffset).toBeLessThan(1)
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Open Atlas', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Begin Learning', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Challenge', exact: true })).toHaveCount(0)
  await expect(page.locator('.model-stage')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)

  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'CHAPTERS:' })).toBeVisible()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
})

test('locks unavailable chapters and provides back navigation through lessons and title', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'CHAPTERS:' })).toBeVisible()

  const lockedChapter = page.getByRole('button', { name: 'Muscular System, not available yet' })
  await expect(lockedChapter).toBeDisabled()
  await expect(lockedChapter).toContainText('Locked')
  await expect(lockedChapter).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(page.getByRole('heading', { name: 'CHAPTERS:' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Muscular System' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  await expect(page.getByRole('heading', { name: 'Name this bone' })).toBeVisible()

  await expect(page.getByRole('button', { name: 'Progress', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Exit challenge' }).click()
  await expect(page.getByRole('heading', { name: 'Skeleton', exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Back to chapters' }).click()
  await expect(page.getByRole('heading', { name: 'CHAPTERS:' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Back to title' })).toHaveCount(1)
  await page.getByRole('button', { name: 'Back to title' }).click()
  await expect(page.getByRole('heading', { name: 'AN-ATOMIZED' })).toBeVisible()
})

test('title screen is the honest entry point and fabricated dashboard content is absent', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  await expect(page).toHaveTitle('AN-ATOMIZED — Anatomy Atlas')
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Dashboard', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Atlas reference', exact: true })).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toHaveCount(0)
  await expect(page.locator('.stat-tile')).toHaveCount(0)
  await expect(page.locator('.system-status, .profile-card, .session-chip')).toHaveCount(0)

  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Atlas reference', exact: true }).click()
  await expect(page.locator('.page-content')).toContainText('242 selectable structures')
  await expect(page.locator('.page-content')).toContainText('simplified adult-male reference model')
  await expect(page.locator('.viewport-caption')).toContainText('CC BY-SA 2.1 JP')
})

test('Skull Challenge is reachable only through the lesson route and Progress shows no unrecorded metrics', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  await expect(page.getByRole('heading', { name: 'Name this bone' })).toBeVisible()
  await expect(page.getByTestId('challenge-answer')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Challenge', exact: true })).toHaveCount(0)

  await page.getByRole('button', { name: 'Progress', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'No progress recorded yet' })).toBeVisible()
  await expect(page.locator('.future-state')).toContainText('Complete a lesson to record your first attempt.')
  await expect(page.locator('.stat-tile')).toHaveCount(0)
})

async function openAtlasReference(page: import('@playwright/test').Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Atlas reference', exact: true }).click()
  await expect(page.locator('.model-stage')).toHaveAttribute('data-model-ready', 'true')
}

test('reference search, details visibility, and Help respond at desktop widths', async ({ page }) => {
  await page.setViewportSize({ width: 896, height: 900 })
  await openAtlasReference(page)

  const hidePanel = page.getByRole('button', { name: 'Hide panel' })
  await hidePanel.click()
  await expect(page.locator('.right-panel')).toHaveCount(0)
  await page.getByRole('button', { name: 'Show panel' }).click()
  await expect(page.locator('.right-panel')).toBeVisible()

  await page.getByRole('button', { name: 'Search structures' }).click()
  const search = page.getByRole('textbox', { name: 'Search structures' })
  await expect(search).toBeVisible()
  await search.fill('mandible')
  await expect(page.locator('.structure-select')).toHaveCount(1)
  await page.getByRole('button', { name: 'Select Mandible' }).click()
  await expect(page.locator('.right-panel h2')).toHaveText('Mandible')
  await search.fill('BP28')
  await expect(page.locator('.structure-select')).toHaveCount(1)
  await page.getByRole('button', { name: 'Select Right lower costal cartilages' }).click()
  await expect(page.locator('.right-panel h2')).toHaveText('Right lower costal cartilages')
  await expect(page.locator('.right-panel')).toContainText('BodyParts3D: BP28')
  await page.getByRole('button', { name: 'Close structure search' }).click()
  await expect(page.locator('.structure-select')).toHaveCount(242)

  await page.getByRole('button', { name: 'Help' }).click()
  const help = page.getByRole('dialog', { name: 'Using the anatomy viewer' })
  await expect(help).toBeVisible()
  await expect(help).toContainText('coccyx, teeth, and ear ossicles')
  await page.keyboard.press('Escape')
  await expect(help).toHaveCount(0)
})

test('filters reflect only catalog anatomy and mobile layout remains usable without console errors', async ({ page }) => {
  const browserErrors: string[] = []
  page.on('console', message => {
    if (message.type() === 'error' || message.type() === 'warning') browserErrors.push(`${message.type()}: ${message.text()}`)
  })
  page.on('pageerror', error => browserErrors.push(error.message))

  await page.setViewportSize({ width: 390, height: 844 })
  await openAtlasReference(page)
  await expect(page.getByLabel('System filter').locator('option')).toHaveText(['All systems', 'Bone and joints'])
  await expect(page.getByLabel('Region filter').locator('option')).toHaveText([
    'All regions', 'Skull', 'Neck', 'Spine', 'Thorax', 'Pelvis', 'Upper limbs', 'Lower limbs',
  ])

  await page.getByLabel('System filter').selectOption('Bone and joints')
  await page.getByLabel('Region filter').selectOption('Skull')
  await expect(page.locator('.model-stage')).toHaveAttribute('data-visible-count', '22')
  await page.getByLabel('Region filter').selectOption('Neck')
  await expect(page.locator('.model-stage')).toHaveAttribute('data-visible-count', '1')

  await expect(page.getByRole('button', { name: 'Challenge', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Progress', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'No progress recorded yet' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  expect(browserErrors).toEqual([])
})

test('keeps keyboard focus visible and honors reduced-motion preferences', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const start = page.getByRole('button', { name: 'Start', exact: true })
  await page.keyboard.press('Tab')
  await expect(start).toBeFocused()
  await expect(start).toHaveCSS('outline-style', 'solid')
  await expect(start).toHaveCSS('transition-duration', '0s')
})

test('announces the deferred viewport while its module is loading', async ({ page }) => {
  await page.route('**/Viewport.tsx*', async route => {
    await new Promise(resolve => setTimeout(resolve, 300))
    await route.continue()
  })

  await page.goto('/')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Atlas reference', exact: true }).click()
  await expect(page.locator('.viewport-loading')).toContainText('Preparing the anatomy viewer')
  await expect(page.locator('.model-stage')).toHaveAttribute('data-model-ready', 'true')
})
