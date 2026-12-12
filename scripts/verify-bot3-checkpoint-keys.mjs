import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = relative => readFileSync(resolve(root, relative), 'utf8')

const resume = read('src/muscularLessonResume.ts')
const progress = read('src/muscularProgress.ts')
const view = read('src/components/MuscularLessonView.tsx')
const spec = read('tests/bot3-checkpoint-keys.spec.ts')
const config = read('playwright.bot3-checkpoint-keys.config.ts')
const stableFn = resume.slice(
  resume.indexOf('export function stableLessonCheckpointKey'),
  resume.indexOf('export function legacyLessonCheckpointKey'),
)

const checks = [
  [
    'stable namespace is v2 and separate from revision-bearing v1 keys',
    resume.includes("export const STABLE_CHECKPOINT_NAMESPACE = 'an-atomized-muscle-resume-v2'") &&
      resume.includes("const LEGACY_CHECKPOINT_NAMESPACE = 'an-atomized-muscle-resume-v1'"),
  ],
  [
    'stable key contains only namespace, preview and lesson ID',
    /return JSON\.stringify\(\[STABLE_CHECKPOINT_NAMESPACE, scope\.preview, scope\.lessonId\]\)/.test(stableFn) &&
      !stableFn.includes('revision') &&
      !stableFn.includes('scope.ids'),
  ],
  [
    'MuscularLessonView uses scoped helpers, not direct key helpers',
    view.includes('readScopedLessonCheckpoint') &&
      view.includes('stableLessonCheckpointKey') &&
      view.includes('writeScopedLessonCheckpoint') &&
      !/import \{[^}]*\breadLessonCheckpoint\b/.test(view) &&
      !/import \{[^}]*\bwriteLessonCheckpoint\b/.test(view) &&
      !view.includes("'an-atomized-muscle-resume-v1'"),
  ],
  [
    'scoped read prefers stable storage before legacy migration',
    resume.indexOf('const key = stableLessonCheckpointKey(scope)') < resume.indexOf('findLegacyCheckpoint(scope, ids, aliases)') &&
      resume.includes('if (raw !== undefined && raw !== null)'),
  ],
  [
    'legacy results are canonicalized and unknown identities are rejected',
    /const canonical = canonicalMuscleId\(raw\.structureId, aliases\)/.test(resume) &&
      /if \(!legacyCanonicalSet\.has\(canonical\)\) return undefined/.test(resume),
  ],
  [
    'partial answer and wrong streak survive only for an unchanged target',
    (resume.match(/answer: targetChanged \? '' : saved\.answer/g) ?? []).length >= 2 &&
      (resume.match(/wrongAttempts: targetChanged \? 0 : saved\.wrongAttempts/g) ?? []).length >= 2,
  ],
  [
    'completed checkpoint is retired instead of replayed',
    /currentIds\.every\(id => currentById\.has\(id\)\) \? \{ complete: true \} : undefined/.test(resume) &&
      resume.includes('removeLegacyKeys(scope)'),
  ],
  [
    'scoped write clears the stable key and retires legacy keys',
    /export function writeScopedLessonCheckpoint[\s\S]*?clearScopedCheckpoint\(key\)[\s\S]*?removeLegacyKeys\(scope\)/.test(resume),
  ],
  [
    'direct key helpers remain available for LessonView compatibility',
    /export function readLessonCheckpoint\(/.test(resume) &&
      /export function writeLessonCheckpoint\(/.test(resume),
  ],
  [
    'preview mastery uses the same earned-result gate as stored progress',
    /export function isEarnedIdentificationResult/.test(progress) &&
      /isEarnedIdentificationResult\(result, lesson\.ids\.length\)/.test(progress) &&
      view.includes('isEarnedIdentificationResult(result, ids.length) ? { identification: result } : {}'),
  ],
  [
    'module spec covers handoff-required inventory cases',
    [
      'normal and preview checkpoints remain isolated',
      'insertion before the prompt',
      'insertion ahead of credited work',
      'removal drops retired results',
      'alias collapse merges bilateral results',
      'invalid legacy records are not promoted',
      'completed legacy checkpoint is retired',
      'exact Learn and Test state survives migration',
      'AXIOM regional moves',
      'replay after completion clears both stable and legacy keys',
    ].every(name => spec.includes(name)),
  ],
  [
    'module config is browser-free and single worker',
    config.includes("testMatch: ['**/bot3-checkpoint-keys.spec.ts']") &&
      config.includes('workers: 1') &&
      !config.includes('webServer') &&
      !/port\s*:/.test(config),
  ],
]

const failures = checks.filter(([, passed]) => !passed).map(([name]) => name)
for (const [name, passed] of checks) {
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}`)
}
if (failures.length > 0) {
  console.error(`\nBot3 checkpoint-key contract failed (${failures.length}/${checks.length}): ${failures.join('; ')}`)
  process.exit(1)
}
console.log(`\nBot3 checkpoint-key contract verified: ${checks.length}/${checks.length} checks passed.`)
