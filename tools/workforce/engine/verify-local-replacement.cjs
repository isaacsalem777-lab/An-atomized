const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const ts = require(path.resolve('node_modules/typescript'))

const [plan, key] = process.argv.slice(2)
const { file, regions } = JSON.parse(fs.readFileSync(plan, 'utf8'))[key]
assert.match(file, /^src\/[a-zA-Z0-9/]+\.(tsx|ts)$/)
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd()
assert.equal(git('diff', '--name-only', 'HEAD^', 'HEAD'), file)
const parent = git('show', `HEAD^:${file}`).replaceAll('\r\n', '\n')
const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed })

function canonical(text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
  assert.equal(source.parseDiagnostics.length, 0, 'Unparseable source')
  return printer.printFile(source)
}

let expected = parent
for (const [start, end, replacement] of regions.toReversed()) {
  const first = expected.indexOf(start)
  const last = expected.indexOf(end, first + start.length)
  assert.ok(first >= 0 && last >= 0 && expected.lastIndexOf(start) === first, 'Ambiguous protected region')
  const prior = expected.slice(first, last)
  expected = expected.slice(0, first) + replacement + prior.slice(prior.trimEnd().length) + expected.slice(last)
}
assert.ok(canonical(git('show', `HEAD:${file}`)) === canonical(expected),
  'Candidate differs from the trusted transformation. Generated code did not run.')
console.log('The exact reviewed transformation is safe to verify')
