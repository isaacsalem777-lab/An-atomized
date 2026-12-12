// Bot10 browser-free verifier for AXIOM's standalone 2HF-N staging notice.
//
// It reads the published AXIOM worktree read-only. It does not edit AXIOM,
// register identities, change coverage, bind a port, launch a browser, merge,
// push or claim acceptance.

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const argRoot = process.argv.find(arg => arg.startsWith('--axiom-root='))?.slice('--axiom-root='.length)
const axiomRoot = path.resolve(argRoot ?? process.env.AXIOM_ROOT ?? 'research-inputs/worktrees/axiom-limb-trunk-order')
const reportPath = path.join(repoRoot, 'docs/m3/inventory/AXIOM-2HF-N-STAGING-NOTICE-VERIFICATION.json')

const expectedCommit = '215be9282aa6592e1d230c06f909e4e2e14f5fa0'
const expectedParent = 'd3153274eb1c722d687d65695533de8548186292'
const expectedHashes = {
  'HAND-FOOT-GRANULARITY-DECISION.json': 'ea79adcf1dd5f740549014ab33da6e7e7ebf50d6701b2d076c528364d4b11566',
  'SOURCED-FACTS-INCREMENT-2HF-NUMBERED.json': '419906b940f93a389152462aee68d19695f356885ff914e2c346f7a9dc059396',
  'MUSCULAR-CURRICULUM-MANIFEST.json': '89a7ad04a74a8894d5ef88014a0be43bf72362efb1639bed6d5277c41b0dd3e7',
}

const checks = []
const check = (name, pass, detail) => checks.push({ name, pass: Boolean(pass), detail: String(detail) })
const git = (...args) => execFileSync('git', ['-C', axiomRoot, ...args], { encoding: 'utf8' }).trim()
const muscularDir = path.join(axiomRoot, 'docs/curriculum/muscular')
const read = name => fs.readFile(path.join(muscularDir, name))
const readJson = async name => JSON.parse((await read(name)).toString('utf8'))
const sha256 = buffer => createHash('sha256').update(buffer).digest('hex')

let commit = null
let parent = null
let branch = null
let status = null
try {
  commit = git('rev-parse', 'HEAD')
  parent = git('rev-parse', 'HEAD^')
  branch = git('rev-parse', '--abbrev-ref', 'HEAD')
  status = git('status', '--short')
  check('AXIOM stands at the published 2HF-N commit', commit === expectedCommit, `${commit} parent=${parent} branch=${branch}`)
  check('AXIOM 2HF-N commit has the stated parent and clean tree',
    parent === expectedParent && status === '',
    `parent=${parent}; status=${status || 'clean'}`)
} catch (error) {
  check('AXIOM stands at the published 2HF-N commit', false, String(error))
  check('AXIOM 2HF-N commit has the stated parent and clean tree', false, String(error))
}

const artifactHashes = {}
for (const [name, expected] of Object.entries(expectedHashes)) {
  try {
    const actual = sha256(await read(name))
    artifactHashes[name] = actual
    check(`${name} SHA-256 matches the Bot10 delivery`, actual === expected, actual)
  } catch (error) {
    artifactHashes[name] = null
    check(`${name} SHA-256 matches the Bot10 delivery`, false, String(error))
  }
}

try {
  const handoff = (await read('HANDOFF-TO-SOVERIGNSPUNISHMENT.md')).toString('utf8')
  artifactHashes['HANDOFF-TO-SOVERIGNSPUNISHMENT.md'] = sha256(Buffer.from(handoff))
  check('AXIOM handoff records step 10 and the 2HF-N downstream gates',
    handoff.includes('10. Batch `2HF-N` is staged only after HEPHESTUS')
    && handoff.includes('SIX-SIDED-PRISM verifies placement and isolated selection')
    && handoff.includes('Do not use group meshes for the numbered individuals')
    && handoff.includes('mirror one side from the other')
    && handoff.includes('create a new lesson home'),
    'step 10 present; no group mesh, synthetic split, mirror or new lesson')
} catch (error) {
  check('AXIOM handoff records step 10 and the 2HF-N downstream gates', false, String(error))
}

