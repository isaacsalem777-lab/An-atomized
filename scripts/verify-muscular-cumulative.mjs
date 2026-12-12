import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

globalThis.window = { location: { search: '' }, ResizeObserver: class {} }
const storage = new Map()
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
} })

const server = await createServer({
  logLevel: 'silent', appType: 'custom',
  server: { middlewareMode: true, watch: null },
})

try {
  const { default: MuscularLessonList } = await server.ssrLoadModule('/src/components/MuscularLessonList.tsx')
  const props = { onOpenLesson() {}, onBack() {} }
  const before = renderToStaticMarkup(createElement(MuscularLessonList, props))
  assert.match(before, /disabled=""[^>]*aria-label="Cumulative Assessment lesson — locked"/)

  delete globalThis.window
  const { default: MuscularLessonView } = await server.ssrLoadModule('/src/components/MuscularLessonView.tsx')
  globalThis.window = { location: { search: '' }, ResizeObserver: class {} }

  const {
    MUSCULAR_CUMULATIVE_LESSON_ID, muscularProgressLessons, muscularProgression, muscularCumulativeLesson,
  } = await server.ssrLoadModule('/src/components/muscularCurriculumSource.ts')
  const {
    recordMuscularIdentification, readMuscularProgress, isMuscularLessonMastered,
  } = await server.ssrLoadModule('/src/muscularProgress.ts')
  const earned = lesson => ({ correct: lesson.ids.length, total: lesson.ids.length, durationMs: 15 })

  assert.equal(muscularProgressLessons.length, 6)
  const cumulative = muscularProgression.at(-1)
  assert.equal(cumulative.id, MUSCULAR_CUMULATIVE_LESSON_ID)
  assert.equal(new Set(cumulative.ids).size, cumulative.ids.length)
  assert.deepEqual(cumulative.ids, muscularCumulativeLesson.structureIds)
  assert.ok(cumulative.ids.length >= 12 && cumulative.ids.length <= 24)
  const regionalTargets = new Set(muscularProgressLessons.flatMap(lesson => lesson.ids))
  assert.ok(cumulative.ids.every(id => regionalTargets.has(id)))
  for (const lesson of muscularProgressLessons) {
    assert.ok(cumulative.ids.some(id => lesson.ids.includes(id)), lesson.id + ' is sampled')
  }
  assert.ok(cumulative.ids.includes('anatomy:muscle:diaphragm:unpaired'))
  assert.ok(cumulative.ids.includes('anatomy:muscle:abductor-digiti-minimi-of-hand:right'))

  for (const lesson of muscularProgressLessons) recordMuscularIdentification(lesson, earned(lesson))
  assert.match(renderToStaticMarkup(createElement(MuscularLessonList, props)), /aria-label="Open Cumulative Assessment lesson"/)
  assert.equal(isMuscularLessonMastered(readMuscularProgress(cumulative)), false)
  const test = renderToStaticMarkup(createElement(MuscularLessonView, {
    lessonId: MUSCULAR_CUMULATIVE_LESSON_ID, onReturn() {},
  }))
  assert.match(test, /data-visible-count="1"/, 'the active viewport frames a single mixed-region target')
  assert.match(test, /Type the anatomical name of the highlighted structure/)
  assert.doesNotMatch(test, /muscular-typing-example/, 'cumulative assessment opens in Test')
  recordMuscularIdentification(cumulative, earned(cumulative))
  assert.equal(isMuscularLessonMastered(readMuscularProgress(cumulative)), true)
  assert.match(renderToStaticMarkup(createElement(MuscularLessonList, props)), /Open Cumulative Assessment lesson — mastered/)
  assert.ok(muscularProgressLessons.every(lesson => isMuscularLessonMastered(readMuscularProgress(lesson))))
  console.log('Cumulative assessment verified across all six regions with ' + cumulative.ids.length + ' geometry-backed prompts.')
} finally {
  await server.close()
}
