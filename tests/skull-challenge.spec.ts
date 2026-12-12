import { expect, test } from '@playwright/test'

async function startChallenge(page: import('@playwright/test').Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  await expect(page.getByTestId('challenge-answer')).toBeEnabled()
  await expect(page.getByTestId('challenge-main-canvas')).toHaveAttribute('data-structure-count', '1')
  await expect(page.locator('.challenge-model-count')).toHaveCount(0)
  await expect(page.getByText('Highlighted target', { exact: true })).toHaveCount(0)
}

test('plays all three skull stages with source-backed paired targets and completion', async ({ page }) => {
  test.setTimeout(60000)
  const browserErrors: string[] = []
  page.on('console', message => {
    if (message.type() === 'error') browserErrors.push(message.text())
  })
  page.on('pageerror', error => browserErrors.push(error.message))
  await startChallenge(page)

  const input = page.getByTestId('challenge-answer')
  const targetLabel = page.locator('.challenge-answer-card .challenge-kicker')
  const previous = page.getByRole('region', { name: 'Previous target preview' })
  const previousCanvas = page.getByTestId('challenge-previous-canvas')
  await expect(targetLabel).toHaveText('TARGET 01 / 14')
  await expect(previous).toContainText('No previous bone')
  await expect(previous.locator('canvas')).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Next target preview' })).not.toContainText('Parietal')

  await input.fill('Parietal')
  await input.press('Enter')
  await expect(page.getByText('Not quite. Try again.')).toBeVisible()
  await expect(targetLabel).toHaveText('TARGET 01 / 14')
  await expect(previous).toContainText('No previous bone')

  const answers = [
    'Frotnal',
    'Parietal',
    'Temporal bone',
    'Occipital',
    'Ethmoid',
    'Sphenoid',
    'Zygomatic',
    'Maxilla bone',
    'Mandible',
    'Nasal bone',
    'Lacrimal',
    'Palatine bone',
    'Vomer',
    'Inferior nasal concha',
  ]

  for (let index = 0; index < answers.length; index += 1) {
    if (index === 1 || index === 2 || index === 6 || index === 7 || index === 9 || index === 10 || index === 11 || index === 13) {
      await expect(page.getByTestId('challenge-main-canvas')).toHaveAttribute('data-structure-count', '2')
      await expect(page.locator('.challenge-answer-instruction')).toContainText('Both left and right bones are highlighted')
    }

    await input.fill(answers[index])
    await input.press('Enter')
    if (index < answers.length - 1) {
      await expect(targetLabel).toHaveText(`TARGET ${String(index + 2).padStart(2, '0')} / 14`)
    }
    if (index === 0 || index === 1) {
      await expect(previousCanvas).toHaveAttribute('data-structure-count', String(index + 1))
      await expect(previous.locator('canvas')).toBeVisible()
      await expect(previous).toContainText('Previous preview')
    }
  }

  await expect(page.getByText('All 22 cranial and facial structures revealed')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Skull Challenge Complete' })).toBeVisible()
  await expect(page.locator('.challenge-complete-summary')).toContainText('14 / 14')
  expect(browserErrors).toEqual([])
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(targetLabel).toHaveText('TARGET 01 / 14')
  await expect(input).toBeEnabled()
  await expect(previous).toContainText('No previous bone')
})

test('on-screen keys enter one character and physical keys show transient illumination', async ({ page }) => {
  await startChallenge(page)
  const input = page.getByTestId('challenge-answer')

  await page.getByRole('button', { name: 'Letter F' }).click()
  await expect(input).toHaveValue('f')
  await input.press('Backspace')
  await expect(input).toHaveValue('')

  await input.press('f')
  await expect(page.locator('[data-key="F"]')).toHaveAttribute('data-pressed', 'true')
  await expect(input).toHaveValue('f')
})

test('full-screen Skull keeps the floating answer controls in the mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await startChallenge(page)
  await expect(page.getByTestId('challenge-main-canvas')).toBeVisible()
  await expect(page.getByTestId('challenge-preview-canvas')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Letter A' })).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Challenge stage progress' })).toHaveCount(0)
  await expect(page.getByText('Identify the highlighted bone', { exact: true })).toHaveCount(0)
  const model = await page.getByTestId('challenge-main-canvas').boundingBox()
  const keyboard = await page.getByRole('group', { name: 'On-screen keyboard' }).boundingBox()
  expect(model).toMatchObject({ x: 0, y: 0, width: 390, height: 844 })
  expect(keyboard!.y).toBeGreaterThan(422)
  expect(keyboard!.y + keyboard!.height).toBeLessThanOrEqual(844)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('shows meaningful educational feedback after an incorrect answer', async ({ page }) => {
  await startChallenge(page)
  const input = page.getByTestId('challenge-answer')

  await input.fill('sternum')
  await input.press('Enter')

  const feedback = page.locator('.structure-feedback.is-incorrect')
  await expect(feedback).toBeVisible()
  await expect(feedback).toHaveAttribute('role', 'status')
  await expect(feedback).toHaveAttribute('aria-live', 'polite')
  await expect(feedback).toContainText('Not quite. Try again.')
  await expect(feedback).toContainText('Expected:')
  await expect(feedback).toContainText('Frontal')
  await expect(feedback).toContainText('Learning objective')
  await expect(feedback).toContainText('Identification cue')
  await expect(feedback).toContainText('Location')
  await expect(feedback.getByRole('button', { name: 'Try again' })).toBeVisible()

  await feedback.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByTestId('challenge-answer')).toBeFocused()
  await input.fill('Frontal bone')
  await input.press('Enter')
  await expect(page.locator('.challenge-answer-card .challenge-kicker')).toHaveText('TARGET 02 / 14')
})
