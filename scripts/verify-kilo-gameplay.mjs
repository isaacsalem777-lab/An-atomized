// KILO gameplay regression check (browser-free). Verifies:
//  1. muscleFactFields includes 'location' (correct-answer review shows Location).
//  2. getMuscleFact(structure,'location') resolves for head/neck structures.
//  3. normalizeAnatomyAnswer is idempotent (redundant double-normalize removal is behavior-preserving).
//  4. Test-mode incorrect answers use generic retry and never reveal the target (active recall).
//  5. The muscular lesson always supplies content, so the non-content reveal path is unreachable.
// Run: node scripts/verify-kilo-gameplay.mjs
import { buildSync } from 'esbuild'

const entry = `
import { readFileSync } from 'node:fs'
import { muscleFactFields, getMuscleFact } from './src/data/muscularFacts'
import { m3HeadNeckStructures } from './src/data/m3HeadNeckStructures'
import { normalizeAnatomyAnswer } from './src/challengeEngine'

const results = []
const check = (name, ok, detail) => { results.push({ name, ok, detail }); if (!ok) console.error('FAIL', name, detail || '') }

check('muscleFactFields includes location', muscleFactFields.includes('location'), JSON.stringify(muscleFactFields))

let total = 0, resolved = 0
for (const s of m3HeadNeckStructures) {
  total++
  if (getMuscleFact(s, 'location')) resolved++
}
check('location fact resolves for all head/neck structures', total > 0 && resolved === total, resolved + '/' + total)

const samples = ['Splenius capitis left', '  Pectoralis Major  ', 'Rectus Capitis Posterior Minor Right']
for (const s of samples) {
  const once = normalizeAnatomyAnswer(s)
  const twice = normalizeAnatomyAnswer(once)
  check('normalize idempotent: ' + JSON.stringify(s), once === twice, once + ' vs ' + twice)
}

// Bilateral: current behavior accepts the side-stripped base name for a left/right
// target (content-mode validation via name + aliases). Preserve this accepted answer.
const left = m3HeadNeckStructures.find(s => s.laterality === 'left' && (s.aliases || []).length)
if (left) {
  const bare = left.name.replace(/\\s+(left|right)$/i, '').replace(/^(left|right)\\s+/i, '').trim()
  const accepted = [left.name, ...(left.aliases || [])].some(name => {
    const n = normalizeAnatomyAnswer(bare)
    return n === normalizeAnatomyAnswer(name) || n === normalizeAnatomyAnswer(left.laterality + ' ' + name)
  })
  check('bilateral bare name accepted (current behavior preserved): ' + left.name, accepted, bare)
}

// Test-mode active recall: the content incorrect path must stay generic and never
// reveal the target name. The reveal string only exists in the (unreachable)
// non-content branch, which the muscular lesson never uses.
const lessonView = readFileSync('./src/components/LessonView.tsx', 'utf8')
const contentIdx = lessonView.indexOf('if (content && !validation.isCorrect)')
const contentBlock = contentIdx >= 0 ? lessonView.slice(contentIdx, lessonView.indexOf('return', contentIdx)) : ''
check('content incorrect path present', contentIdx >= 0)
check('content incorrect path uses generic retry', contentBlock.includes('Not quite. Try again.'), contentBlock.slice(0, 80))
check('content incorrect path does not reveal answer', contentIdx >= 0 && !contentBlock.includes('The answer is'))
const muscularView = readFileSync('./src/components/MuscularLessonView.tsx', 'utf8')
check('muscular lesson always supplies content (non-content reveal unreachable)', /lessonContent=\{content\}/.test(muscularView))
const curriculum = readFileSync('./src/data/headNeckCurriculum.ts', 'utf8')
check('curriculum documents generic no-reveal feedback', /never reveal target-specific anatomy/i.test(curriculum))

// Usability: answer input is refocused for precise pointers (desktop prolonged
// sessions) and the on-screen keyboard does not force focus on touch devices.
const keyboard = readFileSync('./src/components/OnScreenKeyboard.tsx', 'utf8')
check('on-screen keyboard refocus is pointer-gated', keyboard.includes('(pointer: fine)') && keyboard.includes('inputRef.current?.focus()'))
const lessonRefocus = lessonView.includes('(pointer: fine)') && lessonView.includes('inputRef.current?.focus()') && lessonView.includes('[currentIndex, content, assessmentReady]')
check('lesson refocuses answer input on each new target (fine pointers)', lessonRefocus)

// Visual/interaction refinements (browser-free structural evidence).
const muscularCss = readFileSync('./src/components/MuscularLesson.css', 'utf8')
check('learn/test visual differentiation present', lessonView.includes('data-mode=') && muscularCss.includes('[data-mode="test"]'))
check('target transition cue + reduced-motion guard', muscularCss.includes('muscular-target-in') && muscularCss.includes('prefers-reduced-motion'))
const baseCss = readFileSync('./src/styles.css', 'utf8')
check('keyboard press feedback + reduced-motion', baseCss.includes('.keyboard-key:active') && baseCss.includes('.keyboard-key:active { transform: none; }'))

const failed = results.filter(r => !r.ok)
console.log(results.map(r => (r.ok ? 'PASS' : 'FAIL') + ' - ' + r.name + (r.detail ? ' (' + r.detail + ')' : '')).join('\\n'))
console.log('\\n' + (results.length - failed.length) + '/' + results.length + ' checks passed')
process.exit(failed.length ? 1 : 0)
`

const out = buildSync({
  stdin: { contents: entry, resolveDir: process.cwd(), sourcefile: 'kilo-verify-entry.ts', loader: 'ts' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  logLevel: 'silent',
})
const url = 'data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64')
await import(url)