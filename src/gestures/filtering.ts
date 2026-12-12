import type { LandmarkPoint } from './types'

export type OneEuroConfig = {
  readonly minCutoff: number
  readonly beta: number
  readonly dCutoff: number
}

const DEFAULT_ONE_EURO_CONFIG: OneEuroConfig = {
  minCutoff: 1.5,
  beta: 3.2,
  dCutoff: 3.0,
}

function smoothingAlpha(teSeconds: number, cutoffHz: number): number {
  const tau = 1 / (2 * Math.PI * Math.max(cutoffHz, 0.001))
  return 1 / (1 + tau / teSeconds)
}

/**
 * Frame-rate-independent velocity-adaptive One Euro scalar filter.
 * Suppresses jitter during slow precision pointing while staying responsive during fast motion.
 */
export class OneEuroFilter {
  private readonly minCutoff: number
  private readonly beta: number
  private readonly dCutoff: number
  private initialized = false
  private lastTimestampMs = 0
  private lastRaw = 0
  private lastFiltered = 0
  private lastDx = 0

  constructor(config: Partial<OneEuroConfig> = {}) {
    this.minCutoff = config.minCutoff ?? DEFAULT_ONE_EURO_CONFIG.minCutoff
    this.beta = config.beta ?? DEFAULT_ONE_EURO_CONFIG.beta
    this.dCutoff = config.dCutoff ?? DEFAULT_ONE_EURO_CONFIG.dCutoff
  }

  reset(): void {
    this.initialized = false
    this.lastTimestampMs = 0
    this.lastRaw = 0
    this.lastFiltered = 0
    this.lastDx = 0
  }

  /** The most recent raw sample, used to detect a stationary input before smoothing settles. */
  get rawValue(): number {
    return this.lastRaw
  }

  /**
   * Moves the filter state directly to a known stationary sample. This prevents a stopped
   * gesture from emitting residual camera motion while a low-pass filter catches up.
   */
  snap(value: number, timestampMs: number): void {
    if (!Number.isFinite(value)) return
    this.initialized = true
    this.lastTimestampMs = timestampMs
    this.lastRaw = value
    this.lastFiltered = value
    this.lastDx = 0
  }

  filter(value: number, timestampMs: number): number {
    if (!Number.isFinite(value)) return this.lastFiltered
    if (!this.initialized) {
      this.initialized = true
      this.lastTimestampMs = timestampMs
      this.lastRaw = value
      this.lastFiltered = value
      this.lastDx = 0
      return value
    }

    const rawDt = (timestampMs - this.lastTimestampMs) / 1000
    const te = Math.min(0.25, Math.max(1 / 240, rawDt > 0 ? rawDt : 1 / 30))
    const dx = (value - this.lastRaw) / te
    const alphaD = smoothingAlpha(te, this.dCutoff)
    const edx = this.lastDx + alphaD * (dx - this.lastDx)
    const cutoff = this.minCutoff + this.beta * Math.abs(edx)
    const alpha = smoothingAlpha(te, cutoff)
    const filtered = this.lastFiltered + alpha * (value - this.lastFiltered)

    this.lastTimestampMs = timestampMs
    this.lastRaw = value
    this.lastFiltered = filtered
    this.lastDx = edx
    return filtered
  }
}

/**
 * Reusable 21-landmark filter with single-frame outlier clamping to prevent teleportation.
 */
export class OneEuroLandmarkFilter {
  private readonly xFilters: OneEuroFilter[]
  private readonly yFilters: OneEuroFilter[]
  private readonly zFilters: OneEuroFilter[]
  private prevWrist: LandmarkPoint | null = null
  private prevTimestampMs = 0

  constructor(config: Partial<OneEuroConfig> = {}) {
    this.xFilters = Array.from({ length: 21 }, () => new OneEuroFilter(config))
    this.yFilters = Array.from({ length: 21 }, () => new OneEuroFilter(config))
    this.zFilters = Array.from({ length: 21 }, () => new OneEuroFilter(config))
  }

  reset(): void {
    for (let i = 0; i < 21; i += 1) {
      this.xFilters[i].reset()
      this.yFilters[i].reset()
      this.zFilters[i].reset()
    }
    this.prevWrist = null
    this.prevTimestampMs = 0
  }

  filter(landmarks: readonly LandmarkPoint[], timestampMs: number, palmScale: number): LandmarkPoint[] {
    if (landmarks.length !== 21) return [...landmarks]

    const wrist = landmarks[0]
    const dt = this.prevTimestampMs > 0 ? Math.max(1 / 240, (timestampMs - this.prevTimestampMs) / 1000) : 1 / 30
    // Reject implausible single-frame spikes (e.g. > 2.2 palm-scales in ~33ms, scaled with dt)
    if (this.prevWrist && dt < 0.15) {
      const jump = Math.hypot(wrist.x - this.prevWrist.x, wrist.y - this.prevWrist.y)
      const maxJump = Math.max(0.24, palmScale * 2.2) * (dt / (1 / 30))
      if (jump > maxJump) {
        this.reset()
      }
    }

    this.prevWrist = { ...wrist }
    this.prevTimestampMs = timestampMs

    const out: LandmarkPoint[] = new Array(21)
    for (let i = 0; i < 21; i += 1) {
      const lm = landmarks[i]
      out[i] = {
        x: this.xFilters[i].filter(lm.x, timestampMs),
        y: this.yFilters[i].filter(lm.y, timestampMs),
        z: this.zFilters[i].filter(lm.z, timestampMs),
      }
    }
    return out
  }
}

/**
 * Soft-knee radial dead zone: suppresses micro-jitter below `threshold` without a sudden jump outside it.
 */
export function applyDeadZone2D(dx: number, dy: number, threshold: number): { dx: number; dy: number } {
  const mag = Math.hypot(dx, dy)
  if (mag <= threshold || mag === 0) return { dx: 0, dy: 0 }
  const scale = (mag - threshold) / mag
  return { dx: dx * scale, dy: dy * scale }
}

export function applyDeadZone1D(delta: number, threshold: number): number {
  const abs = Math.abs(delta)
  if (abs <= threshold) return 0
  return Math.sign(delta) * (abs - threshold)
}

export function clampDelta(value: number, maxAbs: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(maxAbs, Math.max(-maxAbs, value))
}
