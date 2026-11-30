export type EffectMotion = 'full' | 'reduced' | 'static'
export type EffectTier = 'low' | 'balanced' | 'high'

export type EffectQuality = {
  motion: EffectMotion
  tier: EffectTier
  /** Continuous animation is allowed only for full motion. */
  animate: boolean
  /** Transitions ease only for full motion; otherwise they snap. */
  transitions: boolean
  /** Marker geometry detail; low tier avoids extra cone/ring meshes. */
  markerDetail: 'simple' | 'full'
  /** Selection outline is static feedback, so it stays on in reduced motion. */
  selectionOutline: boolean
}

export type EffectQualityOptions = {
  /** Supplied by the viewer's live `prefers-reduced-motion` state. */
  reducedMotion?: boolean
  /** Explicit override; takes precedence over `reducedMotion`. */
  motion?: EffectMotion
  tier?: EffectTier
  markerDetail?: EffectQuality['markerDetail']
}

/**
 * Resolve one policy object and pass it to every BOT8 factory.
 *
 * This module does not read `matchMedia` or start a listener. Codex/Kilo owns
 * the live reduced-motion state; Bot4 passes it through with the device tier.
 * Keeping the policy explicit avoids a second reduced-motion source.
 */
export function resolveEffectQuality(options: EffectQualityOptions = {}): EffectQuality {
  const motion: EffectMotion = options.motion ?? (options.reducedMotion ? 'reduced' : 'full')
  const tier: EffectTier = options.tier ?? 'balanced'
  const animate = motion === 'full'
  return {
    motion,
    tier,
    animate,
    transitions: animate,
    markerDetail: options.markerDetail ?? (tier === 'low' ? 'simple' : 'full'),
    selectionOutline: true,
  }
}