let ledger = null
let facts = null
let decision = null
let manifest = null
try {
  ledger = await readJson('CANONICAL-IDENTITY-LEDGER.json')
  const counts = ledger.counts ?? {}
  check('Bot1 131-row ledger accounting is unchanged',
    counts.identityRows === 131 && counts.sourcedRuntimeIntegratedRows === 21
      && counts.sourcedIncrementRows === 89 && counts.sourcedRows === 110
      && counts.pendingRows === 21,
    JSON.stringify(counts))
} catch (error) {
  check('Bot1 131-row ledger accounting is unchanged', false, String(error))
}

try {
  facts = await readJson('SOURCED-FACTS-INCREMENT-2HF-NUMBERED.json')
  const counts = facts.counts ?? {}
  const records = Object.values(facts.records ?? {})
  const ids = records.flatMap(record => record.anatomyIds ?? [])
  check('2HF-N standalone package has 15 records and 30 sided rows',
    counts.records === 15 && counts.sidedIdentityRows === 30
      && records.length === 15 && ids.length === 30
      && new Set(ids).size === 30,
    `counts=${JSON.stringify(counts)}; records=${records.length}; ids=${ids.length}/${new Set(ids).size}`)
  check('2HF-N previousCommit pins d315327',
    facts.previousCommit === expectedParent, String(facts.previousCommit))
  check('2HF-N remains outside the 131-row ledger',
    facts.ledgerImpact === 'outside-131-row-Bot1-ledger'
    && records.every(record => (record.lessonHome ?? null) === null),
    `ledgerImpact=${facts.ledgerImpact}; all lessonHome null=${records.every(record => (record.lessonHome ?? null) === null)}`)
  check('2HF-N carries five field-cited facts per record',
    counts.factFieldsPerRecord === 5 && counts.sourceReferences === 5
      && records.every(record => ['location', 'origin', 'insertion', 'actions', 'innervation']
        .every(field => (record.facts?.[field]?.sourceIds ?? []).length > 0)),
    `factFields=${counts.factFieldsPerRecord}; sources=${counts.sourceReferences}`)
  check('2HF-N pairs left/right and keeps groups non-selectable',
    records.every(record => {
      const relationships = record.relationships ?? []
      const left = record.sideIds?.left
      const right = record.sideIds?.right
      return left && right
        && relationships.some(rel => rel.type === 'paired-with' && rel.sourceId === left && rel.targetId === right)
        && relationships.some(rel => rel.type === 'paired-with' && rel.sourceId === right && rel.targetId === left)
        && relationships.some(rel => /classified-under-non-selectable-grouping/.test(rel.type ?? '') && rel.selectable === false)
    }),
    '15/15 records checked')
  const heldKeys = (facts.gaps ?? []).map(gap => gap.groupKey ?? gap.key ?? gap.id).sort()
  check('2HF-N holds palmar interossei and foot lumbricals as source gaps',
    JSON.stringify(heldKeys) === JSON.stringify(['lumbrical-of-foot', 'palmar-interosseous-of-hand']),
    heldKeys.join(', '))

  if (ledger) {
    const ledgerIds = new Set((ledger.identityRows ?? []).flatMap(row => row.proposedIdentityIds ?? []))
    const overlap = ids.filter(id => ledgerIds.has(id))
    check('2HF-N IDs do not overlap the Bot1 ledger', overlap.length === 0,
      overlap.length ? overlap.join(', ') : '0 overlaps')
  } else {
    check('2HF-N IDs do not overlap the Bot1 ledger', false, 'ledger unavailable')
  }
} catch (error) {
  for (const name of [
    '2HF-N standalone package has 15 records and 30 sided rows',
    '2HF-N previousCommit pins d315327',
    '2HF-N remains outside the 131-row ledger',
    '2HF-N carries five field-cited facts per record',
    '2HF-N pairs left/right and keeps groups non-selectable',
    '2HF-N holds palmar interossei and foot lumbricals as source gaps',
    '2HF-N IDs do not overlap the Bot1 ledger',
  ]) check(name, false, String(error))
}

