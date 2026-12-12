import { useEffect, useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { AnatomyId } from '../data/anatomy'
import { applyCameraGestureCommand } from './cameraControlAdapter'
import { raycastAnatomyAtViewportPoint } from './structureSelection'
import type { GestureCameraCommand, GestureCameraSnapshot, ViewportPoint } from './types'

type OrbitControlsLike = {
  target: THREE.Vector3
  minDistance: number
  maxDistance: number
  enabled: boolean
  update: () => void
  addEventListener: (event: string, listener: () => void) => void
  removeEventListener: (event: string, listener: () => void) => void
}

export type GestureSceneBridgeHandle = {
  enqueueCommand: (command: GestureCameraCommand, receivedAtMs: number) => void
  clearPending: () => void
  /** Stores the exact camera state an advanced reset gesture must restore. */
  captureHomeSnapshot: () => void
  raycastAtPoint: (point: ViewportPoint) => AnatomyId | null
  isConventionalInputActive: () => boolean
  getCameraSnapshot: () => GestureCameraSnapshot
}

type Props = {
  bridgeRef: MutableRefObject<GestureSceneBridgeHandle | null>
  visibleStructureIds?: ReadonlySet<AnatomyId>
  isolationId?: AnatomyId | null
  reducedMotion?: boolean
  onFrameMetric?: (frameTimeMs: number, inputToMotionLatencyMs: number | null) => void
  onGestureZoomChange?: (zoom: number) => void
}

/**
 * R3F Canvas bridge connecting the gesture controller to OrbitControls, Three.js camera,
 * and scene raycasting without causing React rerenders during continuous manipulation.
 */
export function GestureSceneBridge({
  bridgeRef,
  visibleStructureIds,
  isolationId,
  reducedMotion = false,
  onFrameMetric,
  onGestureZoomChange,
}: Props) {
  const { camera, scene, size, controls, invalidate } = useThree()
  const orbitControls = controls as unknown as OrbitControlsLike | null

  const pendingYawRef = useRef(0)
  const pendingPitchRef = useRef(0)
  const pendingPanXRef = useRef(0)
  const pendingPanYRef = useRef(0)
  const pendingZoomLogRef = useRef(0)
  const lastCommandReceivedAtRef = useRef<number | null>(null)
  const conventionalDragActiveRef = useRef(false)
  const lastWheelAtRef = useRef(0)
  const fallbackTargetRef = useRef(new THREE.Vector3(0, 0, 0))
  const homeSnapshotRef = useRef<GestureCameraSnapshot | null>(null)
  const lastResetTokenRef = useRef<number | null>(null)
  const pendingResetRef = useRef<number | null>(null)
  const resetStartRef = useRef<GestureCameraSnapshot | null>(null)
  const homePositionRef = useRef(new THREE.Vector3())
  const homeTargetRef = useRef(new THREE.Vector3())

  const visibleIdsRef = useRef(visibleStructureIds)
  visibleIdsRef.current = visibleStructureIds
  const isolationIdRef = useRef(isolationId)
  isolationIdRef.current = isolationId
  const onFrameMetricRef = useRef(onFrameMetric)
  onFrameMetricRef.current = onFrameMetric
  const onGestureZoomChangeRef = useRef(onGestureZoomChange)
  onGestureZoomChangeRef.current = onGestureZoomChange

  useEffect(() => {
    if (!orbitControls || typeof orbitControls.addEventListener !== 'function') return
    const onStart = () => {
      conventionalDragActiveRef.current = true
      pendingYawRef.current = 0
      pendingPitchRef.current = 0
      pendingPanXRef.current = 0
      pendingPanYRef.current = 0
      pendingZoomLogRef.current = 0
      pendingResetRef.current = null
      resetStartRef.current = null
    }
    const onEnd = () => {
      conventionalDragActiveRef.current = false
    }
    orbitControls.addEventListener('start', onStart)
    orbitControls.addEventListener('end', onEnd)
    return () => {
      orbitControls.removeEventListener('start', onStart)
      orbitControls.removeEventListener('end', onEnd)
    }
  }, [orbitControls])

  useEffect(() => {
    const dom = (orbitControls as unknown as { domElement?: HTMLElement } | null)?.domElement
    if (!dom) return
    const onWheel = () => {
      lastWheelAtRef.current = performance.now()
    }
    dom.addEventListener('wheel', onWheel, { passive: true })
    return () => dom.removeEventListener('wheel', onWheel)
  }, [orbitControls])

  useEffect(() => {
    const readSnapshot = (): GestureCameraSnapshot => {
      const focus = orbitControls?.target ?? fallbackTargetRef.current
      camera.updateMatrixWorld()
      return {
        position: [camera.position.x, camera.position.y, camera.position.z],
        target: [focus.x, focus.y, focus.z],
        distance: camera.position.distanceTo(focus),
        quaternion: [camera.quaternion.x, camera.quaternion.y, camera.quaternion.z, camera.quaternion.w],
        zoom: camera instanceof THREE.PerspectiveCamera ? camera.zoom : 1,
      }
    }

    if (!homeSnapshotRef.current) homeSnapshotRef.current = readSnapshot()

    bridgeRef.current = {
      enqueueCommand(command, receivedAtMs) {
        if (conventionalDragActiveRef.current) return
        if (command.kind === 'none') {
          pendingYawRef.current = 0
          pendingPitchRef.current = 0
          pendingPanXRef.current = 0
          pendingPanYRef.current = 0
          pendingZoomLogRef.current = 0
          lastCommandReceivedAtRef.current = null
          return
        }

        if (command.kind === 'reset') {
          // One command token = one restoration. The home snapshot is captured by the
          // adapter when gestures are enabled, so the reset always returns to a known view.
          if (lastResetTokenRef.current === command.token) return
          lastResetTokenRef.current = command.token
          resetStartRef.current = readSnapshot()
          pendingResetRef.current = command.token
          pendingYawRef.current = 0
          pendingPitchRef.current = 0
          pendingPanXRef.current = 0
          pendingPanYRef.current = 0
          pendingZoomLogRef.current = 0
          lastCommandReceivedAtRef.current = receivedAtMs
          invalidate()
          return
        }

        if (pendingResetRef.current !== null) {
          pendingResetRef.current = null
          resetStartRef.current = null
        }
        lastCommandReceivedAtRef.current = receivedAtMs
        if (command.kind === 'rotate') {
          pendingYawRef.current += command.deltaYaw
          pendingPitchRef.current += command.deltaPitch
        } else if (command.kind === 'pan') {
          pendingPanXRef.current += command.deltaX
          pendingPanYRef.current += command.deltaY
        } else if (command.kind === 'zoom') {
          pendingZoomLogRef.current += Math.log(Math.max(0.2, command.zoomScale))
        } else if (command.kind === 'two-hand') {
          pendingPanXRef.current += command.panDeltaX
          pendingPanYRef.current += command.panDeltaY
          pendingZoomLogRef.current += Math.log(Math.max(0.2, command.zoomScale))
        }
        invalidate()
      },
      clearPending() {
        pendingYawRef.current = 0
        pendingPitchRef.current = 0
        pendingPanXRef.current = 0
        pendingPanYRef.current = 0
        pendingZoomLogRef.current = 0
        lastCommandReceivedAtRef.current = null
      },
      captureHomeSnapshot() {
        homeSnapshotRef.current = readSnapshot()
      },
      raycastAtPoint(point) {
        return raycastAnatomyAtViewportPoint(point, camera, scene, {
          visibleStructureIds: visibleIdsRef.current,
          isolationId: isolationIdRef.current,
        })
      },
      isConventionalInputActive() {
        return conventionalDragActiveRef.current || performance.now() - lastWheelAtRef.current < 180
      },
      getCameraSnapshot() {
        return readSnapshot()
      },
    }

    return () => {
      bridgeRef.current = null
    }
  }, [bridgeRef, camera, invalidate, orbitControls, scene])

  useFrame((_, delta) => {
    const dt = Math.min(0.1, Math.max(1 / 240, delta))

    if (pendingResetRef.current !== null && resetStartRef.current && homeSnapshotRef.current) {
      if (conventionalDragActiveRef.current) {
        pendingResetRef.current = null
        resetStartRef.current = null
        onFrameMetricRef.current?.(dt * 1000, null)
        return
      }

      const home = homeSnapshotRef.current
      homePositionRef.current.set(home.position[0], home.position[1], home.position[2])
      homeTargetRef.current.set(home.target[0], home.target[1], home.target[2])

      const resetAlpha = reducedMotion ? 1 : 1 - Math.exp(-13 * dt)
      // Interpolate from the live camera state, not the original snapshot: using the fixed
      // start every frame would settle at one smoothing step away from home and stall.
      camera.position.lerp(homePositionRef.current, resetAlpha)
      const focus = orbitControls?.target ?? fallbackTargetRef.current
      focus.lerp(homeTargetRef.current, resetAlpha)
      camera.lookAt(focus)
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.zoom += (home.zoom - camera.zoom) * resetAlpha
        camera.updateProjectionMatrix()
      }
      camera.updateMatrixWorld()
      orbitControls?.update()
      invalidate()

      const exact =
        camera.position.distanceTo(homePositionRef.current) < 1e-4 &&
        focus.distanceTo(homeTargetRef.current) < 1e-4 &&
        Math.abs((camera instanceof THREE.PerspectiveCamera ? camera.zoom : 1) - home.zoom) < 1e-4
      if (exact) {
        camera.position.copy(homePositionRef.current)
        focus.copy(homeTargetRef.current)
        camera.lookAt(focus)
        if (camera instanceof THREE.PerspectiveCamera) {
          camera.zoom = home.zoom
          camera.updateProjectionMatrix()
        }
        camera.updateMatrixWorld()
        orbitControls?.update()
        pendingResetRef.current = null
        resetStartRef.current = null
        // The viewer's zoom control is the inverse of Three.js camera.zoom.
        const viewerZoom = Number.isFinite(home.zoom) && Math.abs(home.zoom) > 1e-6 ? 1 / home.zoom : 1
        onGestureZoomChangeRef.current?.(viewerZoom)
      }

      const latency =
        lastCommandReceivedAtRef.current !== null
          ? Math.max(0, performance.now() - lastCommandReceivedAtRef.current)
          : null
      lastCommandReceivedAtRef.current = null
      onFrameMetricRef.current?.(dt * 1000, latency)
      return
    }

    const hasPending =
      Math.abs(pendingYawRef.current) > 1e-5 ||
      Math.abs(pendingPitchRef.current) > 1e-5 ||
      Math.abs(pendingPanXRef.current) > 1e-5 ||
      Math.abs(pendingPanYRef.current) > 1e-5 ||
      Math.abs(pendingZoomLogRef.current) > 1e-5

    if (!hasPending || conventionalDragActiveRef.current) {
      onFrameMetricRef.current?.(dt * 1000, null)
      return
    }

    // Fast frame-rate-independent interpolation between 20-30Hz inference updates (no heavy lag, no post-release momentum)
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-26 * dt)
    const stepYaw = Math.abs(pendingYawRef.current) < 1e-4 ? pendingYawRef.current : pendingYawRef.current * alpha
    const stepPitch = Math.abs(pendingPitchRef.current) < 1e-4 ? pendingPitchRef.current : pendingPitchRef.current * alpha
    const stepPanX = Math.abs(pendingPanXRef.current) < 1e-4 ? pendingPanXRef.current : pendingPanXRef.current * alpha
    const stepPanY = Math.abs(pendingPanYRef.current) < 1e-4 ? pendingPanYRef.current : pendingPanYRef.current * alpha
    const stepZoomLog =
      Math.abs(pendingZoomLogRef.current) < 1e-4 ? pendingZoomLogRef.current : pendingZoomLogRef.current * alpha

    pendingYawRef.current -= stepYaw
    pendingPitchRef.current -= stepPitch
    pendingPanXRef.current -= stepPanX
    pendingPanYRef.current -= stepPanY
    pendingZoomLogRef.current -= stepZoomLog

    const target = orbitControls?.target ?? fallbackTargetRef.current
    const minDistance = orbitControls?.minDistance ?? 0.6
    const maxDistance = orbitControls?.maxDistance ?? 40

    let applied = false
    if (stepYaw !== 0 || stepPitch !== 0) {
      applied =
        applyCameraGestureCommand(
          {
            camera,
            target,
            minDistance,
            maxDistance,
            viewportWidth: size.width,
            viewportHeight: size.height,
          },
          { kind: 'rotate', deltaYaw: stepYaw, deltaPitch: stepPitch },
        ) || applied
    }
    if (stepPanX !== 0 || stepPanY !== 0 || stepZoomLog !== 0) {
      applied =
        applyCameraGestureCommand(
          {
            camera,
            target,
            minDistance,
            maxDistance,
            viewportWidth: size.width,
            viewportHeight: size.height,
          },
          {
            kind: 'two-hand',
            panDeltaX: stepPanX,
            panDeltaY: stepPanY,
            zoomScale: Math.exp(stepZoomLog),
          },
        ) || applied
    }

    if (applied) {
      orbitControls?.update()
      invalidate()
      const latency =
        lastCommandReceivedAtRef.current !== null
          ? Math.max(0, performance.now() - lastCommandReceivedAtRef.current)
          : null
      lastCommandReceivedAtRef.current = null
      onFrameMetricRef.current?.(dt * 1000, latency)
    } else {
      onFrameMetricRef.current?.(dt * 1000, null)
    }
  })

  return null
}
