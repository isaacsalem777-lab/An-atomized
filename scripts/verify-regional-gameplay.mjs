// KILO regional gameplay regression (browser-free). Locks the user-facing
// guarantees for the upcoming Arm/Leg/Hands/Feet/Torso lessons without touching
// the shared preview (4318) or the pinned QA candidate:
//   1. One-sided regional prompt (regional ids exclude the left side).
//   2. Early exit / reopen restores the exact position.
//   3. Correct-only facts (facts never shown on an incorrect answer).
//   4. Disabled lesson when a region has no accepted target.
//   5. No answer disclosure in Test.
// Persistence is GODSEEKER's; this only verifies the seams, it does not reimplement them.
// Run: node scripts/verify-regional-gameplay.mjs
import { buildSync } from 'esbuild'

const entry = `
import { readFileSync } from 'node:fs'
import { getMuscularLessonAvailability, recordMuscularIdentification, isMuscularLessonMastered, readMuscularProgress } from './src/muscularProgress'
import { writeLessonCheckpoint, readLessonCheckpoint } from './src/muscularLessonResume'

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

// ---- 1. One-sided regional prompt (static guarantee) ------------------------
const source = readFileSync('./src/components/muscularCurriculumSource.ts', 'utf8')
check('regional ids exclude the left side (one-sided prompt)', source.includes("!id.endsWith(':left')"))
check('head/neck keeps both sides (singular lesson exception)', source.includes('lesson.lessonId === HEAD_NECK_LESSON_ID'))
check('regions are data-driven (no per-region UI)', source.includes('const regions =') && source.includes('sourceRegions'))

// ---- 4. Disabled lesson when no accepted target -----------------------------
const mk = (id, ids) => ({ id, ids, revision: 'r1' })
const noTarget = [mk('empty-region', [])]
const emptyAvail = getMuscularLessonAvailability(noTarget, 0)
check('region with no accepted target is coming-soon', emptyAvail.status === 'coming-soon' && emptyAvail.available === false)
const gated = [mk('head', ['h0']), mk('arm', ['a0'])]
const lockedAvail = getMuscularLessonAvailability(gated, 1)
check('region with unmet prerequisite is disabled (locked)', lockedAvail.status === 'locked' && lockedAvail.available === false)

// ---- 2. Early exit / reopen restores exact position -------------------------
const regionIds = ['reg:r1', 'reg:r2', 'reg:r3', 'reg:r4']
const regionKey = 'kilo-region-key'
const mkResult = (id) => ({ structureId: id, originalAnswer: 'x', normalizedAnswer: 'x', expectedName: 'X', correct: true, durationMs: 10 })
// Exit mid-region at index 2 with two answered targets.
writeLessonCheckpoint(regionKey, {
  guided: true, index: 2, answer: '', awaitingContinue: false,
  results: regionIds.slice(0, 2).map(mkResult), wrongAttempts: 1, elapsedMs: 4000,
})
const reopened = readLessonCheckpoint(regionKey, regionIds)
check('reopen restores exact region index', reopened?.index === 2, reopened?.index)
check('reopen restores answered targets', reopened?.results.length === 2, reopened?.results.length)
check('reopen restores wrong attempts', reopened?.wrongAttempts === 1, reopened?.wrongAttempts)
// Exit while awaiting continue on the just-answered target.
writeLessonCheckpoint(regionKey, {
  guided: true, index: 1, answer: 'r2', awaitingContinue: true,
  results: regionIds.slice(0, 2).map(mkResult), wrongAttempts: 0, elapsedMs: 1000,
})
const reopenedAwait = readLessonCheckpoint(regionKey, regionIds)
check('reopen keeps awaiting-continue on the answered target', reopenedAwait?.index === 1 && reopenedAwait?.awaitingContinue === true, reopenedAwait?.index + '/' + reopenedAwait?.awaitingContinue)
// A region with no runtime ids never resumes into a playable state.
check('empty region has no resumable checkpoint target', readLessonCheckpoint('kilo-empty-key', []) === undefined)

// ---- 3. Correct-only facts + 5. No answer disclosure in Test (static) ------
const lessonView = readFileSync('./src/components/LessonView.tsx', 'utf8')
const contentIdx = lessonView.indexOf('if (content && !validation.isCorrect)')
const contentBlock = contentIdx >= 0 ? lessonView.slice(contentIdx, lessonView.indexOf('return', contentIdx)) : ''
check('facts render only while awaiting continue (post-correct)', lessonView.includes('content && awaitingContinue && <MuscularFactPanel'))
check('incorrect answer never sets awaiting-continue (no facts)', contentIdx >= 0 && !contentBlock.includes('setAwaitingContinue'))
check('correct answer sets awaiting-continue (facts shown)', lessonView.includes('setAwaitingContinue(true)'))
check('Test does not reveal the answer on a miss', contentIdx >= 0 && !contentBlock.includes('The answer is'))
check('target name is shown only in guided Learn', lessonView.includes('guidedTyping ? <strong className="muscular-typing-example"'))
check('Test instruction is generic (no name)', lessonView.includes('Type the anatomical name of the highlighted structure.'))

// ---- Sanity: a fully accepted region becomes playable then mastered --------
recordMuscularIdentification(gated[0], { correct: 1, total: 1, durationMs: 10 })
check('region playable after prerequisite mastered', getMuscularLessonAvailability(gated, 1).status === 'playable')
recordMuscularIdentification(gated[1], { correct: 1, total: 1, durationMs: 10 })
check('region mastered after full run', getMuscularLessonAvailability(gated, 1).status === 'mastered')

const failed = results.filter(r => !r.ok)
console.log(results.map(r => (r.ok ? 'PASS' : 'FAIL') + ' - ' + r.name + (r.detail ? ' (' + r.detail + ')' : '')).join('\\n'))
console.log('\\n' + (results.length - failed.length) + '/' + results.length + ' checks passed')
process.exit(failed.length ? 1 : 0)
`

const out = buildSync({
  stdin: { contents: entry, resolveDir: process.cwd(), sourcefile: 'kilo-regional-entry.ts', loader: 'ts' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  logLevel: 'silent',
})
const url = 'data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64')
await import(url)