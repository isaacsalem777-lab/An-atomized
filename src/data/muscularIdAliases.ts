/**
 * Canonical ID aliases for scientific corrections and retired identities.
 *
 * This module is deliberately dependency-free so it can be used by the progress
 * layer, the resume layer and offline proofs. Aliases are explicit: nothing is
 * inferred from a string prefix, and a renamed identity never silently creates
 * a second result.
 */

export type MuscleIdAliasMap = Readonly<Record<string, string>>

/**
 * Corrections ratified in the head/neck inventory. Legacy IDs stay readable for
 * progress migration only; the canonical ID is always used for new writes.
 */
export const MUSCLE_ID_ALIASES: MuscleIdAliasMap = {
  // One continuous midline band, not two bilateral muscles (Bot1.2 at ee6b70c).
  'anatomy:muscle:transversus-menti:left': 'anatomy:muscle:transversus-menti:unpaired',
  'anatomy:muscle:transversus-menti:right': 'anatomy:muscle:transversus-menti:unpaired',
  // The arytenoid bridge is a single muscle; L/R inventory rows were retired.
  'anatomy:muscle:transverse-arytenoid:left': 'anatomy:muscle:transverse-arytenoid:unpaired',
  'anatomy:muscle:transverse-arytenoid:right': 'anatomy:muscle:transverse-arytenoid:unpaired',
}

/** Resolve an alias chain without ever looping forever on malformed data. */
export function canonicalMuscleId(id: string, aliases: MuscleIdAliasMap = MUSCLE_ID_ALIASES): string {
  let current = id
  const visited = new Set<string>([current])
  for (let hop = 0; hop < 8; hop += 1) {
    const next = aliases[current]
    if (!next || typeof next !== 'string' || visited.has(next)) break
    visited.add(next)
    current = next
  }
  return current
}
