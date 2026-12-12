import { expect, test, type Page } from '@playwright/test'
import { getMuscleFact, muscleFactFields } from '../src/data/muscularFacts'
import legacyRevisions from '../src/data/muscularLegacyRevisions.json' with { type: 'json' }
import { deltoidPartStructures, eyelidStructures, extraocularStructures, gastrocnemiusStructures, jawMovementStructures, lowerLegStructures, pectoralisPartStructures, trapeziusPartStructures, upperArmHeadStructures } from '../src/data/muscleAnatomy'

const names = ['Serratus anterior', 'Biceps brachii', 'Triceps brachii']

async function openMuscularLessons(page: Page) {
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: /open muscular/i }).click()
}

async function answerIdentification(page: Page, answer: string) {
  await page.getByLabel('Your answer').fill(answer)
  await page.getByRole('button', { name: 'Submit answer' }).click()
  await expect(page.getByRole('region', { name: 'Identified muscle anatomy' })).toBeVisible()
  await page.getByLabel('Your answer').press('Enter')
}

test('identification completion with a retry persists and unlock single-side head practice', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/')
  await openMuscularLessons(page)
  const headLesson = page.getByRole('button', { name: /open elbow flexion and extension heads/i })
  await expect(headLesson).toBeDisabled()
  await page.getByRole('button', { name: /open muscular arm lesson/i }).click()
  await expect(page.getByRole('heading', { name: 'Name the highlighted structure' })).toBeVisible()
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-ready', 'true')
  await expect(page.getByText('Isolated:', { exact: false })).toHaveCount(0)
  await page.getByLabel('Your answer').fill('incorrect')
  await page.getByRole('button', { name: 'Submit answer' }).click()
  await expect(page.getByText('Not quite. Try again.')).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
  await expect(page.getByRole('region', { name: 'Identified muscle anatomy' })).toHaveCount(0)
  await page.getByLabel('Your answer').fill('Serratus anterior')
  await page.getByRole('button', { name: 'Submit answer' }).click()
  const review = page.getByRole('region', { name: 'Identified muscle anatomy' })
  await expect(review.getByText('innervation', { exact: true })).toBeVisible()
  await review.getByText('Sources', { exact: true }).first().click()
  expect(await review.getByRole('link').count()).toBeGreaterThan(0)
  await page.getByLabel('Your answer').press('Enter')
  for (const name of names.slice(1)) await answerIdentification(page, name)
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
  await expect(page.getByText('Identification 3 / 4')).toBeVisible()
  await expect(page.getByText(/advanced assessment/i)).toHaveCount(0)
  await page.reload()
  await openMuscularLessons(page)
  await expect(headLesson).toBeEnabled()
  const headBundle = page.waitForResponse(response =>
    response.url().endsWith('/upper-arm-heads.glb') && response.ok())
  await headLesson.click()
  await headBundle
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-ready', 'true')
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '5')
  for (const structure of upperArmHeadStructures.filter(item => item.laterality === 'right')) await answerIdentification(page, structure.aliases![0])
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
})

test('muscular subdivisions retain sourced educational fields', () => {
  for (const family of [upperArmHeadStructures, pectoralisPartStructures, deltoidPartStructures, trapeziusPartStructures, gastrocnemiusStructures, jawMovementStructures, lowerLegStructures]) {
    for (const structure of family) {
      for (const field of ['location', ...muscleFactFields] as const) {
        expect(getMuscleFact(structure, field)?.references.length, structure.name + ' ' + field).toBeGreaterThan(0)
      }
    }
  }
})

test('an earned version 1 identification unlocks the next lesson regardless of saved advanced results', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(revision => {
    const identification = { correct: 3, total: 4, durationMs: 3000 }
    const advanced = { correct: 12, total: 13, durationMs: 4000 }
    localStorage.setItem('an-atomized-progress', JSON.stringify({
      schemaVersion: 1, chapters: {}, muscularMilestone3: {
        'muscular-arm': { version: 1, revision, identification, advanced },
      },
    }))
  }, legacyRevisions['muscular-arm'].revision)
  await openMuscularLessons(page)
  await expect(page.getByRole('button', { name: /open elbow flexion and extension heads/i })).toBeEnabled()
  await page.getByRole('button', { name: /open muscular arm lesson/i }).click()
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('an-atomized-progress')!).muscularMilestone3['muscular-arm'].advanced))
    .toEqual({ correct: 12, total: 13, durationMs: 4000 })
})