try {
  decision = await readJson('HAND-FOOT-GRANULARITY-DECISION.json')
  const accepted = decision.decision?.accepted ?? {}
  const gates = (decision.downstreamGates ?? []).join(' | ')
  check('granularity decision accepts 15 numbered families / 30 sided rows',
    accepted.acceptedIdentityCount === 15
      && accepted.acceptedSidedRows === 30
      && (decision.effectOnLedger?.ledgerUnchanged ?? false) === true
      && decision.effectOnLedger?.canonicalLedgerRows === 131,
    `accepted=${accepted.acceptedIdentityCount}/${accepted.acceptedSidedRows}; ledgerUnchanged=${decision.effectOnLedger?.ledgerUnchanged}`)
  check('granularity decision preserves all four downstream gates',
    ['HEPHESTUS', 'SIX-SIDED-PRISM', 'SOVERIGNSPUNISHMENT/Bot10', 'JUDGEMAN']
      .every(owner => gates.includes(owner)),
    gates)
} catch (error) {
  check('granularity decision accepts 15 numbered families / 30 sided rows', false, String(error))
  check('granularity decision preserves all four downstream gates', false, String(error))
}

try {
  manifest = await readJson('MUSCULAR-CURRICULUM-MANIFEST.json')
  const actions = manifest.granularityActions ?? []
  check('manifest indexes 2HF-N under granularityActions, not increments',
    actions.some(action => action.file === 'HAND-FOOT-GRANULARITY-DECISION.json'
      && action.ledgerImpact === 'outside-131-row-Bot1-ledger')
      && actions.some(action => action.file === 'SOURCED-FACTS-INCREMENT-2HF-NUMBERED.json'
        && action.batch === '2HF-N' && action.rows === 15 && action.sidedIdentityRows === 30)
      && !(manifest.increments ?? []).some(increment => increment.batch === '2HF-N'),
    `granularityActions=${actions.length}; increments=${(manifest.increments ?? []).length}`)
} catch (error) {
  check('manifest indexes 2HF-N under granularityActions, not increments', false, String(error))
}

const pass = checks.every(result => result.pass)
const report = {
  id: 'bot10-axiom-2hfn-staging-notice-verification',
  directiveAcknowledgement: 'ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.',
  generatedAt: new Date().toISOString(),
  axiomRoot: axiomRoot.replaceAll('\\', '/'),
  expectedCommit,
  expectedParent,
  observedCommit: commit,
  observedParent: parent,
  observedBranch: branch,
  artifactHashes,
  pass,
  totals: { checks: checks.length, passed: checks.filter(result => result.pass).length, failed: checks.filter(result => !result.pass).length },
  checks,
  bot10Decision: 'staging notice recorded; registration, lesson-home assignment and coverage recomputation remain blocked until HEPHESTUS geometry and SIX-SIDED-PRISM placement/selection gates pass',
  browserUsed: false,
  portBound: false,
  axiomWorktreeEdited: false,
  identityRegistered: false,
  coverageChanged: false,
  acceptanceClaimed: false,
  mergeOrPush: false,
}
await fs.writeFile(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8')
process.stdout.write(`${pass ? 'PASS' : 'FAIL'} ${report.totals.passed}/${report.totals.checks} AXIOM 2HF-N staging checks\n`)
for (const result of checks.filter(item => !item.pass)) process.stdout.write(`FAIL ${result.name}: ${result.detail}\n`)
process.stdout.write(`Report: ${reportPath}\n`)
if (!pass) process.exitCode = 1
