import * as THREE from 'three'
import { resolveEffectQuality, type EffectQuality } from '../EffectQuality'
import { EffectResourceTracker, attachEffectResources, type EffectObject } from '../EffectResourceTracker'
import {
  hasAttachmentConnector,
  isRenderableAttachment,
  validateAttachmentSites,
  type AttachmentSite,
} from '../anatomyData'

export type StructureMeshes = ReadonlyMap<string, THREE.Mesh> | Readonly<Record<string, THREE.Mesh>>

export type AttachmentMarkerOptions = {
  /** Shared policy from Bot4; controls marker detail on low-power devices. */
  quality?: EffectQuality
  /** Meshes are supplied by the viewer; BOT8 never loads or clones them. */
  meshesByStructureId?: StructureMeshes
  /** Only this structure's marks are visible. Null hides every mark. */
  structureId?: string | null
  markerSize?: number
  colors?: {
    origin?: THREE.ColorRepresentation
    insertion?: THREE.ColorRepresentation
    connector?: THREE.ColorRepresentation
  }
}

export type AttachmentMarkers = EffectObject<THREE.Group> & {
  readonly verifiedCount: number
  readonly rejectedCount: number
  readonly renderableCount: number
  readonly connectorCount: number
  readonly activeStructureId: string | null
  setStructureId(structureId: string | null): void
  /** Recompute mark positions after viewer-owned meshes move. */
  refresh(): void
}

type MarkerBinding = {
  marker: THREE.Mesh
  source: THREE.Mesh
  local: THREE.Vector3
}

type ConnectorBinding = {
  source: THREE.Mesh
  target: THREE.Mesh
  start: THREE.Vector3
  end: THREE.Vector3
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
  const world = mesh.localToWorld(local.clone())
  return root.worldToLocal(world)
}

/**
 * Reviewed origin/insertion marks and attachment connectors.
 *
 * Nothing is drawn from a pending claim, and no position is inferred from
 * geometry: a mark exists only when Bot1/Bot2 supplied a reviewed local point.
 * The viewer owns every anatomy mesh; this effect owns only its markers and
 * connector resources. With no qualifying data it allocates no geometry.
 */
