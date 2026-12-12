// Browser-free regression for the shared muscular answer validator.
// Locks the learning guarantees without reimplementing them in UI code:
//  1. Learn mode is strict: the displayed target name is required.
//  2. Test mode accepts canonical muscle names and registered aliases.
//  3. Test mode accepts laterality before or after the muscle name.
//  4. Test mode never accepts an unrelated muscle or the opposite side.
//  5. The shared anatomy rule remains the source of truth for non-muscular IDs.
// Run: node scripts/verify-muscular-answer-validator.mjs
import { buildSync } from 'esbuild'

const entry = `
import { validateMuscularAnswer, validateAnatomyAnswer } from './src/challengeEngine'
import { anatomyCatalog } from './src/data/anatomy'

const results = []
const check = (name, ok, detail) => { results.push({ name, ok, detail }); if (!ok) console.error('FAIL', name, detail || '') }
const target = anatomyCatalog.structuresById.get('anatomy:muscle:biceps-brachii:right')
if (!target) throw new Error('missing right biceps brachii structure')
const alias = target.aliases?.[0]
if (!alias) throw new Error('missing right biceps brachii alias')

check('learn rejects an alias (displayed name is required)',
  !validateMuscularAnswer(alias, target, true).isCorrect,
  'Learn mode should require the exact displayed name')

check('learn rejects a side prefix',
  !validateMuscularAnswer('right biceps brachii', target, true).isCorrect,
  'Learn mode should reject a side-prefixed answer')

check('learn accepts the exact displayed name',
  validateMuscularAnswer(target.name, target, true).isCorrect,
  target.name)

check('test accepts the canonical name',
  validateMuscularAnswer(target.name, target, false).isCorrect,
  target.name)

check('test accepts a side prefix',
  validateMuscularAnswer('right ' + target.name, target, false).isCorrect,
  'right ' + target.name)

check('test accepts a side suffix',
  validateMuscularAnswer(target.name + ' right', target, false).isCorrect,
  target.name + ' right')

check('test rejects the opposite side',
  !validateMuscularAnswer('left ' + target.name, target, false).isCorrect &&
    !validateMuscularAnswer(alias + ' left', target, false).isCorrect,
  'left ' + target.name)

check('test normalizes aliases with a matching side',
  validateMuscularAnswer('  ' + alias.toUpperCase() + ' — RIGHT  ', target, false).isCorrect)

check('test rejects the skeletal bone suffix',
  !validateMuscularAnswer(target.name + ' bone', target, false).isCorrect)

check('test rejects an unrelated muscle',
  !validateMuscularAnswer('triceps brachii', target, false).isCorrect,
  'triceps brachii')

const bone = anatomyCatalog.structuresById.get('anatomy:bone:frontal')
if (!bone) throw new Error('missing Frontal bone structure')
check('non-muscular anatomy keeps the shared validator',
  validateAnatomyAnswer('frontal bone', bone).isCorrect,
  'shared anatomy validation must remain unchanged')

export default results
`

const bundle = buildSync({
  stdin: { contents: entry, resolveDir: process.cwd(), loader: 'ts', sourcefile: 'verify-muscular-answer-validator.ts' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
})

const module = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString('base64')}`)
const results = module.default
const failed = results.filter(result => !result.ok)
for (const result of results) {
  console.log(`${result.ok ? 'PASS' : 'FAIL'} - ${result.name}`)
}
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
