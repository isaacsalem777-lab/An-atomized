import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { performance } from 'node:perf_hooks'

const root = resolve(import.meta.dirname, '..')
const out = join(mkdtempSync(join(tmpdir(), 'bot3-serialization-')), 'resume.mjs')
execFileSync(process.execPath, [
  resolve(root, 'node_modules/esbuild/bin/esbuild'),
  resolve(root, 'src/muscularLessonResume.ts'),
  '--bundle',
  '--format=esm',
  '--platform=node',
  '--outfile=' + out,
  '--log-level=error',
])

function memoryStorage() {
  const values = new Map()
  return {
    get length() { return values.size },
    clear: () => values.clear(),
    getItem: key => values.get(key) ?? null,
    key: index => [...values.keys()][index] ?? null,
    removeItem: key => { values.delete(key) },
    setItem: (key, value) => { values.set(key, String(value)) },
  }
}

globalThis.localStorage = memoryStorage()
globalThis.sessionStorage = memoryStorage()
const {
  CHECKPOINT_SCHEMA_VERSION,
  readLessonCheckpoint,
  writeLessonCheckpoint,
} = await import(pathToFileURL(out).href)

const ids = Array.from({ length: 600 }, (_, index) => 'anatomy:muscle:proof:' + index)
const results = ids.slice(0, 200).map(structureId => ({
  structureId,
  originalAnswer: 'proof answer',
  normalizedAnswer: 'proof answer',
  expectedName: 'Proof',
  correct: true,
  durationMs: 1000,
}))
const checkpoint = {
  schemaVersion: CHECKPOINT_SCHEMA_VERSION,
  startedAt: 1_700_000_000_000,
  guided: false,
  index: 200,
  answer: '',
  awaitingContinue: false,
  results,
  wrongAttempts: 0,
  elapsedMs: 1000,
  targetId: ids[200],
  targetIds: ids,
}
const iterations = 10_000

function naiveWrite(key, value) {
  localStorage.setItem(key, JSON.stringify({
    ...value,
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    startedAt: value.startedAt,
  }))
}

function measure(label, write) {
  const timings = []
  for (let run = 0; run < 3; run += 1) {
    for (let index = 0; index < iterations; index += 1) {
      checkpoint.answer = 'answer-' + index
      checkpoint.elapsedMs = 1000 + index
      write(label, checkpoint)
    }
    const started = performance.now()
    for (let index = 0; index < iterations; index += 1) {
      checkpoint.answer = 'answer-' + index
      checkpoint.elapsedMs = 1000 + index
      write(label, checkpoint)
    }
    timings.push(performance.now() - started)
  }
  return Math.min(...timings)
}

const naiveMs = measure('bench:naive', naiveWrite)
const cachedMs = measure('bench:cached', writeLessonCheckpoint)
const restored = readLessonCheckpoint('bench:cached', ids)
if (!restored || restored.answer !== checkpoint.answer || restored.elapsedMs !== checkpoint.elapsedMs) {
  throw new Error('Cached serialization did not restore the final keystroke exactly')
}
const bytes = localStorage.getItem('bench:cached').length

console.log(JSON.stringify({
  targets: ids.length,
  creditedResults: results.length,
  iterations,
  bytesPerWrite: bytes,
  naiveMs: Number(naiveMs.toFixed(2)),
  cachedMs: Number(cachedMs.toFixed(2)),
  speedup: Number((naiveMs / cachedMs).toFixed(2)),
  exactRestore: true,
}, null, 2))

writeFileSync(join(root, 'measurements/BOT3-SERIALIZATION-BENCHMARK.json'), JSON.stringify({
  targets: ids.length,
  creditedResults: results.length,
  iterations,
  bytesPerWrite: bytes,
  naiveMs: Number(naiveMs.toFixed(2)),
  cachedMs: Number(cachedMs.toFixed(2)),
  speedup: Number((naiveMs / cachedMs).toFixed(2)),
  exactRestore: true,
}, null, 2) + '\n')