export function createAttachmentMarkers(
  records: readonly AttachmentSite[],
  options: AttachmentMarkerOptions = {},
): AttachmentMarkers {
  const quality = options.quality ?? resolveEffectQuality()
  const validation = validateAttachmentSites(records)
  const tracker = new EffectResourceTracker()
  const group = new THREE.Group()
  group.name = 'bot8-attachment-markers'
  let activeStructureId: string | null = null
  let disposed = false

  const byStructure = new Map<string, AttachmentSite[]>()
  for (const record of validation.verified) {
    if (!isRenderableAttachment(record)) continue
    const source = meshFor(options.meshesByStructureId, record.structureId)
    if (!source) continue
    const bucket = byStructure.get(record.structureId)
    if (bucket) bucket.push(record)
    else byStructure.set(record.structureId, [record])
  }

  // No reviewed, resolvable data means no GPU allocation at all.
  if (byStructure.size === 0) {
    const empty = attachEffectResources(group, tracker) as AttachmentMarkers
    Object.assign(empty, {
      verifiedCount: validation.verified.length,
      rejectedCount: validation.rejected.length,
      renderableCount: 0,
      connectorCount: 0,
      setStructureId(next: string | null) { activeStructureId = next },
      refresh() { /* no owned geometry to refresh */ },
    })
    Object.defineProperty(empty, 'activeStructureId', { get: () => activeStructureId, enumerable: true })
    empty.setStructureId(options.structureId ?? null)
    return empty
  }

  const simple = quality.markerDetail === 'simple'
  const size = options.markerSize ?? 0.075

  const markerGeometry = tracker.track(
    simple
      ? new THREE.OctahedronGeometry(size, 0)
      : new THREE.SphereGeometry(size, 10, 6),
  )
  const roleMaterials = {
    origin: tracker.track(new THREE.MeshBasicMaterial({
      name: 'BOT8 Origin Marker',
      color: options.colors?.origin ?? '#4ED7E5',
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })),
    insertion: tracker.track(new THREE.MeshBasicMaterial({
      name: 'BOT8 Insertion Marker',
      color: options.colors?.insertion ?? '#F2A33C',
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })),
  }

  const structureGroups = new Map<string, THREE.Group>()
  const markerBindings: MarkerBinding[] = []
  const connectorBindings: ConnectorBinding[] = []
  const connectorRanges = new Map<string, { start: number; count: number }>()

  for (const [structureId, sites] of byStructure) {
    const structureGroup = new THREE.Group()
    structureGroup.name = `bot8-attachments-${structureId}`
    structureGroup.visible = false
    structureGroups.set(structureId, structureGroup)
    group.add(structureGroup)

    let connectorCount = 0
    for (const record of sites) {
      const source = meshFor(options.meshesByStructureId, record.structureId)
      if (!source || !record.localPosition) continue
      const local = new THREE.Vector3(...record.localPosition)
      const marker = new THREE.Mesh(markerGeometry, roleMaterials[record.role])
      marker.name = `bot8-${record.role}-${record.structureId}`
      marker.position.copy(toRootLocal(source, local, group))
      marker.raycast = () => undefined
      marker.userData.bot8Anatomy = {
        kind: 'attachment',
        role: record.role,
        structureId: record.structureId,
        targetStructureId: record.targetStructureId,
        siteLabel: record.siteLabel,
        referenceId: record.claim.referenceId,
      }
      structureGroup.add(marker)
      markerBindings.push({ marker, source, local })

      const target = hasAttachmentConnector(record)
        ? meshFor(options.meshesByStructureId, record.targetStructureId)
        : undefined
      if (target && record.targetLocalPosition) {
        connectorBindings.push({
          source,
          target,
          start: local,
          end: new THREE.Vector3(...record.targetLocalPosition),
        })
        connectorCount += 1
      }
    }
    connectorRanges.set(structureId, { start: 0, count: connectorCount })
  }

  // Offsets must follow connector insertion order, not marker order.
  let running = 0
  for (const structureId of byStructure.keys()) {
    const range = connectorRanges.get(structureId)
    if (!range) continue
    range.start = running
    running += range.count
  }

  const connectorPositions = new Float32Array(connectorBindings.length * 6)
  const connectorGeometry = tracker.track(new THREE.BufferGeometry())
  const positionAttribute = new THREE.BufferAttribute(connectorPositions, 3)
  positionAttribute.setUsage(THREE.DynamicDrawUsage)
  connectorGeometry.setAttribute('position', positionAttribute)
  connectorGeometry.setDrawRange(0, 0)
  const connectorMaterial = tracker.track(new THREE.LineBasicMaterial({
    name: 'BOT8 Attachment Connector',
    color: options.colors?.connector ?? '#8393A8',
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  }))
  const connectors = new THREE.LineSegments(connectorGeometry, connectorMaterial)
  connectors.name = 'bot8-attachment-connectors'
  connectors.frustumCulled = false
  connectors.raycast = () => undefined
  group.add(connectors)

  const refresh = () => {
    if (disposed) return
    group.updateWorldMatrix(true, true)
    for (const binding of markerBindings) {
      binding.marker.position.copy(toRootLocal(binding.source, binding.local, group))
    }
    for (let index = 0; index < connectorBindings.length; index += 1) {
      const binding = connectorBindings[index]
      const start = toRootLocal(binding.source, binding.start, group)
      const end = toRootLocal(binding.target, binding.end, group)
      const offset = index * 6
      connectorPositions[offset] = start.x
      connectorPositions[offset + 1] = start.y
      connectorPositions[offset + 2] = start.z
      connectorPositions[offset + 3] = end.x
      connectorPositions[offset + 4] = end.y
      connectorPositions[offset + 5] = end.z
    }
    positionAttribute.needsUpdate = true
  }

  const markers = Object.assign(attachEffectResources(group, tracker), {
    verifiedCount: validation.verified.length,
    rejectedCount: validation.rejected.length,
    renderableCount: markerBindings.length,
    connectorCount: connectorBindings.length,
    setStructureId(next: string | null) {
      if (disposed) return
      activeStructureId = next
      for (const [structureId, structureGroup] of structureGroups) {
        structureGroup.visible = structureId === next
      }
      const range = next ? connectorRanges.get(next) : undefined
      const hasConnectors = Boolean(range && range.count > 0)
      connectors.visible = hasConnectors
      connectorGeometry.setDrawRange(
        hasConnectors && range ? range.start * 2 : 0,
        hasConnectors && range ? range.count * 2 : 0,
      )
    },
    refresh,
  }) as AttachmentMarkers
  Object.defineProperty(markers, 'activeStructureId', { get: () => activeStructureId, enumerable: true })

  markers.disposeEffect = () => {
    if (disposed) return
    disposed = true
    tracker.disposeAll()
    group.clear()
  }

  refresh()
  markers.setStructureId(options.structureId ?? null)
  return markers
}
