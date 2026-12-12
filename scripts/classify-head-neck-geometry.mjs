// Classify incomplete Head & Neck inventory targets against the pinned Z-Anatomy FBX node inventory.
// Emits a machine-readable geometry-availability artifact for Bot2 (extraction) and Bot10 (integration).
// No geometry is fabricated: a target is "extractable" only when a real source node is present.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const inventoryPath = path.join(repoRoot, 'scripts', 'zanatomy-fbx-inventory.json')
const coveragePath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-coverage.json')
const outPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-geometry-availability.json')

const inventory = JSON.parse(readFileSync(inventoryPath, 'utf8'))
const coverage = JSON.parse(readFileSync(coveragePath, 'utf8'))

const STOP = new Set(['muscle', 'muscles', 'head', 'part', 'of', 'the', 'a', 'and', 'left', 'right', 'l', 'r', 'g'])
// Light, defensible orthographic synonyms present in the Z-Anatomy FBX naming.
const SYNONYMS = { anterius: 'anterior', postorius: 'posterior', medius: 'medial', lateralis: 'lateral', longus: 'long', brevis: 'short' }

function tokens(name) {
  const raw = name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean)
  return raw.filter((t) => !STOP.has(t)).map((t) => SYNONYMS[t] ?? t)
}

// Side from baked world-space X translation (left = +, right = -), robust to naming suffixes.
function sideOf(node) {
  const tx = Array.isArray(node.matrixWorld) ? node.matrixWorld[12] : 0
  if (tx > 0.5) return 'left'
  if (tx < -0.5) return 'right'
  return 'unpaired'
}

const nodes = inventory.nodes.map((n) => ({ name: n.name, path: n.nodePath, type: n.type, triangles: n.triangles ?? 0, side: sideOf(n), tok: tokens(n.name) }))
const incomplete = coverage.entries.filter((e) => e.status === 'incomplete')

const results = []
for (const target of incomplete) {
  const tt = tokens(target.name)
  const sideOk = (n) => n.side === 'unpaired' || n.side === target.laterality
  let candidates = []
  if (tt.length > 0) {
    candidates = nodes
      .filter((n) => sideOk(n) && tt.every((t) => n.tok.includes(t)))
      .map((n) => ({ node: n.name, side: n.side, path: n.path, triangles: n.triangles, extra: n.tok.filter((t) => !tt.includes(t)).length }))
      .sort((a, b) => a.extra - b.extra || b.triangles - a.triangles)
  }
  const bestExtra = candidates.length ? candidates[0].extra : Infinity
  const best = candidates.filter((c) => c.extra === bestExtra).slice(0, 6)
  results.push({
    id: target.id,
    name: target.name,
    laterality: target.laterality,
    designation: target.designation,
    classification: best.length ? (bestExtra === 0 ? 'extractable-exact' : 'extractable-candidate') : 'absent',
    candidates: best,
  })
}

const summary = {
  generatedFrom: 'zanatomy-fbx-inventory.json (686 nodes) + head-neck-coverage.json',
  sourceDataset: inventory.source ?? 'Z-Anatomy MuscularSystem100 (PC-Version)',
  license: 'CC-BY-SA-4.0',
  totalIncomplete: results.length,
  exact: results.filter((r) => r.classification === 'extractable-exact').length,
  candidate: results.filter((r) => r.classification === 'extractable-candidate').length,
  absent: results.filter((r) => r.classification === 'absent').length,
}

writeFileSync(outPath, JSON.stringify({ summary, targets: results }, null, 2))
console.log(JSON.stringify(summary, null, 2))
console.log(`Wrote ${outPath}`)