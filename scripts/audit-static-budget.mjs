// Bot9 browser-free static budget auditor.
//
// Reads a pinned checkout's built `dist` output and source GLB assets, hashes
// them, counts GLB triangles from the glTF JSON chunk, and evaluates optional
// byte/triangle budgets. It never launches a browser, server or install step.
//
// Usage:
//   node scripts/audit-static-budget.mjs --root <checkout> \
//     --out measurements/static-budget-<sha>.json \
//     --max-entry-js-bytes 400000 --max-glb-triangles 1000000
//
// Environment equivalents: BOT9_AUDIT_ROOT, BOT9_AUDIT_OUTPUT,
// BOT9_MAX_ENTRY_JS_BYTES, BOT9_MAX_DIST_BYTES, BOT9_MAX_GLB_BYTES,
// BOT9_MAX_GLB_TRIANGLES.

import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const TOOL_VERSION = '1.0.0'

const GLB_MAGIC = 0x46546c67
const GLB_VERSION = 2
const GLB_JSON_CHUNK = 0x4e4f534a

export function parseArgs(argv) {
  const args = {}
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]
    if (!token.startsWith('--')) throw new Error(`Unexpected argument: ${token}`)
    const key = token.slice(2)
    const value = argv[index + 1]
    if (value === undefined || value.startsWith('--')) throw new Error(`Missing value for --${key}`)
    args[key] = value
    index += 1
  }
  return args
}

export function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

// Counts triangles declared by a GLB's embedded glTF JSON. Indexed and
// non-indexed TRIANGLES are divided by three; strips and fans use count - 2.
// Other primitive modes contribute zero. No geometry is decompressed or
// synthesized, and meshes are never split or mirrored.
export function countGlbTriangles(buffer) {
  if (buffer.length < 20) throw new Error('GLB is shorter than its header')
  if (buffer.readUInt32LE(0) !== GLB_MAGIC) throw new Error('GLB magic mismatch')
  if (buffer.readUInt32LE(4) !== GLB_VERSION) throw new Error('GLB version is not 2')
  const declaredLength = buffer.readUInt32LE(8)
  if (declaredLength !== buffer.length) throw new Error('GLB declared length differs from file size')
  const chunkLength = buffer.readUInt32LE(12)
  if (buffer.readUInt32LE(16) !== GLB_JSON_CHUNK) throw new Error('First GLB chunk is not JSON')
  const jsonEnd = 20 + chunkLength
  if (jsonEnd > buffer.length) throw new Error('GLB JSON chunk exceeds file size')
  // glTF 2.0 pads the JSON chunk with spaces; tolerate NUL padding too.
  const jsonText = buffer.subarray(20, jsonEnd).toString('utf8').replace(/[\0\s]+$/, '')
  const gltf = JSON.parse(jsonText)
  const accessors = gltf.accessors ?? []
  const meshes = gltf.meshes ?? []
  let primitives = 0
  let triangles = 0
  for (const mesh of meshes) {
    for (const primitive of mesh.primitives ?? []) {
      primitives += 1
      const mode = primitive.mode ?? 4
      const indices = primitive.indices === undefined ? undefined : accessors[primitive.indices]
      const positions = primitive.attributes?.POSITION === undefined
        ? undefined
        : accessors[primitive.attributes.POSITION]
      const count = indices?.count ?? positions?.count ?? 0
      if (mode === 4) triangles += Math.floor(count / 3)
      else if (mode === 5 || mode === 6) triangles += Math.max(0, count - 2)
    }
  }
  return {
    gltfVersion: gltf.asset?.version ?? null,
    generator: gltf.asset?.generator ?? null,
    meshes: meshes.length,
    primitives,
    triangles,
  }
}

export function evaluateBudgets(totals, budgets) {
  return Object.entries(budgets)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, limit]) => {
      if (!Number.isFinite(limit) || limit < 0) throw new Error(`Invalid budget for ${name}: ${limit}`)
      const actual = totals[name]
      return { name, limit, actual, pass: actual !== null && actual <= limit }
    })
}

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await listFiles(path))
    else if (entry.isFile()) files.push(path)
  }
  return files.sort((left, right) => left.localeCompare(right))
}

