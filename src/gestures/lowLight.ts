import type { LightingAssessment, LightingStatus } from './types'

export const DEFAULT_LIGHTING_ASSESSMENT: LightingAssessment = {
  status: 'ok',
  meanLuma: 128,
  contrast: 96,
  gamma: 1,
  contrastGain: 1,
  exposureAdapted: false,
  warning: null,
  guidance: null,
}

export class LowLightAdapter {
  private emaLuma = 128
  private emaContrast = 96
  private initialized = false
  private insufficientSinceMs: number | null = null
  private dimSinceMs: number | null = null
  private lut = new Uint8ClampedArray(256)
  private lastLutKey = ''

  constructor() {
    this.rebuildLut(1, 1)
  }

  reset(): void {
    this.emaLuma = 128
    this.emaContrast = 96
    this.initialized = false
    this.insufficientSinceMs = null
    this.dimSinceMs = null
    this.rebuildLut(1, 1)
  }

  private rebuildLut(gamma: number, contrastGain: number): void {
    const key = `${gamma.toFixed(2)}:${contrastGain.toFixed(2)}`
    if (key === this.lastLutKey) return
    this.lastLutKey = key
    for (let i = 0; i < 256; i += 1) {
      const normalized = i / 255
      const gammaCorrected = Math.pow(normalized, gamma)
      const contrasted = 0.5 + (gammaCorrected - 0.5) * contrastGain
      this.lut[i] = Math.min(255, Math.max(0, Math.round(contrasted * 255)))
    }
  }

  /**
   * Efficiently evaluates frame brightness and p90-p10 contrast from RGBA pixel data.
   * Uses a 16-bin histogram and temporal persistence to avoid flickering warnings.
   */
  assessFrame(
    rgba: Uint8ClampedArray,
    width: number,
    height: number,
    timestampMs: number,
    exposureAdapted = false,
  ): LightingAssessment {
    const totalPixels = Math.max(1, width * height)
    const stride = Math.max(1, Math.floor(totalPixels / 1536))
    const bins = new Uint32Array(16)
    let sumLuma = 0
    let count = 0

    for (let p = 0; p < totalPixels; p += stride) {
      const idx = p * 4
      const luma = 0.2126 * rgba[idx] + 0.7152 * rgba[idx + 1] + 0.0722 * rgba[idx + 2]
      sumLuma += luma
      const bin = Math.min(15, Math.max(0, Math.floor(luma / 16)))
      bins[bin] += 1
      count += 1
    }

    const rawLuma = count > 0 ? sumLuma / count : 0
    let p10 = 0
    let p90 = 255
    let cumulative = 0
    let foundP10 = false
    for (let b = 0; b < 16; b += 1) {
      cumulative += bins[b]
      if (!foundP10 && cumulative >= count * 0.1) {
        p10 = b * 16
        foundP10 = true
      }
      if (cumulative >= count * 0.9) {
        p90 = b * 16 + 15
        break
      }
    }
    const rawContrast = Math.max(0, p90 - p10)

    if (!this.initialized) {
      this.initialized = true
      this.emaLuma = rawLuma
      this.emaContrast = rawContrast
    } else {
      this.emaLuma = this.emaLuma * 0.8 + rawLuma * 0.2
      this.emaContrast = this.emaContrast * 0.8 + rawContrast * 0.2
    }

    const isInsufficientNow = this.emaLuma < 26 || (this.emaLuma < 36 && this.emaContrast < 22)
    const isDimNow = !isInsufficientNow && (this.emaLuma < 82 || this.emaContrast < 48)

    if (isInsufficientNow) {
      this.insufficientSinceMs ??= timestampMs
      this.dimSinceMs = null
    } else if (isDimNow) {
      this.insufficientSinceMs = null
      this.dimSinceMs ??= timestampMs
    } else {
      this.insufficientSinceMs = null
      this.dimSinceMs = null
    }

    let status: LightingStatus = 'ok'
    if (this.insufficientSinceMs !== null && timestampMs - this.insufficientSinceMs >= 900) {
      status = 'insufficient'
    } else if (
      (this.dimSinceMs !== null && timestampMs - this.dimSinceMs >= 450) ||
      isInsufficientNow
    ) {
      status = 'dim'
    }

    // Modest, bounded enhancement only in dim conditions to preserve finger edges and avoid noise explosion.
    let gamma = 1
    let contrastGain = 1
    if (status === 'dim') {
      const darkness = Math.min(1, Math.max(0, (82 - this.emaLuma) / 52))
      gamma = Number((1 - darkness * 0.28).toFixed(2)) // [0.72..1.0]
      contrastGain = Number((1 + darkness * 0.22).toFixed(2)) // [1.0..1.22]
    }
    this.rebuildLut(gamma, contrastGain)

    return {
      status,
      meanLuma: Math.round(this.emaLuma),
      contrast: Math.round(this.emaContrast),
      gamma,
      contrastGain,
      exposureAdapted,
      warning:
        status === 'insufficient'
          ? 'Insufficient lighting for reliable hand tracking'
          : status === 'dim'
            ? 'Dim lighting detected — enhancement active'
            : null,
      guidance:
        status === 'insufficient'
          ? 'Face a light source or increase room lighting; avoid strong backlighting behind your hands.'
          : status === 'dim'
            ? 'Move closer to ambient light for crisper fingertip tracking.'
            : null,
    }
  }

  /**
   * Applies the precomputed bounded LUT in-place on RGBA image data prior to inference when lighting is dim.
   */
  enhanceImageDataInPlace(rgba: Uint8ClampedArray, assessment: LightingAssessment): boolean {
    if (assessment.status !== 'dim' || (assessment.gamma === 1 && assessment.contrastGain === 1)) {
      return false
    }
    const lut = this.lut
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = lut[rgba[i]]
      rgba[i + 1] = lut[rgba[i + 1]]
      rgba[i + 2] = lut[rgba[i + 2]]
    }
    return true
  }
}

/**
 * Safely configures browser/camera auto-exposure and brightness capabilities where supported.
 */
export async function applySafeExposureAdaptation(track: MediaStreamTrack): Promise<boolean> {
  if (typeof track.getCapabilities !== 'function' || typeof track.applyConstraints !== 'function') {
    return false
  }
  try {
    const capabilities = track.getCapabilities() as MediaTrackCapabilities & {
      exposureMode?: string[]
      whiteBalanceMode?: string[]
      focusMode?: string[]
    }
    const constraintSet: Record<string, unknown> = {}
    if (Array.isArray(capabilities.exposureMode) && capabilities.exposureMode.includes('continuous')) {
      constraintSet.exposureMode = 'continuous'
    }
    if (Array.isArray(capabilities.whiteBalanceMode) && capabilities.whiteBalanceMode.includes('continuous')) {
      constraintSet.whiteBalanceMode = 'continuous'
    }
    if (Array.isArray(capabilities.focusMode) && capabilities.focusMode.includes('continuous')) {
      constraintSet.focusMode = 'continuous'
    }
    if (Object.keys(constraintSet).length === 0) return false
    await track.applyConstraints({ advanced: [constraintSet as MediaTrackConstraintSet] })
    return true
  } catch {
    return false
  }
}
