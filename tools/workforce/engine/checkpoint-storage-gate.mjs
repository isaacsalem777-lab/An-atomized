import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

if (!process.argv.includes('--isolated')) {
  const { buildSync } = createRequire(resolve('package.json'))('esbuild')
  const bundled = buildSync({
    entryPoints: ['src/muscularLessonResume.ts'],
    bundle: true, write: false, platform: 'node', format: 'esm',
  }).outputFiles[0].text
  const fixturePath = fileURLToPath(import.meta.url)
  const child = spawnSync(process.execPath, [
    '--permission', `--allow-fs-read=${fixturePath}`, fixturePath, '--isolated', ...process.argv.slice(2),
  ], {
    input: bundled, stdio: ['pipe', 'inherit', 'inherit'], env: {},
    timeout: 10_000, windowsHide: true,
  })
  if (child.error) throw child.error
  process.exit(child.status ?? 1)
}

assert.equal(process.permission.has('net'), false)
assert.equal(process.permission.has('fs.write'), false)
assert.equal(process.permission.has('child'), false)
const chunks = []
for await (const chunk of process.stdin) chunks.push(chunk)
const bundled = Buffer.concat(chunks)
const {
  CHECKPOINT_SCHEMA_VERSION, legacyLessonCheckpointKey, readScopedLessonCheckpoint,
  stableLessonCheckpointKey, writeScopedLessonCheckpoint,
} = await import('data:text/javascript;base64,' + bundled.toString('base64'))

const scope = {
  lessonId: 'muscular-arm', preview: false, revision: 'previous',
  ids: ['anatomy:muscle:masseter:right', 'anatomy:muscle:temporalis:right'],
}
const legacy = legacyLessonCheckpointKey(scope)
const stable = stableLessonCheckpointKey(scope)
const checkpoint = {
  schemaVersion: CHECKPOINT_SCHEMA_VERSION, startedAt: 1700000000000,
  guided: false, index: 0, answer: 'Mass', awaitingContinue: false,
  results: [], wrongAttempts: 2, elapsedMs: 1000,
}
const raw = JSON.stringify(checkpoint)

function seed({ failReadback = false } = {}) {
  const values = new Map([[legacy, raw]])
  let writeFails = true
  let replacementAttempted = false
  const storage = {
    get length() { return values.size },
    key(index) { return [...values.keys()][index] ?? null },
    getItem(key) {
      if (failReadback && key === stable && replacementAttempted) throw new Error('Storage read unavailable')
      return values.get(key) ?? null
    },
    setItem(key, value) {
      if (key === stable) {
        replacementAttempted = true
        if (writeFails) throw new Error('Storage quota')
      }
      values.set(key, value)
    },
    removeItem(key) { values.delete(key) },
  }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true, value: { length: 0, getItem() { return null }, removeItem() {} },
  })
  return { storage, allowWrites() { writeFails = false } }
}

if (!process.argv.includes('--scoped-only')) {
  const fixture = seed()
  assert.equal(readScopedLessonCheckpoint(scope, scope.ids)?.answer, 'Mass')
  assert.equal(fixture.storage.getItem(legacy), raw, 'migration must retain the only saved copy when replacement fails')
  assert.equal(fixture.storage.getItem(stable), null)
  fixture.allowWrites()
  assert.equal(readScopedLessonCheckpoint(scope, scope.ids)?.wrongAttempts, 2)
  assert.ok(fixture.storage.getItem(stable))
  assert.equal(fixture.storage.getItem(legacy), null)

  const inaccessible = seed({ failReadback: true })
  let recovered
  assert.doesNotThrow(() => { recovered = readScopedLessonCheckpoint(scope, scope.ids) },
    'a failed stable-key readback cannot cancel the recovered answer')
  assert.equal(recovered?.answer, 'Mass')
  assert.equal(inaccessible.storage.getItem(legacy), raw)
}

if (process.argv.includes('--full') || process.argv.includes('--scoped-only')) {
  for (const next of [checkpoint, undefined]) {
    const fixture = seed()
    writeScopedLessonCheckpoint(scope, next)
    assert.equal(fixture.storage.getItem(legacy), raw, 'failed save or tombstone must preserve the legacy checkpoint')
    fixture.allowWrites()
    writeScopedLessonCheckpoint(scope, next)
    assert.ok(fixture.storage.getItem(stable))
    assert.equal(fixture.storage.getItem(legacy), null)
  }
}
console.log('PASS muscular storage failure, legacy preservation and successful retry' + (process.argv.includes('--full') ? ', including scoped writes and clears' : ''))
