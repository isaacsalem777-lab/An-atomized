import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ref = process.env.BOT8_GESTURE_REF

function sourceAt(path) {
  if (!ref) return readFileSync(resolve(root, path), 'utf8')
  return execFileSync('git', ['show', `${ref}:${path}`], { cwd: root, encoding: 'utf8' })
}

const viewport = sourceAt('src/components/Viewport.tsx')
const challenge = sourceAt('src/components/SkullChallenge.tsx')

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker)
  if (start < 0) return ''
  const end = endMarker ? source.indexOf(endMarker, start) : -1
  return source.slice(start, end < 0 ? source.length : end)
}

const boneProps = section(viewport, 'type BoneProps =', '\n}\n')
const muscleProps = section(viewport, 'type MuscleProps =', '\n}\n')
const bone = section(viewport, 'function Bone(', 'function Muscle(')
const muscle = section(viewport, 'function Muscle(', 'function SceneModel(')
const sceneModel = section(viewport, 'function SceneModel(', 'function isFailure(')
const viewportRoot = section(viewport, 'export default function Viewport(')
const challengeRoot = section(challenge, 'function ChallengeSession(')

const checks = [
  ['gesture hover identity is declared on Bone', /\bgestureHoveredId\?: AnatomyId \| null\b/.test(boneProps)],
  ['gesture hover identity is declared on Muscle', /\bgestureHoveredId\?: AnatomyId \| null\b/.test(muscleProps)],
  [
    'gesture hover augments rather than replaces pointer hover',
    /const isHovered = hovered \|\| gestureHoveredId === structure\.id/.test(bone)
      && /const isHovered = hovered \|\| gestureHoveredId === structure\.id/.test(muscle),
  ],
  [
    'bone wireframe contract survives gesture reconciliation',
    /\bwire: boolean\b/.test(boneProps)
      && /material\.wireframe = wire/.test(bone)
      && /<Bone\b[\s\S]*?\bwire=\{wire\}/.test(sceneModel),
  ],
  [
    'muscle wireframe contract survives gesture reconciliation',
    /\bwire: boolean\b/.test(muscleProps)
      && /material\.wireframe = wire/.test(muscle)
      && /<Muscle\b[\s\S]*?\bwire=\{wire\}/.test(sceneModel),
  ],
  [
    'assessment gesture selection stays disabled in the viewer',
    /<GestureViewportAdapter\b[\s\S]*?allowSelection=\{!assessmentIds\}/.test(viewportRoot),
  ],
  [
    'assessment gesture selection stays disabled in the challenge',
    /<GestureViewportAdapter\b[\s\S]*?allowSelection=\{false\}/.test(challengeRoot),
  ],
  [
    'assessment isolation is not bypassed by gesture projection',
    /isolationId=\{assessmentIds \? undefined : isolationId\}/.test(viewportRoot),
  ],
  [
    'X-ray overlay remains solid under gesture integration',
    /useOccludedHighlight\(source, Boolean\(xrayHighlight && highlighted\), highlightColor\)/.test(muscle),
  ],
]

const failures = checks.filter(([, passed]) => !passed).map(([name]) => name)
for (const [name, passed] of checks) {
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}`)
}
if (failures.length > 0) {
  console.error(`\nGesture render compatibility failed (${failures.length}/${checks.length}) at ${ref}: ${failures.join('; ')}`)
  process.exit(1)
}
console.log(`\nGesture render compatibility verified at ${ref ?? 'the current source'}: ${checks.length}/${checks.length} checks passed.`)