function gitHead(root) {
  try {
    return {
      sha: execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(),
      branch: execFileSync('git', ['-C', root, 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(),
    }
  } catch {
    return { sha: null, branch: null }
  }
}

export async function audit(root, budgets = {}) {
  const absoluteRoot = resolve(root)
  const warnings = []
  const head = gitHead(absoluteRoot)

  const distFiles = []
  try {
    for (const path of await listFiles(join(absoluteRoot, 'dist'))) {
      const buffer = await readFile(path)
      distFiles.push({
        path: relative(absoluteRoot, path).replace(/\\/g, '/'),
        bytes: buffer.length,
        sha256: sha256(buffer),
      })
    }
  } catch (error) {
    warnings.push(`dist not readable: ${error.message}`)
  }

  let entryJs = null
  try {
    const html = await readFile(join(absoluteRoot, 'dist', 'index.html'), 'utf8')
    const match = html.match(/<script[^>]+src="([^"]+\.js)"/)
    let entryPath = match?.[1]?.replace(/^\//, '')
    if (entryPath && !entryPath.startsWith('dist/')) entryPath = `dist/${entryPath}`
    if (entryPath) {
      entryJs = distFiles.find(file => file.path === entryPath) ?? null
      if (!entryJs) warnings.push(`entry chunk ${entryPath} was not found in dist listing`)
    } else {
      warnings.push('dist/index.html has no script src ending in .js')
    }
  } catch (error) {
    warnings.push(`dist/index.html not readable: ${error.message}`)
  }

  const glbFiles = []
  try {
    for (const path of await listFiles(join(absoluteRoot, 'public', 'assets', 'anatomy', 'muscular'))) {
      if (!path.endsWith('.glb')) continue
      const buffer = await readFile(path)
      glbFiles.push({
        name: relative(join(absoluteRoot, 'public', 'assets', 'anatomy', 'muscular'), path).replace(/\\/g, '/'),
        bytes: buffer.length,
        sha256: sha256(buffer),
        ...countGlbTriangles(buffer),
      })
    }
  } catch (error) {
    warnings.push(`source muscular GLB directory not readable: ${error.message}`)
  }

  const totals = {
    distBytes: distFiles.reduce((sum, file) => sum + file.bytes, 0),
    entryJsBytes: entryJs?.bytes ?? null,
    muscularGlbBytes: glbFiles.reduce((sum, file) => sum + file.bytes, 0),
    muscularGlbTriangles: glbFiles.reduce((sum, file) => sum + file.triangles, 0),
  }
  const budgetsChecked = evaluateBudgets(totals, budgets)
  return {
    tool: 'audit-static-budget',
    toolVersion: TOOL_VERSION,
    target: {
      root: absoluteRoot.replace(/\\/g, '/'),
      headSha: head.sha,
      branch: head.branch,
    },
    totals,
    budgets: budgetsChecked,
    status: budgetsChecked.length ? (budgetsChecked.every(check => check.pass) ? 'pass' : 'fail') : 'unconstrained',
    warnings,
    entryJs,
    distFiles,
    muscularGlbFiles: glbFiles,
  }
}

export async function main() {
  const args = parseArgs(process.argv.slice(2))
  const root = args.root ?? process.env.BOT9_AUDIT_ROOT ?? '.'
  const output = args.out ?? process.env.BOT9_AUDIT_OUTPUT ?? null
  const budgets = {}
  const budgetFlags = [
    ['max-entry-js-bytes', 'entryJsBytes', 'BOT9_MAX_ENTRY_JS_BYTES'],
    ['max-dist-bytes', 'distBytes', 'BOT9_MAX_DIST_BYTES'],
    ['max-glb-bytes', 'muscularGlbBytes', 'BOT9_MAX_GLB_BYTES'],
    ['max-glb-triangles', 'muscularGlbTriangles', 'BOT9_MAX_GLB_TRIANGLES'],
  ]
  for (const [flag, key, env] of budgetFlags) {
    const raw = args[flag] ?? process.env[env]
    if (raw !== undefined) budgets[key] = Number(raw)
  }
  const report = await audit(root, budgets)
  const serialized = `${JSON.stringify(report, null, 2)}\n`
  if (output) {
    const destination = resolve(output)
    await mkdir(dirname(destination), { recursive: true })
    await writeFile(destination, serialized, 'utf8')
    process.stdout.write(`wrote ${destination.replace(/\\/g, '/')}\n`)
  } else {
    process.stdout.write(serialized)
  }
  if (report.status === 'fail') process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    process.stderr.write(`${error.stack ?? error.message}\n`)
    process.exitCode = 1
  })
}
