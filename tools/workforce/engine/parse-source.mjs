import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const requireProject = createRequire(resolve('package.json'))
const path = process.argv[2]
const source = readFileSync(0, 'utf8')
if (path.endsWith('.css')) {
  requireProject('postcss').parse(source, { from: path })
  process.exit(0)
}
const ts = requireProject('typescript')
const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest)
for (const diagnostic of file.parseDiagnostics) {
  console.error(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
}
process.exitCode = Number(file.parseDiagnostics.length > 0)
