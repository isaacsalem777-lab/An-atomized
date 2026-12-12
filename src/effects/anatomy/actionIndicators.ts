import * as THREE from 'three'
import { resolveEffectQuality, type EffectQuality } from '../EffectQuality'
import { EffectResourceTracker, attachEffectResources, type EffectObject } from '../EffectResourceTracker'
import { isRenderableAction, validateActionIndicators, type ActionIndicatorRecord } from '../anatomyData'
import type { StructureMeshes } from './attachmentMarkers'

export type ActionIndicatorOptions = {
  quality?: EffectQuality
  meshesByStructureId?: StructureMeshes
  structureId?: string | null
  /** Visual arrow length only; never an anatomical distance claim. */
  length?: number
  color?: THREE.ColorRepresentation
}

export type ActionIndicators = EffectObject<THREE.Group> & {
  readonly verifiedCount: number
  readonly rejectedCount: number
  readonly renderableCount: number
  readonly activeStructureId: string | null
  setStructureId(structureId: string | null): void
  refresh(): void
}

type ArrowBinding = {
  source: THREE.Mesh
  start: THREE.Vector3
  direction: THREE.Vector3
  space: 'local' | 'world'
  end: THREE.Vector3
  tip: THREE.Mesh | null
}

const meshFor = (meshes: StructureMeshes | undefined, id: string): THREE.Mesh | undefined => {
  if (!meshes) return undefined
  return meshes instanceof Map
    ? meshes.get(id)
    : (meshes as Readonly<Record<string, THREE.Mesh>>)[id]
}

function toRootLocal(mesh: THREE.Mesh, local: THREE.Vector3, root: THREE.Object3D): THREE.Vector3 {
  mesh.updateWorldMatrix(true, false)
  root.updateWorldMatrix(true, false)
  return root.worldToLocal(mesh.localToWorld(local.clone()))
}

function directionToRoot(
  mesh: THREE.Mesh,
  direction: THREE.Vector3,
  space: 'local' | 'world',
  root: THREE.Object3D,
): THREE.Vector3 {
  mesh.updateWorldMatrix(true, false)
  root.updateWorldMatrix(true, false)
  const rootInverse = new THREE.Matrix4().copy(root.matrixWorld).invert()
  const vector = space === 'local'
    ? direction.clone().transformDirection(mesh.matrixWorld)
    : direction.clone()
  return vector.transformDirection(rootInverse).normalize()
}

/**
 * Reviewed action-direction arrows. The direction, label and joint text must
 * come from Bot1/Bot2; the arrow length is a display scale, not an anatomical
 * measurement. Unreviewed or unanchored records produce no geometry.
 */