test('legacy, undersized and outdated records cannot grant M3 mastery', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    const bogus = { correct: 1, total: 1, durationMs: 0 }
    localStorage.setItem('an-atomized-progress', JSON.stringify({
      schemaVersion: 1,
      chapters: { 2: { completedAt: 1, lessons: { 'muscular-arm': { status: 'mastered' } } } },
      muscularMilestone3: { 'muscular-arm': { version: 1, revision: 'old', identification: bogus, advanced: bogus } },
    }))
  })
  await page.reload()
  await openMuscularLessons(page)
  await expect(page.getByRole('button', { name: /open elbow flexion and extension heads/i })).toBeDisabled()
  await page.getByRole('button', { name: /open muscular arm lesson/i }).click()
  await expect(page.getByRole('heading', { name: 'Name the highlighted structure' })).toBeVisible()
})

test('mobile identification retains usable input and keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await openMuscularLessons(page)
  await page.getByRole('button', { name: /open muscular arm lesson/i }).click()
  await expect(page.getByRole('button', { name: 'Submit answer' })).toBeEnabled()
  const input = page.getByLabel('Your answer')
  await page.getByRole('button', { name: 'Letter S', exact: true }).click()
  await expect(input).toHaveValue('s', { ignoreCase: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

async function seedEarlierMastery(page: Page, lessonId: string) {
  await page.evaluate(async id => {
    const modulePath = '/src/components/muscularCurriculumSource.ts'
    const { muscularProgressLessons } = await import(modulePath)
    const firstCalf = muscularProgressLessons.findIndex((lesson: { id: string }) =>
      lesson.id === id)
    const completed = Object.fromEntries(muscularProgressLessons.slice(0, firstCalf).map((lesson: {
      id: string
      ids: string[]
      revision: string
    }) => [
      lesson.id, {
        version: 2, revision: lesson.revision,
        identification: { correct: lesson.ids.length, total: lesson.ids.length, durationMs: 1000 },
      },
    ]))
    localStorage.setItem('an-atomized-progress', JSON.stringify({ schemaVersion: 1, chapters: {}, muscularMilestone3: completed }))
  }, lessonId)
}

test('ankle lesson loads the four shared calf meshes and distinguishes whole muscle from each head', async ({ page }) => {
  await page.goto('/')
  await seedEarlierMastery(page, 'ankle-plantarflexion-gastrocnemius')
  await openMuscularLessons(page)
  const response = page.waitForResponse(entry => entry.url().endsWith('/gastrocnemius.glb') && entry.ok())
  await page.getByRole('button', { name: /open ankle plantarflexion gastrocnemius/i }).click()
  await response
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-ready', 'true')
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '2')
  for (const structure of gastrocnemiusStructures.filter(item => item.laterality === 'right')) {
    await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '2')
    await answerIdentification(page, structure.name)
  }
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
})

test('skeletal chapter still enters the direct skull challenge', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skull lesson', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Skull identification challenge' })).toBeVisible()
  await expect(page.getByLabel('Your answer')).toBeVisible()
})

test('opposing ankle actions use source-backed whole muscles', async ({ page }) => {
  await page.goto('/')
  await seedEarlierMastery(page, 'ankle-plantarflexion-and-dorsiflexion')
  await openMuscularLessons(page)
  const response = page.waitForResponse(entry => entry.url().endsWith('/lower-leg-muscles.glb') && entry.ok())
  await page.getByRole('button', { name: /open ankle plantarflexion and dorsiflexion/i }).click()
  await response
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '2')
  for (const structure of lowerLegStructures.filter(item => item.laterality === 'right')) await answerIdentification(page, structure.name)
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
})

