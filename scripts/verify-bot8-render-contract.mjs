import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const viewportPath = resolve(root, 'src/components/Viewport.tsx')
const source = readFileSync(viewportPath, 'utf8')

function section(startMarker, endMarker) {
  const start = source.indexOf(startMarker)
  if (start < 0) return ''
  const end = endMarker ? source.indexOf(endMarker, start) : source.length
  return source.slice(start, end < 0 ? source.length : end)
}

const muscleProps = section('type MuscleProps = {', '\n}\n')
const muscle = section('function Muscle(', 'function SceneModel(')
const sceneModel = section('function SceneModel(', 'function isFailure(')
const viewport = section('export default function Viewport(')
const occludedHighlight = section('function useOccludedHighlight(', 'function Bone(')

const checks = [
  ['MuscleProps declares the wireframe contract', /\bwire: boolean\b/.test(muscleProps)],
  [
    'Muscle materials apply wireframe with a shader refresh',
    /if \(material\.wireframe !== wire\)\s*\{\s*material\.wireframe = wire\s*material\.needsUpdate = true\s*\}/.test(muscle),
  ],
  ['SceneModel forwards wire to Muscle', /<Muscle\b[\s\S]*?\bwire=\{wire\}/.test(sceneModel)],
  ['Viewport forwards wire to SceneModel', /<SceneModel\b[\s\S]*?\bwire=\{wire\}/.test(viewport)],
  [
    'wireframe control exposes pressed state',
    /aria-label="Toggle wireframe"[^>]*aria-pressed=\{wire\}/.test(viewport),
  ],
  [
    'X-ray highlight overlay remains a solid visibility aid',
    /useOccludedHighlight\(source, Boolean\(xrayHighlight && highlighted\), highlightColor\)/.test(muscle)
      && !/wire=\{(?:wire|true|false)\}/.test(occludedHighlight),
  ],
]

const failures = checks.filter(([, passed]) => !passed).map(([name]) => name)
for (const [name, passed] of checks) {
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}`)
}
if (failures.length > 0) {
  console.error(`\nBot8 render contract failed (${failures.length}/${checks.length}): ${failures.join('; ')}`)
  process.exit(1)
}
console.log(`\nBot8 render contract verified: ${checks.length}/${checks.length} checks passed.`)
