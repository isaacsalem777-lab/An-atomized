// Deterministic unit checks for the browser-free static budget auditor.
// Run with: node --test scripts/audit-static-budget.test.mjs

import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { audit, countGlbTriangles, evaluateBudgets, TOOL_VERSION } from './audit-static-budget.mjs'

function glbFromGltf(gltf) {
  const json = Buffer.from(JSON.stringify(gltf), 'utf8')
  const paddedLength = Math.ceil(json.length / 4) * 4
  const padded = Buffer.alloc(paddedLength)
  json.copy(padded)
  const buffer = Buffer.alloc(20 + paddedLength)
  buffer.writeUInt32LE(0x46546c67, 0)
  buffer.writeUInt32LE(2, 4)
  buffer.writeUInt32LE(buffer.length, 8)
  buffer.writeUInt32LE(paddedLength, 12)
  buffer.writeUInt32LE(0x4e4f534a, 16)
  padded.copy(buffer, 20)
  return buffer
}

test('counts indexed and non-indexed TRIANGLES without modifying geometry', () => {
  const gltf = {
    asset: { version: '2.0' },
    accessors: [{ count: 12 }, { count: 9 }],
    meshes: [
      { primitives: [{ attributes: { POSITION: 0 } }] },
      { primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] },
    ],
  }
  const result = countGlbTriangles(glbFromGltf(gltf))
  assert.equal(result.gltfVersion, '2.0')
  assert.equal(result.meshes, 2)
  assert.equal(result.primitives, 2)
  assert.equal(result.triangles, 7)
})

test('counts triangle strips and fans while ignoring other primitive modes', () => {
  const gltf = {
    asset: { version: '2.0' },
    accessors: [{ count: 7 }, { count: 5 }, { count: 40 }],
    meshes: [{
      primitives: [
        { attributes: { POSITION: 0 }, mode: 5 },
        { attributes: { POSITION: 1 }, mode: 6 },
        { attributes: { POSITION: 2 }, mode: 1 },
      ],
    }],
  }
  assert.equal(countGlbTriangles(glbFromGltf(gltf)).triangles, 8)
})

test('rejects malformed GLB headers instead of inventing counts', () => {
  const valid = glbFromGltf({ asset: { version: '2.0' }, meshes: [] })
  const badMagic = Buffer.from(valid)
  badMagic.writeUInt32LE(0, 0)
  assert.throws(() => countGlbTriangles(badMagic), /magic/)
  const badLength = Buffer.from(valid)
  badLength.writeUInt32LE(valid.length + 4, 8)
  assert.throws(() => countGlbTriangles(badLength), /declared length/)
})

test('resolves the production entry chunk from dist/index.html', async () => {
  const root = await mkdtemp(join(tmpdir(), 'bot9-budget-'))
  try {
    await mkdir(join(root, 'dist', 'assets'), { recursive: true })
    await writeFile(join(root, 'dist', 'assets', 'index-test.js'), 'console.log(1)\n')
    await writeFile(
      join(root, 'dist', 'index.html'),
      '<script type="module" crossorigin src="/assets/index-test.js"></script>\n',
    )
    const report = await audit(root)
    assert.equal(report.entryJs?.path, 'dist/assets/index-test.js')
    assert.equal(report.totals.entryJsBytes, Buffer.byteLength('console.log(1)\n'))
    assert.equal(report.warnings.some(warning => warning.includes('entry chunk')), false)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('evaluates budgets deterministically and treats null actuals as failures', () => {
  const checks = evaluateBudgets(
    { entryJsBytes: 100, missingBytes: null },
    { missingBytes: 10, entryJsBytes: 100 },
  )
  assert.deepEqual(checks, [
    { name: 'entryJsBytes', limit: 100, actual: 100, pass: true },
    { name: 'missingBytes', limit: 10, actual: null, pass: false },
  ])
  assert.equal(TOOL_VERSION, '1.0.0')
})
