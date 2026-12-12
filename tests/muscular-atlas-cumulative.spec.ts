import { expect, test, type Page } from '@playwright/test'

async function openMuscularLessons(page: Page) {
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Muscular System', exact: true }).click()
}

test('atlas finds a sourced study entry and isolates a geometry-backed muscle', async ({ page }) => {
  const skeletonRequests: string[] = []
  page.on('request', request => {
    if (request.url().endsWith('/skeleton.glb')) skeletonRequests.push(request.url())
  })
  await page.goto('/')
  await openMuscularLessons(page)

  const launch = page.getByRole('button', { name: 'Muscular Atlas', exact: true })
  await launch.click()
  await expect(page.getByRole('heading', { name: 'Muscular Atlas' })).toBeFocused()
  const query = page.getByRole('searchbox', { name: 'Search muscles' })
  const muscle = page.getByRole('combobox', { name: 'Muscle', exact: true })
  await query.fill('superior longitudinal muscle of tongue')
  await muscle.selectOption('superior-longitudinal-muscle-of-tongue')
  await expect(page.getByText('Hypoglossal nerve (cranial nerve XII).')).toBeVisible()
  await expect(page.locator('.model-stage')).toHaveCount(0)

  await query.fill('pectoralis major right')
  await muscle.selectOption('anatomy:muscle:pectoralis-major:right')
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '1')
  await expect(page.getByRole('link', { name: '3D credits · Z-Anatomy and BodyParts3D' })).toBeVisible()
  expect(skeletonRequests).toEqual([])

  await page.getByRole('button', { name: 'Back to lessons' }).click()
  await expect(launch).toBeFocused()
})

test('cumulative identification unlocks, plays 20 isolated prompts, and saves mastery', async ({ page }) => {
  test.setTimeout(150_000)
  await page.goto('/')
  await openMuscularLessons(page)
  await expect(page.getByRole('button', { name: 'Cumulative Assessment lesson — locked' })).toBeDisabled()

  const targets = await page.evaluate(async paths => {
    const { muscularProgressLessons, muscularCumulativeLesson } =
      await import(paths.curriculum) as typeof import('../src/components/muscularCurriculumSource')
    const { getMuscleStructure } = await import(paths.anatomy) as typeof import('../src/data/muscleAnatomy')
    const { recordMuscularIdentification } = await import(paths.progress) as typeof import('../src/muscularProgress')
    for (const lesson of muscularProgressLessons) {
      recordMuscularIdentification(lesson, { correct: lesson.ids.length, total: lesson.ids.length, durationMs: 10 })
    }
    return muscularCumulativeLesson.structureIds.map(id => {
      const structure = getMuscleStructure(id)
      if (!structure) throw new Error('Missing cumulative target ' + id)
      return { name: structure.name, meshes: structure.meshAssociations.length }
    })
  }, {
    curriculum: '/src/components/muscularCurriculumSource.ts',
    anatomy: '/src/data/muscleAnatomy.ts',
    progress: '/src/muscularProgress.ts',
  })
  expect(targets).toHaveLength(20)
  await page.reload()
  await openMuscularLessons(page)
  await page.getByRole('button', { name: 'Open Cumulative Assessment lesson', exact: true }).click()
  await expect(page.getByText('Type the anatomical name of the highlighted structure.')).toBeVisible()
  await expect(page.locator('.muscular-typing-example')).toHaveCount(0)

  for (const { name, meshes } of targets) {
    const submit = page.getByRole('button', { name: 'Submit answer' })
    const answer = page.getByLabel('Your answer')
    const viewport = page.locator('.model-stage')
    await expect(viewport).toHaveAttribute('data-visible-count', '1')
    await expect(viewport).toHaveAttribute('data-muscular-visible-count', String(meshes))
    await expect(submit).toBeEnabled()
    await answer.fill(name)
    await submit.click()
    await expect(page.getByRole('region', { name: 'Identified muscle anatomy' })).toBeVisible()
    await page.getByRole('button', { name: 'Next target', exact: true }).click({ timeout: 10000 })
  }

  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
  await expect(page.getByText('Identification 20 / 20')).toBeVisible()
  await page.getByRole('button', { name: 'Back to lessons' }).click()
  await expect(page.getByRole('button', { name: 'Open Cumulative Assessment lesson — mastered' })).toBeVisible()
})
