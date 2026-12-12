// KILO muscular-scaling regression (browser-free). Verifies, without reimplementing
// persistence (GODSEEKER owns that), that gameplay holds up as the muscular
// curriculum grows to hundreds of targets:
//   A. Identification is unambiguous: unique accepted answers; no subdivision
//      aliases the bare whole-muscle name.
//   B. Completion logic accepts a full run at scale and rejects partial runs.
//   C. Exact-position restore survives reload, alias rebasing and reordering, and
//      rejects gaps (coordination evidence for GODSEEKER).
//   D. Normalization is idempotent and bilateral bare-name answers are accepted.
// Run: node scripts/verify-muscular-scaling.mjs
import { buildSync } from 'esbuild'

const entry = `
import { HEAD_NECK_STRUCTURES } from './src/data/headNeckCurriculum'
import { normalizeAnatomyAnswer } from './src/challengeEngine'
import { recordMuscularIdentification, isMuscularLessonMastered, readMuscularProgress, getMuscularLessonAvailability } from './src/muscularProgress'
import { writeLessonCheckpoint, readLessonCheckpoint } from './src/muscularLessonResume'
import { MUSCLE_ID_ALIASES, canonicalMuscleId } from './src/data/muscularIdAliases'

const results = []
const check = (name, ok, detail) => { results.push({ name, ok, detail }); if (!ok) console.error('FAIL', name, detail || '') }

class MemStorage {
  constructor() { this.m = new Map() }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null }
  setItem(k, v) { this.m.set(k, String(v)) }
  removeItem(k) { this.m.delete(k) }
  clear() { this.m.clear() }
}
globalThis.localStorage = new MemStorage()
globalThis.sessionStorage = new MemStorage()

// ---- A. Unambiguous identification -------------------------------------------
const named = HEAD_NECK_STRUCTURES.filter(s => s.canonicalAnswer && s.integrationStatus === 'integrated')
const answerOwner = new Map()
let duplicateAnswers = 0
for (const s of named) {
  const key = s.laterality + '|' + normalizeAnatomyAnswer(s.canonicalAnswer)
  if (answerOwner.has(key) && answerOwner.get(key) !== s.canonicalId) duplicateAnswers++
  else answerOwner.set(key, s.canonicalId)
}
check('no two same-side targets share an accepted answer', duplicateAnswers === 0, duplicateAnswers + ' collisions')

const byId = new Map(HEAD_NECK_STRUCTURES.map(s => [String(s.canonicalId), s]))
let aliasCollisions = 0
for (const s of named) {
  if (!s.parentId) continue
  const parent = byId.get(String(s.parentId))
  if (!parent || !parent.canonicalAnswer) continue
  const parentKey = normalizeAnatomyAnswer(parent.canonicalAnswer)
  const ownKey = normalizeAnatomyAnswer(s.canonicalAnswer)
  if (ownKey === parentKey) aliasCollisions++
  for (const alias of s.answerAliases) {
    if (normalizeAnatomyAnswer(alias) === parentKey) aliasCollisions++
  }
}
check('no subdivision shares the bare whole-muscle answer/alias', aliasCollisions === 0, aliasCollisions + ' collisions')

// ---- D. Normalization + bilateral acceptance --------------------------------
const normSamples = ['Splenius Capitis', '  splenius   capitis ', 'Rectus Capitis Posterior Minor']
for (const s of normSamples) {
  const once = normalizeAnatomyAnswer(s)
  check('normalize idempotent: ' + JSON.stringify(s), once === normalizeAnatomyAnswer(once), once)
}
const contentAccepted = (structure, answer) => {
  const n = normalizeAnatomyAnswer(answer)
  return [structure.canonicalAnswer, ...structure.answerAliases].some(name => {
    if (!name) return false
    return n === normalizeAnatomyAnswer(name) || n === normalizeAnatomyAnswer(structure.laterality + ' ' + name)
  })
}
let bilateralTotal = 0, bilateralOk = 0
for (const s of named) {
  if (s.laterality !== 'left' && s.laterality !== 'right') continue
  bilateralTotal++
  const bare = s.canonicalAnswer.replace(/\\s+(left|right)$/i, '').replace(/^(left|right)\\s+/i, '').trim()
  if (contentAccepted(s, bare)) bilateralOk++
}
check('bilateral bare-name accepted for all sided integrated targets', bilateralTotal > 0 && bilateralOk === bilateralTotal, bilateralOk + '/' + bilateralTotal)
let synonymTotal = 0, synonymOk = 0
for (const s of named) {
  if (!s.answerAliases.length) continue
  synonymTotal++
  if (contentAccepted(s, s.answerAliases[0])) synonymOk++
}
check('answer aliases accepted (synonyms)', synonymTotal === 0 || synonymOk === synonymTotal, synonymOk + '/' + synonymTotal)

// ---- B. Completion at scale --------------------------------------------------
const scaleIds = Array.from({ length: 600 }, (_, i) => 'anatomy:muscle:scale:' + i)
const scaleLesson = { id: 'scale-test', ids: scaleIds, revision: 'r1' }
const full = { correct: 600, total: 600, durationMs: 1234 }
const recorded = recordMuscularIdentification(scaleLesson, full)
check('full 600-target run records', Boolean(recorded.identification))
check('full 600-target run is mastered', isMuscularLessonMastered(readMuscularProgress(scaleLesson)))
const partialLesson = { id: 'partial-test', ids: scaleIds, revision: 'r1' }
const partial = recordMuscularIdentification(partialLesson, { correct: 599, total: 600, durationMs: 999 })
check('partial 599/600 run is not mastered', !isMuscularLessonMastered(readMuscularProgress(partialLesson)) && !partial.identification)
const retained = recordMuscularIdentification(scaleLesson, { correct: 599, total: 600, durationMs: 999 })
check('later partial run does not erase a prior full pass', isMuscularLessonMastered(readMuscularProgress(scaleLesson)))
const withWrong = recordMuscularIdentification(scaleLesson, { correct: 600, total: 742, durationMs: 2000 })
check('600 correct with 142 wrong attempts still records', Boolean(withWrong.identification))

// ---- C. Exact-position restore ----------------------------------------------
const ids10 = Array.from({ length: 10 }, (_, i) => 'anatomy:muscle:pos:' + i)
const lesson10 = { id: 'pos-test', ids: ids10, revision: 'r1' }
const key10 = 'kilo-pos-key'
const mkResult = (id) => ({ structureId: id, originalAnswer: 'x', normalizedAnswer: 'x', expectedName: 'X', correct: true, durationMs: 10 })
writeLessonCheckpoint(key10, {
  guided: false, index: 4, answer: '', awaitingContinue: false,
  results: ids10.slice(0, 4).map(mkResult), wrongAttempts: 2, elapsedMs: 5000,
})
const restored = readLessonCheckpoint(key10, ids10)
check('restore returns saved index', restored?.index === 4, restored?.index)
check('restore keeps prior results', restored?.results.length === 4, restored?.results.length)
check('restore keeps wrong attempts', restored?.wrongAttempts === 2, restored?.wrongAttempts)

// Alias rebasing: a retired alias in results resolves to the canonical target.
const aliasLessonIds = ['anatomy:muscle:transversus-menti:unpaired', 'anatomy:muscle:masseter:left']
const aliasKey = 'kilo-alias-key'
writeLessonCheckpoint(aliasKey, {
  guided: false, index: 1, answer: '', awaitingContinue: false,
  results: [mkResult('anatomy:muscle:transversus-menti:left')], wrongAttempts: 0, elapsedMs: 100,
})
const aliasRestored = readLessonCheckpoint(aliasKey, aliasLessonIds)
check('alias result rebases to canonical target', aliasRestored?.index === 1 && aliasRestored.results[0].structureId === 'anatomy:muscle:transversus-menti:unpaired', JSON.stringify(aliasRestored?.results?.[0]?.structureId))
check('canonicalMuscleId resolves alias', canonicalMuscleId('anatomy:muscle:transversus-menti:left', MUSCLE_ID_ALIASES) === 'anatomy:muscle:transversus-menti:unpaired')

// Gap rejection: a missing earlier result must not be guessed at.
const gapKey = 'kilo-gap-key'
writeLessonCheckpoint(gapKey, {
  guided: false, index: 2, answer: '', awaitingContinue: false,
  results: [mkResult(ids10[1])], wrongAttempts: 0, elapsedMs: 100,
})
check('checkpoint with an unanswered gap is rejected', readLessonCheckpoint(gapKey, ids10) === undefined)

// Reorder independence: results keyed by id restore to the right prompt even if
// two completed targets swap places (the pending target keeps its position).
const reordered = [ids10[1], ids10[0], ...ids10.slice(2)]
const reorderKey = 'kilo-reorder-key'
writeLessonCheckpoint(reorderKey, {
  guided: false, index: 2, answer: '', awaitingContinue: false,
  results: [mkResult(ids10[0]), mkResult(ids10[1])], wrongAttempts: 0, elapsedMs: 100,
})
const reorderRestored = readLessonCheckpoint(reorderKey, reordered)
check('reordered ids still restore to first pending target', reorderRestored?.index === 2, reorderRestored?.index)

// ---- Regional availability (reusable classifier) ----------------------------
const mkLesson = (id, ids) => ({ id, ids, revision: 'r1' })
const regionLessons = [mkLesson('head', ['h0', 'h1']), mkLesson('arm', ['a0', 'a1']), mkLesson('leg', [])]
check('region with no runtime geometry is coming-soon', getMuscularLessonAvailability(regionLessons, 2).status === 'coming-soon')
check('region with unmet prerequisite is locked', getMuscularLessonAvailability(regionLessons, 1).status === 'locked')
recordMuscularIdentification(regionLessons[0], { correct: 2, total: 2, durationMs: 10 })
check('region becomes playable once prerequisite mastered', getMuscularLessonAvailability(regionLessons, 1).status === 'playable')
recordMuscularIdentification(regionLessons[1], { correct: 2, total: 2, durationMs: 10 })
check('completed region is mastered', getMuscularLessonAvailability(regionLessons, 1).status === 'mastered')
const freshRegion = [mkLesson('head2', ['h0']), mkLesson('arm2', ['a0'])]
check('preview exposes a locked region as playable', getMuscularLessonAvailability(freshRegion, 1, true).available === true && getMuscularLessonAvailability(freshRegion, 1, false).status === 'locked')
check('no-content region is never playable, even in preview', getMuscularLessonAvailability([mkLesson('empty', [])], 0, true).status === 'coming-soon')

const failed = results.filter(r => !r.ok)
console.log(results.map(r => (r.ok ? 'PASS' : 'FAIL') + ' - ' + r.name + (r.detail ? ' (' + r.detail + ')' : '')).join('\\n'))
console.log('\\n' + (results.length - failed.length) + '/' + results.length + ' checks passed')
process.exit(failed.length ? 1 : 0)
`

const out = buildSync({
  stdin: { contents: entry, resolveDir: process.cwd(), sourcefile: 'kilo-scaling-entry.ts', loader: 'ts' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  logLevel: 'silent',
})
const url = 'data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64')
await import(url)