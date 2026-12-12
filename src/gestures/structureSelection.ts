import * as THREE from 'three'
import { anatomyCatalog, type AnatomyId } from '../data/anatomy'
import type { ViewportPoint } from './types'

export type StructureRaycastOptions = {
  readonly visibleStructureIds?: ReadonlySet<AnatomyId>
  readonly isolationId?: AnatomyId | null
  readonly allowHiddenSelection?: boolean
}

const sharedRaycaster = new THREE.Raycaster()
const sharedNdc = new THREE.Vector2()

/**
 * Resolves a canonical AnatomyId from an intersected Three.js Object3D hierarchy
 * strictly through `userData.anatomyId` and `anatomyCatalog.structuresById`.
 * Never infers anatomical identities from incidental mesh names alone.
 */
export function resolveCanonicalAnatomyId(
  object: THREE.Object3D | null | undefined,
  options: StructureRaycastOptions = {},
): AnatomyId | null {
  let cursor: THREE.Object3D | null | undefined = object
  while (cursor) {
    const candidate = cursor.userData?.anatomyId
    if (typeof candidate === 'string') {
      const structure = anatomyCatalog.structuresById.get(candidate as AnatomyId)
      if (!structure) return null
      if ((structure as { selectable?: boolean }).selectable === false) return null
      if (options.isolationId && structure.id !== options.isolationId) return null
      if (
        !options.allowHiddenSelection &&
        options.visibleStructureIds &&
        !options.visibleStructureIds.has(structure.id)
      ) {
        return null
      }
      return structure.id
    }
    cursor = cursor.parent
  }
  return null
}

/**
 * Raycasts through the exact transformed viewport NDC coordinates used by the visual cursor.
 */
export function raycastAnatomyAtViewportPoint(
  point: ViewportPoint,
  camera: THREE.Camera,
  scene: THREE.Object3D,
  options: StructureRaycastOptions = {},
): AnatomyId | null {
  if (!point.inBounds || !point.selectable) return null
  sharedNdc.set(point.ndcX, point.ndcY)
  sharedRaycaster.setFromCamera(sharedNdc, camera)
  const hits = sharedRaycaster.intersectObjects(scene.children, true)
  for (const hit of hits) {
    if (!hit.object.visible) continue
    const id = resolveCanonicalAnatomyId(hit.object, options)
    if (id) return id
  }
  return null
}