test('a lesson save preserves an unreadable progress payload before recovering', async ({ page }) => {
  await page.goto('/')
  const result = await page.evaluate(async () => {
    const modulePath = '/src/muscularProgress.ts'
    const { readMuscularProgress, recordMuscularIdentification } = await import(modulePath)
    const key = 'an-atomized-progress'
    localStorage.setItem(key, '{"chapters":')
    const lesson = { id: 'recovery', ids: ['one'], revision: 'test' }
    const before = readMuscularProgress(lesson)
    const unchanged = localStorage.getItem(key)
    recordMuscularIdentification(lesson, { correct: 1, total: 1, durationMs: 123 })
    return { before, unchanged, backup: localStorage.getItem(key + ':invalid-backup'), saved: readMuscularProgress(lesson) }
  })
  expect(result).toEqual({
    before: {},
    unchanged: '{"chapters":',
    backup: '{"chapters":',
    saved: { identification: { correct: 1, total: 1, durationMs: 123 } },
  })
})

test('mastication targets load their jaw bundle and expose reviewed facts only after correct identification', async ({ page }) => {
  await page.goto('/')
  await seedEarlierMastery(page, 'mastication-jaw-elevation')
  await openMuscularLessons(page)
  const response = page.waitForResponse(entry => entry.url().endsWith('/jaw-muscles.glb') && entry.ok())
  await page.getByRole('button', { name: /open mastication jaw elevation/i }).click()
  await response
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '2')
  await expect(page.getByRole('region', { name: 'Identified muscle anatomy' })).toHaveCount(0)
  for (const answer of ['Temporal muscle', 'Internal pterygoid']) {
    await answerIdentification(page, answer)
  }
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
})

test('jaw movement distinguishes both aggregate parents from their individual subdivisions', async ({ page }) => {
  test.setTimeout(60_000)
  await page.goto('/')
  await seedEarlierMastery(page, 'mastication-jaw-movement-and-subdivisions')
  await openMuscularLessons(page)
  const response = page.waitForResponse(entry => entry.url().endsWith('/jaw-muscles.glb') && entry.ok())
  await page.getByRole('button', { name: /open mastication jaw movement and subdivisions/i }).click()
  await response
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '4')
  for (const structure of jawMovementStructures.filter(item => item.laterality === 'right')) {
    await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '4')
    await answerIdentification(page, structure.name)
  }
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
})

test('facial expression loads the cheek meshes and their sourced facts', async ({ page }) => {
  await page.goto('/')
  await seedEarlierMastery(page, 'facial-expression-smile-and-cheek')
  await openMuscularLessons(page)
  const response = page.waitForResponse(entry => entry.url().endsWith('/facial-expression.glb') && entry.ok())
  await page.getByRole('button', { name: /open facial expression smile and cheek/i }).click()
  await response
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '3')
  for (const answer of ['Zygomaticus major', 'Zygomaticus minor', 'Buccinator']) {
    await answerIdentification(page, answer)
  }
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
})

test('eyelid closure distinguishes both whole rings from their orbital and palpebral selections', async ({ page }) => {
  await page.goto('/')
  await seedEarlierMastery(page, 'facial-expression-eyelid-closure')
  await openMuscularLessons(page)
  const response = page.waitForResponse(entry => entry.url().endsWith('/eyelid-muscles.glb') && entry.ok())
  await page.getByRole('button', { name: /open facial expression eyelid closure/i }).click()
  await response
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '2')
  for (const structure of eyelidStructures.filter(item => item.laterality === 'right')) {
    await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '2')
    await answerIdentification(page, structure.name)
  }
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
})

test('lip closure identifies one unpaired whole ring', async ({ page }) => {
  await page.goto('/')
  await seedEarlierMastery(page, 'facial-expression-lip-closure')
  await openMuscularLessons(page)
  const response = page.waitForResponse(entry => entry.url().endsWith('/lip-closure.glb') && entry.ok())
  await page.getByRole('button', { name: /open facial expression lip closure/i }).click()
  await response
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '1')
  await answerIdentification(page, 'Orbicularis oris')
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
})

