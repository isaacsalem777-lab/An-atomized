import type { ViewportPoint } from './types'

export type CoordinateMapperConfig = {
  readonly videoWidth: number
  readonly videoHeight: number
  readonly viewportWidth: number
  readonly viewportHeight: number
  readonly mirrored: boolean
  readonly interactionMargin: number
}

export const DEFAULT_COORDINATE_CONFIG: CoordinateMapperConfig = {
  videoWidth: 640,
  videoHeight: 480,
  viewportWidth: 800,
  viewportHeight: 600,
  mirrored: true,
  interactionMargin: 0.08,
}

/**
 * Single authoritative transform from normalized MediaPipe camera coordinates [0..1]
 * into viewport normalized [0..1], CSS pixels, and Three.js NDC [-1..1].
 * Both the visual fingertip cursor and the 3D selection raycaster consume this exact output.
 */
export function mapNormalizedToViewport(
  rawX: number,
  rawY: number,
  config: CoordinateMapperConfig,
): ViewportPoint {
  const mirroredX = config.mirrored ? 1 - rawX : rawX
  const videoAspect = config.videoWidth / Math.max(1, config.videoHeight)
  const viewportAspect = config.viewportWidth / Math.max(1, config.viewportHeight)

  // Isotropic center crop compensation, bounded so narrow mobile viewports remain controllable.
  let scaleX = 1
  let scaleY = 1
  if (videoAspect > viewportAspect) {
    scaleX = Math.min(1.5, videoAspect / Math.max(0.35, viewportAspect))
  } else if (viewportAspect > videoAspect) {
    scaleY = Math.min(1.5, viewportAspect / Math.max(0.35, videoAspect))
  }

  // Comfortable interaction margin so viewport corners are reachable inside the webcam frame.
  const margin = Math.min(0.22, Math.max(0, config.interactionMargin))
  const span = Math.max(0.2, 1 - 2 * margin)

  const adjustedX = 0.5 + ((mirroredX - 0.5) * scaleX) / span
  const adjustedY = 0.5 + ((rawY - 0.5) * scaleY) / span

  const finite = Number.isFinite(adjustedX) && Number.isFinite(adjustedY)
  const inBounds =
    finite && adjustedX >= -0.04 && adjustedX <= 1.04 && adjustedY >= -0.04 && adjustedY <= 1.04
  // Selection must never be inferred from a clamped near-edge coordinate.
  const selectable = finite && adjustedX >= 0 && adjustedX <= 1 && adjustedY >= 0 && adjustedY <= 1

  const normX = Math.min(1, Math.max(0, Number.isFinite(adjustedX) ? adjustedX : 0.5))
  const normY = Math.min(1, Math.max(0, Number.isFinite(adjustedY) ? adjustedY : 0.5))

  return {
    normX,
    normY,
    cssX: normX * Math.max(1, config.viewportWidth),
    cssY: normY * Math.max(1, config.viewportHeight),
    ndcX: normX * 2 - 1,
    ndcY: -(normY * 2 - 1),
    inBounds,
    selectable,
  }
}

export function midpointViewport(a: ViewportPoint, b: ViewportPoint, config: CoordinateMapperConfig): ViewportPoint {
  const normX = (a.normX + b.normX) * 0.5
  const normY = (a.normY + b.normY) * 0.5
  return {
    normX,
    normY,
    cssX: normX * Math.max(1, config.viewportWidth),
    cssY: normY * Math.max(1, config.viewportHeight),
    ndcX: normX * 2 - 1,
    ndcY: -(normY * 2 - 1),
    inBounds: a.inBounds && b.inBounds,
    selectable: a.selectable && b.selectable,
  }
}
