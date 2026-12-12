// Bot10 browser-free consolidation verifier for the recovered candidate commit.
//
// It does not run a browser, bind a port, edit runtime files, claim anatomy
// acceptance, merge, push or touch development. It reruns the adopted static
// verifiers and records source-contract evidence for the two corrective fixes:
//   1. readiness: a replacement viewport starts a fresh fetch when the last
//      consumer aborts the previous in-flight request;
//   2. mastery: a saved result is mastered only when its credited target set
//      covers the current lesson target set.
//
// Usage:
//   node scripts/verify-readiness-consolidation-7587190.mjs
//   node scripts/verify-readiness-consolidation-7587190.mjs --with-build
//
// --with-build additionally builds dist locally, audits it and verifies the
// recorded entry hashes. It still serves nothing and binds no port.

import { execFileSync, execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const basis = '75871902919183558bb65afa51e7fee4409f4e92'
const bot9LoaderFix = '65dd164122a973cb6795ce292f0b3070336e6d0e'
const bot8ViewportFix = '6db98b45d0b8bf5aae40408436e6cac661b9c01c'
const bot3MasteryFix = '12f645951de19c77a03ba2f400cb02d9a60fbf40'
const expectedViewportBlob = 'cbd41f23fd675709cb751e9fff1ba4bdc8081205'
const reportPath = path.join(repoRoot, 'docs/m3/inventory/READINESS-CONSOLIDATION-7587190-VERIFICATION.json')
const protectedPathspecs = [
  'src',
  'public',
  'docs/curriculum',
  'playwright*.config.ts',
  'vite*.config.ts',
  'package.json',
  'package-lock.json',
  'index.html',
]
const verifiers = [
  'scripts/verify-muscular-scaling.mjs',
  'scripts/verify-regional-gameplay.mjs',
  'scripts/verify-bot8-regional-limb-selection.mjs',
  'scripts/verify-bot8-eleven-targets.mjs',
]
const npmVerifiers = [
  { command: 'test:bot9-loading', expect: /6 passed/ },
  { command: 'typecheck', expect: null },
  { command: 'test:budget', expect: /pass 5/ },
  { command: 'validate:muscular-assets', expect: /MUSCULAR ASSET VALIDATION PASSED/ },
  { command: 'verify:bot3-checkpoint-keys', expect: /12\/12 checks passed/ },
  { command: 'verify:bot8-render', expect: /6\/6 checks passed/ },
  { command: 'verify:bot8-gesture', expect: /9\/9 checks passed/ },
]
const extraCommands = [
  {
    label: 'regional move credit boundary module tests',
    line: 'npx playwright test --config=playwright.review-regional-move.config.ts',
    expect: /9 passed/,
  },
  {
    label: 'Bot3 stable checkpoint-key module tests',
    line: 'npx playwright test --config=playwright.bot3-checkpoint-keys.config.ts',
    expect: /14 passed/,
  },
  {
    label: 'Bot3 checkpoint serialization module tests',
    line: 'npx playwright test --config=playwright.bot3-serialization.config.ts',
    expect: /5 passed/,
  },
  {
    label: 'Bot3 resume and progress migration module tests',
    line: 'npx playwright test --config=playwright.bot3-resume.config.ts',
    expect: /23 passed/,
  },
]

const normalizedSha256 = raw => createHash('sha256').update(raw.toString('utf8').replaceAll('\r\n', '\n')).digest('hex')
const git = (args, options = {}) => execFileSync('git', ['-C', repoRoot, ...args], { encoding: 'utf8', ...options }).trim()
const checks = []
const check = (name, pass, detail) => checks.push({ name, pass: Boolean(pass), detail: String(detail) })

try {
  git(['merge-base', '--is-ancestor', basis, 'HEAD'])
  check('current branch descends from recovered candidate', true, git(['rev-parse', 'HEAD']))
} catch {
  check('current branch descends from recovered candidate', false, git(['rev-parse', 'HEAD']))
}

const approvedProductChange = 'src/components/Viewport.tsx'
const bot3ProductChanges = git(['diff', '--name-only', basis, bot3MasteryFix]).split('\n').map(line => line.trim()).filter(Boolean)
const approvedProductChanges = new Set([approvedProductChange, ...bot3ProductChanges])
const listFiles = value => value.split('\n').map(line => line.trim()).filter(Boolean).filter(file => !approvedProductChanges.has(file))
const protectedFromBasis = listFiles(git(['diff', '--name-only', basis, 'HEAD', '--', ...protectedPathspecs]))
const protectedUnstaged = listFiles(git(['diff', '--name-only', '--', ...protectedPathspecs]))
const protectedStaged = listFiles(git(['diff', '--cached', '--name-only', 'HEAD', '--', ...protectedPathspecs]))
check('only approved readiness and mastery fixes differ from the product basis',
  protectedFromBasis.length === 0 && protectedUnstaged.length === 0 && protectedStaged.length === 0,
  [...protectedFromBasis, ...protectedUnstaged, ...protectedStaged].join('; ')
    || `approved=${approvedProductChanges.size} files`)

const blobAt = (ref, file) => git(['rev-parse', `${ref}:${file}`])
const adoptedLoader = ['src/components/muscularViewer.ts', 'tests/bot9-fullbody-loading.spec.ts']
check('Bot9 loader fix is blob-identical to the T-10INBOUND fix line',
  adoptedLoader.every(file => blobAt('HEAD', file) === blobAt(bot9LoaderFix, file)),
  adoptedLoader.map(file => `${file}=${blobAt('HEAD', file).slice(0, 12)}`).join('; '))
check('Bot8 Viewport generation-token fix is adopted exactly',
  blobAt('HEAD', approvedProductChange) === expectedViewportBlob
    && blobAt('HEAD', approvedProductChange) === blobAt(bot8ViewportFix, approvedProductChange),
  `${approvedProductChange}=${blobAt('HEAD', approvedProductChange)}`)
check('Bot3 identity-mastery fixes are blob-identical to the verified tip',
  bot3ProductChanges.length > 0 && bot3ProductChanges.every(file => blobAt('HEAD', file) === blobAt(bot3MasteryFix, file)),
  `${bot3ProductChanges.length} files; tip=${bot3MasteryFix}`)

const verifierResults = []
for (const relative of verifiers) {
  let stdout = ''
  let failed = false
  try {
    stdout = execFileSync(process.execPath, [relative], {
      cwd: repoRoot,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
  } catch (error) {
    failed = true
    stdout = `${error.stdout ?? ''}${error.stderr ?? ''}`
  }
  const lines = stdout.split('\n').map(line => line.trim()).filter(Boolean)
  const summary = lines.find(line => /(?:passed:|checks passed|\d+\/\d+ checks)/.test(line))
    ?? lines.at(-1)
    ?? 'no output'
  check(`${relative} passes`, !failed && /(?:passed:|checks passed|\d+\/\d+ checks)/.test(stdout), summary)
  verifierResults.push({ script: relative, pass: !failed, summary })
}

const npmResults = []
for (const entry of npmVerifiers) {
  let output = ''
  let failed = false
  try {
    output = execSync(`npm run ${entry.command} 2>&1`, {
      cwd: repoRoot,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
  } catch (error) {
    failed = true
    output = `${error.stdout ?? ''}${error.stderr ?? ''}`
  }
  const summary = output.split('\n').map(line => line.trim()).filter(Boolean).at(-1) ?? 'no output'
  check(`npm run ${entry.command} passes`,
    !failed && (entry.expect === null || entry.expect.test(output)), summary)
  npmResults.push({ command: entry.command, pass: !failed, summary })
}

const extraResults = []
for (const entry of extraCommands) {
  let output = ''
  let failed = false
  try {
    output = execSync(`${entry.line} 2>&1`, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
  } catch (error) {
    failed = true
    output = `${error.stdout ?? ''}${error.stderr ?? ''}`
  }
  const summary = output.split('\n').map(line => line.trim()).filter(Boolean).at(-1) ?? 'no output'
  check(`${entry.label} passes`, !failed && entry.expect.test(output), summary)
  extraResults.push({ label: entry.label, command: entry.line, pass: !failed, summary })
}

let coverage
try {
  const stdout = execFileSync(process.execPath, ['scripts/snapshot-head-neck-coverage.mjs', '--stdout'], {
    cwd: repoRoot,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  coverage = JSON.parse(stdout)
  check('coverage basis preserved at 187/240',
    coverage.denominator === 240 && coverage.integrated === 187
      && coverage.incompleteIds.length === 53
      && (coverage.runtimeOutsideBasis ?? []).length === 0,
    `${coverage.integrated}/${coverage.denominator}; ${coverage.incompleteIds.length} incomplete; ${(coverage.runtimeOutsideBasis ?? []).length} outside basis`)
} catch (error) {
  coverage = { error: String(error) }
  check('coverage basis preserved at 187/240', false, String(error))
}

const viewerText = (await fs.readFile(path.join(repoRoot, 'src/components/muscularViewer.ts'))).toString('utf8')
const deleteIndex = viewerText.indexOf('pendingResponses.delete(key)')
const abortIndex = viewerText.indexOf('entry.controller.abort()')
check('aborted cache entry is removed before replacement fetch',
  viewerText.includes('entry.consumers === 0 && pendingResponses.get(key) === entry')
    && deleteIndex >= 0 && abortIndex >= 0 && deleteIndex < abortIndex,
  `muscularViewer.ts delete@${deleteIndex} abort@${abortIndex}`)

const lessonViewText = (await fs.readFile(path.join(repoRoot, 'src/components/MuscularLessonView.tsx'))).toString('utf8')
check('result screen requires earned mastery',
  lessonViewText.includes('useState(isMuscularLessonMastered(progress) && !savedCheckpoint)')
    && !lessonViewText.includes('Boolean(progress.identification && !savedCheckpoint)'),
  'MuscularLessonView.tsx mastery contract present; unearned-result initializer absent')

const progressText = (await fs.readFile(path.join(repoRoot, 'src/muscularProgress.ts'))).toString('utf8')
check('credited target identities are canonicalized before mastery',
  progressText.includes('function readTargetIds(')
    && progressText.includes('canonicalMuscleId(id, MUSCLE_ID_ALIASES)')
    && progressText.includes('const currentCanonicalIds = currentIds.map(id => canonicalMuscleId(id, MUSCLE_ID_ALIASES))')
    && progressText.includes('const pendingIds = currentIds.filter((_, index) => !canonicalIds.has(currentCanonicalIds[index]))')
    && progressText.includes('Boolean(progress.identification) && !progress.pendingIds?.length'),
  'muscularProgress.ts canonicalization and no-pending mastery contract present')

const specText = (await fs.readFile(path.join(repoRoot, 'tests/bot9-fullbody-loading.spec.ts'))).toString('utf8')
check('immediate-remount regression test is present',
  specText.includes("test('immediate remount starts a fresh fetch when the last consumer aborts'"),
  'bot9-fullbody-loading.spec.ts')

const withBuild = process.argv.includes('--with-build')
let buildEvidence = null
if (withBuild) {
  let buildOutput = ''
  let buildFailed = false
  try {
    buildOutput = execSync('npm run build 2>&1', { cwd: repoRoot, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
  } catch (error) {
    buildFailed = true
    buildOutput = `${error.stdout ?? ''}${error.stderr ?? ''}`
  }
  const buildSummary = buildOutput.split('\n').map(line => line.trim()).filter(Boolean).at(-1) ?? 'no output'
  check('npm run build passes', !buildFailed, buildSummary)

  let auditOutput = ''
  let auditFailed = false
  try {
    auditOutput = execSync('npm run audit:static-budget 2>&1', { cwd: repoRoot, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
  } catch (error) {
    auditFailed = true
    auditOutput = `${error.stdout ?? ''}${error.stderr ?? ''}`
  }
  const auditStart = auditOutput.indexOf('{')
  const auditEnd = auditOutput.lastIndexOf('}')
  let audit = null
  try {
    audit = JSON.parse(auditOutput.slice(auditStart, auditEnd + 1))
  } catch (error) {
    auditFailed = true
    audit = { parseError: String(error) }
  }
  check('npm run audit:static-budget is clean',
    !auditFailed && audit.status === 'unconstrained' && (audit.warnings ?? []).length === 0,
    `status=${audit.status}; warnings=${(audit.warnings ?? []).length}`)

  const indexBuffer = await fs.readFile(path.join(repoRoot, 'dist/index.html'))
  const indexText = indexBuffer.toString('utf8')
  const indexSha256 = createHash('sha256').update(indexBuffer).digest('hex').toUpperCase()
  const entryMatch = indexText.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/)
  const entryUrl = entryMatch?.[0] ?? null
  const entryPath = entryUrl ? path.join(repoRoot, 'dist', entryUrl.slice(1)) : null
  const entryBytes = entryPath ? (await fs.readFile(entryPath)).length : null
  const entrySha256 = entryPath
    ? createHash('sha256').update(await fs.readFile(entryPath)).digest('hex')
    : null
  check('local build matches recorded product evidence',
    indexSha256 === '2EDAAD7684E71F3A8F18E799D05218BE92D310FB98B0A8C070F8E8072A527785'
      && entryUrl === '/assets/index-HHUaLsSn.js'
      && entrySha256 === 'b4df9185a94fe9580c2ea602bcfcc763ce5e35d62658ef9409dc790a1e53ba80',
    `index=${indexSha256}; entry=${entryUrl} ${entrySha256}`)

  buildEvidence = {
    withBuild: true,
    builtAtHead: git(['rev-parse', 'HEAD']),
    indexHtmlSha256: indexSha256,
    entryUrl,
    entryBytes,
    entrySha256,
    audit: {
      status: audit.status,
      warnings: audit.warnings ?? [],
      distBytes: audit.totals?.distBytes ?? null,
      entryJsBytes: audit.totals?.entryJsBytes ?? null,
      muscularGlbBytes: audit.totals?.muscularGlbBytes ?? null,
      muscularGlbTriangles: audit.totals?.muscularGlbTriangles ?? null,
    },
    served: false,
  }
}

const pass = checks.every(result => result.pass)
const report = {
  id: 'bot10-readiness-consolidation-7587190-verification',
  directiveAcknowledgement: 'ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.',
  generatedAt: new Date().toISOString(),
  basisSha: basis,
  adoptedBot9LoaderFix: bot9LoaderFix,
  adoptedBot8ViewportFix: bot8ViewportFix,
  adoptedBot3MasteryFix: bot3MasteryFix,
  verifiedAtHead: git(['rev-parse', 'HEAD']),
  worktree: repoRoot.replaceAll('\\', '/'),
  branch: git(['rev-parse', '--abbrev-ref', 'HEAD']),
  pass,
  totals: { checks: checks.length, passed: checks.filter(result => result.pass).length, failed: checks.filter(result => !result.pass).length },
  checks,
  verifierResults,
  npmResults,
  extraResults,
  buildEvidence,
  coverage: coverage && !coverage.error ? {
    denominator: coverage.denominator,
    integrated: coverage.integrated,
    incomplete: coverage.incompleteIds.length,
    runtimeOutsideBasis: coverage.runtimeOutsideBasis ?? [],
  } : coverage,
  sourceHashes: {
    muscularViewer: normalizedSha256(await fs.readFile(path.join(repoRoot, 'src/components/muscularViewer.ts'))),
    muscularProgress: normalizedSha256(await fs.readFile(path.join(repoRoot, 'src/muscularProgress.ts'))),
    muscularLessonResume: normalizedSha256(await fs.readFile(path.join(repoRoot, 'src/muscularLessonResume.ts'))),
    muscularLessonView: normalizedSha256(await fs.readFile(path.join(repoRoot, 'src/components/MuscularLessonView.tsx'))),
    remountSpec: normalizedSha256(await fs.readFile(path.join(repoRoot, 'tests/bot9-fullbody-loading.spec.ts'))),
    bot3SerializationConfig: normalizedSha256(await fs.readFile(path.join(repoRoot, 'playwright.bot3-serialization.config.ts'))),
  },
  browserUsed: false,
  portBound: false,
  acceptanceClaimed: false,
  mergeOrPush: false,
  developmentChanged: false,
}
await fs.writeFile(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8')
process.stdout.write(`${pass ? 'PASS' : 'FAIL'} ${report.totals.passed}/${report.totals.checks} consolidation checks\n`)
for (const result of checks.filter(item => !item.pass)) process.stdout.write(`FAIL ${result.name}: ${result.detail}\n`)
process.stdout.write(`Report: ${reportPath}\n`)
if (!pass) process.exitCode = 1