test('eye movement loads its one-sided targets and completes identification', async ({ page }) => {
  test.setTimeout(45_000)
  await page.goto('/')
  await seedEarlierMastery(page, 'extraocular-eye-movement')
  await openMuscularLessons(page)
  const response = page.waitForResponse(entry => entry.url().endsWith('/eye-movement.glb') && entry.ok())
  await page.getByRole('button', { name: /open extraocular eye movement/i }).click()
  await response
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', '6')
  for (const structure of extraocularStructures.filter(item => item.laterality === 'right')) await answerIdentification(page, structure.name)
  await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
})

test('eyelid elevation and breathing lessons load their independently scoped meshes', async ({ page }) => {
  for (const [id, label, asset, count, answer] of [
    ['upper-eyelid-elevation', /open upper eyelid elevation/i, '/upper-eyelid-elevation.glb', 1, 'Levator palpebrae superioris'],
    ['respiration-diaphragm', /open respiration diaphragm/i, '/breathing-muscles.glb', 1, 'Diaphragm'],
  ] as const) {
    await page.goto('/')
    await seedEarlierMastery(page, id)
    await openMuscularLessons(page)
    const response = page.waitForResponse(entry => entry.url().endsWith(asset) && entry.ok())
    await page.getByRole('button', { name: label }).click()
    await response
    await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', String(count))
    for (let index = 0; index < count; index += 1) await answerIdentification(page, answer)
    await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
  }
})

test('saving expanded lesson progress archives the old revision without inheriting mastery', async ({ page }) => {
  await page.goto('/')
  const result = await page.evaluate(async () => {
    const modulePath = '/src/muscularProgress.ts'
    const { isMuscularLessonMastered, recordMuscularIdentification, PROGRESS_STORAGE_KEY } = await import(modulePath)
    const lesson = { id: 'expanded', ids: ['one'], assessmentCount: 4, revision: 'old' }
    const identification = { correct: 1, total: 1, durationMs: 123 }
    const advanced = { correct: 4, total: 4, durationMs: 456 }
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ muscularMilestone3: {
      expanded: { version: 1, revision: 'old', identification, advanced },
    } }))

    const expanded = { ...lesson, ids: ['one', 'two'], revision: 'new' }
    const current = recordMuscularIdentification(expanded, { ...identification, correct: 2, total: 2 })
    const saved = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY)!).muscularMilestone3.expanded
    return { mastered: isMuscularLessonMastered(current), history: saved.history }
  })
  expect(result).toEqual({
    mastered: true,
    history: [{
      version: 1,
      revision: 'old',
      identification: { correct: 1, total: 1, durationMs: 123 },
      advanced: { correct: 4, total: 4, durationMs: 456 },
    }],
  })
})

test('prevertebral and gluteal lessons play through their verified regional bundles', async ({ page }) => {
  await page.goto('/')
  await seedEarlierMastery(page, 'neck-flexion-prevertebral')
  await openMuscularLessons(page)
  const hip = page.getByRole('button', { name: /open hip extension and abduction/i })
  await expect(hip).toBeDisabled()
  for (const [label, asset, targets] of [
    [/open neck flexion prevertebral/i, 'deep-neck-flexors', ['Longus colli', 'Longus capitis']],
    [/open hip extension and abduction/i, 'gluteal-muscles', ['Gluteus maximus', 'Gluteus medius', 'Gluteus minimus']],
  ] as const) {
    const bundle = page.waitForResponse(response => response.ok() && response.url().endsWith('/' + asset + '.glb'))
    await page.getByRole('button', { name: label }).click()
    await bundle
    await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-visible-count', String(targets.length))
    for (const answer of targets) await answerIdentification(page, answer)
    await expect(page.getByRole('heading', { name: 'Lesson mastered' })).toBeVisible()
    await page.getByRole('button', { name: 'Back to lessons', exact: true }).click()
  }
})
