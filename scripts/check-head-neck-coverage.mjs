import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const snapshot = new URL('../docs/m3/inventory/head-neck-coverage.json', import.meta.url)
const expected = JSON.parse(readFileSync(snapshot, 'utf8'))
const generator = new URL('./snapshot-head-neck-coverage.mjs', import.meta.url)
const { fileURLToPath } = await import('node:url')
const result = spawnSync(process.execPath, [fileURLToPath(generator), '--stdout'], {
  cwd: fileURLToPath(new URL('../', import.meta.url)),
  encoding: 'utf8',
  maxBuffer: 8 * 1024 * 1024,
})

if (result.error) throw result.error
if (result.status !== 0) throw new Error(result.stderr || 'Coverage generation failed.')
const current = JSON.parse(result.stdout)
if (JSON.stringify(expected) !== JSON.stringify(current)) {
  throw new Error('Head and Neck coverage is stale. Run node scripts/snapshot-head-neck-coverage.mjs and review the diff.')
}
if (current.runtimeOutsideBasis.length) throw new Error('Head and Neck contains targets outside the inventory.')
console.log(`Coverage matches runtime: ${current.integrated}/${current.denominator} integrated, ${current.incompleteIds.length} open.`)