export function createActionIndicators(
  records: readonly ActionIndicatorRecord[],
  options: ActionIndicatorOptions = {},
): ActionIndicators {
  const quality = options.quality ?? resolveEffectQuality()
  const validation = validateActionIndicators(records)
  const tracker = new EffectResourceTracker()
  const group = new THREE.Group()
  group.name = 'bot8-action-indicators'
  let activeStructureId: string | null = null
  let disposed = false

  const byStructure = new Map<string, ActionIndicatorRecord[]>()
  for (const record of validation.verified) {
    if (!isRenderableAction(record)) continue
    if (!meshFor(options.meshesByStructureId, record.structureId)) continue
    const bucket = byStructure.get(record.structureId)
    if (bucket) bucket.push(record)
    else byStructure.set(record.structureId, [record])
  }

  if (byStructure.size === 0) {
    const empty = attachEffectResources(group, tracker) as ActionIndicators
    Object.assign(empty, {
      verifiedCount: validation.verified.length,
      rejectedCount: validation.rejected.length,
      renderableCount: 0,
      setStructureId(next: string | null) { activeStructureId = next },
      refresh() { /* no owned geometry to refresh */ },
    })
    Object.defineProperty(empty, 'activeStructureId', { get: () => activeStructureId, enumerable: true })
    empty.setStructureId(options.structureId ?? null)
    return empty
  }

  const length = options.length ?? 0.44
  const color = options.color ?? '#d7e3ea'

  const lineMaterial = tracker.track(new THREE.LineBasicMaterial({
    name: 'BOT8 Action Direction',
    color,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  }))
  const tipMaterial = quality.markerDetail === 'full'
    ? tracker.track(new THREE.MeshBasicMaterial({
        name: 'BOT8 Action Tip',
        color,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      }))
    : null
  const tipGeometry = tipMaterial
    ? tracker.track(new THREE.ConeGeometry(length * 0.16, length * 0.34, 7))
    : null

  const structureGroups = new Map<string, THREE.Group>()
  const arrows: ArrowBinding[] = []
  const ranges = new Map<string, { start: number; count: number }>()
  const up = new THREE.Vector3(0, 1, 0)

  for (const [structureId, recordsForStructure] of byStructure) {
    const structureGroup = new THREE.Group()
    structureGroup.name = `bot8-actions-${structureId}`
    structureGroup.visible = false
    structureGroups.set(structureId, structureGroup)
    group.add(structureGroup)
    const startIndex = arrows.length

    for (const record of recordsForStructure) {
      const source = meshFor(options.meshesByStructureId, record.structureId)
      if (!source || !record.anchorLocalPosition) continue
      const start = new THREE.Vector3(...record.anchorLocalPosition)
      const direction = new THREE.Vector3(...record.direction)
      const space = record.space ?? 'local'
      const rootDirection = directionToRoot(source, direction, space, group)
      const anchor = toRootLocal(source, start, group)
      const end = anchor.clone().addScaledVector(rootDirection, length)
      const tip = tipGeometry && tipMaterial
        ? new THREE.Mesh(tipGeometry, tipMaterial)
        : null
      if (tip) {
        tip.name = `bot8-action-tip-${structureId}`
        tip.quaternion.setFromUnitVectors(up, rootDirection)
        tip.raycast = () => undefined
        tip.userData.bot8Anatomy = {
          kind: 'action',
          structureId,
          actionLabel: record.actionLabel,
          jointLabel: record.jointLabel,
          referenceId: record.claim.referenceId,
        }
        structureGroup.add(tip)
      }
      arrows.push({ source, start, direction, space, end, tip })
    }
    ranges.set(structureId, { start: startIndex, count: arrows.length - startIndex })
  }

  const positions = new Float32Array(arrows.length * 6)
  const geometry = tracker.track(new THREE.BufferGeometry())
  const attribute = new THREE.BufferAttribute(positions, 3)
  attribute.setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('position', attribute)
  geometry.setDrawRange(0, 0)
  const lines = new THREE.LineSegments(geometry, lineMaterial)
  lines.name = 'bot8-action-directions'
  lines.frustumCulled = false
  lines.raycast = () => undefined
  group.add(lines)

  const refresh = () => {
    if (disposed) return
    group.updateWorldMatrix(true, true)
    for (let index = 0; index < arrows.length; index += 1) {
      const arrow = arrows[index]
      const anchor = toRootLocal(arrow.source, arrow.start, group)
      const direction = directionToRoot(arrow.source, arrow.direction, arrow.space, group)
      const end = anchor.clone().addScaledVector(direction, length)
      const offset = index * 6
      positions[offset] = anchor.x
      positions[offset + 1] = anchor.y
      positions[offset + 2] = anchor.z
      positions[offset + 3] = end.x
      positions[offset + 4] = end.y
      positions[offset + 5] = end.z
      arrow.end.copy(end)
      if (arrow.tip) {
        arrow.tip.position.copy(end).addScaledVector(direction, -length * 0.17)
        arrow.tip.quaternion.setFromUnitVectors(up, direction)
      }
    }
    attribute.needsUpdate = true
  }

  const indicators = Object.assign(attachEffectResources(group, tracker), {
    verifiedCount: validation.verified.length,
    rejectedCount: validation.rejected.length,
    renderableCount: arrows.length,
    setStructureId(next: string | null) {
      if (disposed) return
      activeStructureId = next
      for (const [structureId, structureGroup] of structureGroups) {
        structureGroup.visible = structureId === next
      }
      const range = next ? ranges.get(next) : undefined
      const visible = Boolean(range && range.count > 0)
      lines.visible = visible
      geometry.setDrawRange(visible && range ? range.start * 2 : 0, visible && range ? range.count * 2 : 0)
    },
    refresh,
  }) as ActionIndicators
  Object.defineProperty(indicators, 'activeStructureId', { get: () => activeStructureId, enumerable: true })

  indicators.disposeEffect = () => {
    if (disposed) return
    disposed = true
    tracker.disposeAll()
    group.clear()
  }

  refresh()
  indicators.setStructureId(options.structureId ?? null)
  return indicators
}
