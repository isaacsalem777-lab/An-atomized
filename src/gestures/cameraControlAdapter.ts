import * as THREE from 'three'
import type { GestureCameraCommand } from './types'

export type CameraAdapterTarget = {
  readonly camera: THREE.Camera
  readonly target: THREE.Vector3
  readonly minDistance: number
  readonly maxDistance: number
  readonly viewportWidth: number
  readonly viewportHeight: number
}

const MIN_POLAR_ANGLE = 0.08
const MAX_POLAR_ANGLE = Math.PI - 0.08
const tmpOffset = new THREE.Vector3()
const tmpSpherical = new THREE.Spherical()
const tmpRight = new THREE.Vector3()
const tmpUp = new THREE.Vector3()
const tmpPan = new THREE.Vector3()

function computeVisibleWorldSpan(
  camera: THREE.Camera,
  distance: number,
  viewportWidth: number,
  viewportHeight: number,
): { width: number; height: number } {
  const aspect = viewportWidth / Math.max(1, viewportHeight)
  if (camera instanceof THREE.PerspectiveCamera) {
    const zoom = Math.max(0.1, camera.zoom || 1)
    const vHeight = (2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))) / zoom
    return { width: vHeight * aspect, height: vHeight }
  }
  if (camera instanceof THREE.OrthographicCamera) {
    const zoom = Math.max(0.1, camera.zoom || 1)
    return {
      width: (camera.right - camera.left) / zoom,
      height: (camera.top - camera.bottom) / zoom,
    }
  }
  return { width: distance * aspect, height: distance }
}

/**
 * Applies a single gesture camera command to a Three.js camera + OrbitControls focus target.
 * - Rotation orbits around the existing focus target while preserving distance and polar bounds.
 * - Pan translates camera and target coherently along the camera's screen-relative right/up axes.
 * - Zoom scales camera distance within existing min/max limits without altering target or orientation.
 * - Two-hand combines screen-relative pan and distance zoom simultaneously without camera roll.
 */
export function applyCameraGestureCommand(
  ctx: CameraAdapterTarget,
  command: GestureCameraCommand,
): boolean {
  // Reset is handled by the scene bridge so it can restore the saved projection zoom too.
  if (command.kind === 'none' || command.kind === 'reset') return false

  const { camera, target, minDistance, maxDistance, viewportWidth, viewportHeight } = ctx
  tmpOffset.copy(camera.position).sub(target)
  const currentDistance = Math.max(0.05, tmpOffset.length())

  if (command.kind === 'rotate') {
    if (command.deltaYaw === 0 && command.deltaPitch === 0) return false
    tmpSpherical.setFromVector3(tmpOffset)
    tmpSpherical.theta += command.deltaYaw
    tmpSpherical.phi = THREE.MathUtils.clamp(
      tmpSpherical.phi + command.deltaPitch,
      MIN_POLAR_ANGLE,
      MAX_POLAR_ANGLE,
    )
    tmpOffset.setFromSpherical(tmpSpherical)
    camera.position.copy(target).add(tmpOffset)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    return true
  }

  if (command.kind === 'pan') {
    if (command.deltaX === 0 && command.deltaY === 0) return false
    camera.updateMatrixWorld()
    tmpRight.setFromMatrixColumn(camera.matrixWorld, 0).normalize()
    tmpUp.setFromMatrixColumn(camera.matrixWorld, 1).normalize()
    const span = computeVisibleWorldSpan(camera, currentDistance, viewportWidth, viewportHeight)
    tmpPan
      .set(0, 0, 0)
      .addScaledVector(tmpRight, -command.deltaX * span.width)
      .addScaledVector(tmpUp, command.deltaY * span.height)
    camera.position.add(tmpPan)
    target.add(tmpPan)
    camera.updateMatrixWorld()
    return true
  }

  if (command.kind === 'zoom') {
    if (Math.abs(command.zoomScale - 1) < 1e-5) return false
    const nextDistance = THREE.MathUtils.clamp(
      currentDistance * command.zoomScale,
      Math.max(0.05, minDistance),
      Math.max(minDistance + 0.1, maxDistance),
    )
    tmpOffset.normalize().multiplyScalar(nextDistance)
    camera.position.copy(target).add(tmpOffset)
    camera.updateMatrixWorld()
    return true
  }

  // Two-hand simultaneous pan + zoom (never alters orientation / roll)
  let changed = false
  if (command.panDeltaX !== 0 || command.panDeltaY !== 0) {
    camera.updateMatrixWorld()
    tmpRight.setFromMatrixColumn(camera.matrixWorld, 0).normalize()
    tmpUp.setFromMatrixColumn(camera.matrixWorld, 1).normalize()
    const span = computeVisibleWorldSpan(camera, currentDistance, viewportWidth, viewportHeight)
    tmpPan
      .set(0, 0, 0)
      .addScaledVector(tmpRight, -command.panDeltaX * span.width)
      .addScaledVector(tmpUp, command.panDeltaY * span.height)
    camera.position.add(tmpPan)
    target.add(tmpPan)
    changed = true
  }

  if (Math.abs(command.zoomScale - 1) >= 1e-5) {
    tmpOffset.copy(camera.position).sub(target)
    const dist = Math.max(0.05, tmpOffset.length())
    const nextDistance = THREE.MathUtils.clamp(
      dist * command.zoomScale,
      Math.max(0.05, minDistance),
      Math.max(minDistance + 0.1, maxDistance),
    )
    tmpOffset.normalize().multiplyScalar(nextDistance)
    camera.position.copy(target).add(tmpOffset)
    changed = true
  }

  if (changed) {
    camera.updateMatrixWorld()
  }
  return changed
}
