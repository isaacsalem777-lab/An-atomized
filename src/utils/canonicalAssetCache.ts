/**
 * API-only canonical asset cache primitive for Bot4/Kilo adoption.
 *
 * This module deliberately has no runtime imports and no wiring into the
 * viewer, challenge, app, or effects. Adopters pass their own loader and
 * disposer; the cache owns loaded resources and disposes each one at most once.
 *
 * Identity is canonical: assetId + URL + manifest runtime SHA-256. Display
 * names and a single implicit model are never used as cache keys.
 */

export type CanonicalAssetIdentity = {
  readonly assetId: string
  readonly url: string
  readonly manifestRuntimeSha256: string
}

export type CanonicalAssetConsumer = string | symbol

export type CanonicalAssetLoader<T> = () => Promise<T> | T

export type CanonicalAssetDisposer<T> = (resource: T) => void

export type CanonicalAssetOptions<T> = {
  readonly load: CanonicalAssetLoader<T>
  readonly dispose: CanonicalAssetDisposer<T>
}

export type CanonicalAssetStatus = 'absent' | 'loading' | 'ready'

type CacheRecord = {
  readonly generation: number
  readonly consumers: Set<CanonicalAssetConsumer>
  status: CanonicalAssetStatus
  hasValue: boolean
  value: unknown
  inFlight: Promise<unknown> | null
  dispose: ((resource: unknown) => void) | null
  disposedValue: boolean
}

const records = new Map<string, CacheRecord>()
let generation = 0

function cacheKey(identity: CanonicalAssetIdentity): string {
  const { assetId, url, manifestRuntimeSha256 } = identity
  if (!assetId || !url || !manifestRuntimeSha256) {
    throw new Error('Canonical asset identity requires assetId, url, and manifestRuntimeSha256.')
  }
  return `${assetId}\u0000${url}\u0000${manifestRuntimeSha256}`
}

function disposeOnce(record: CacheRecord, resource: unknown): void {
  if (record.disposedValue || !record.dispose) return
  record.disposedValue = true
  try {
    record.dispose(resource)
  } catch {
    // A failing disposer must not allow a second disposal attempt.
  }
}

/**
 * Shares one in-flight load between concurrent consumers and reuses a ready
 * resource until the global cache is disposed. Failures are not cached.
 */
export function acquireCanonicalAsset<T>(
  identity: CanonicalAssetIdentity,
  options: CanonicalAssetOptions<T>,
  consumer: CanonicalAssetConsumer,
): Promise<T> {
  const key = cacheKey(identity)
  let record = records.get(key)
  if (!record) {
    record = {
      generation,
      consumers: new Set<CanonicalAssetConsumer>(),
      status: 'absent',
      hasValue: false,
      value: undefined,
      inFlight: null,
      dispose: null,
      disposedValue: false,
    }
    records.set(key, record)
  }

  record.consumers.add(consumer)
  if (record.hasValue) return Promise.resolve(record.value as T)
  if (record.inFlight) return record.inFlight as Promise<T>

  const startedGeneration = generation
  record.dispose = options.dispose as (resource: unknown) => void
  record.status = 'loading'

  let promise!: Promise<T>
  promise = (async () => {
    try {
      const value = await options.load()
      if (startedGeneration !== generation || record.generation !== generation || !records.has(key)) {
        disposeOnce(record, value)
        throw new Error('Canonical asset cache generation changed before the load completed.')
      }
      record.value = value
      record.hasValue = true
      record.status = 'ready'
      return value
    } catch (error) {
      if (record.generation === generation && !record.hasValue) record.status = 'absent'
      throw error
    } finally {
      if (record.generation === generation && record.inFlight === promise && !record.hasValue) {
        record.inFlight = null
        record.status = 'absent'
      }
    }
  })()

  record.inFlight = promise
  return promise
}

/** Removes one consumer. Ready resources remain cached for the next consumer. */
export function releaseCanonicalAsset(identity: CanonicalAssetIdentity, consumer: CanonicalAssetConsumer): boolean {
  const record = records.get(cacheKey(identity))
  return record ? record.consumers.delete(consumer) : false
}

export function activeCanonicalAssetConsumers(identity?: CanonicalAssetIdentity): number {
  if (identity) return records.get(cacheKey(identity))?.consumers.size ?? 0
  let total = 0
  for (const record of records.values()) total += record.consumers.size
  return total
}

export function canonicalAssetStatus(identity: CanonicalAssetIdentity): CanonicalAssetStatus {
  return records.get(cacheKey(identity))?.status ?? 'absent'
}

/** Returns the ready resource, or undefined when the key is absent/loading. */
export function cachedCanonicalAsset<T>(identity: CanonicalAssetIdentity): T | undefined {
  const record = records.get(cacheKey(identity))
  return record?.hasValue ? record.value as T : undefined
}

/**
 * Global generation barrier. Disposes every ready resource exactly once and
 * rejects/disposes stale in-flight loads so they cannot repopulate the cache.
 */
export function disposeCanonicalAssetCache(): void {
  generation += 1
  const current = [...records.values()]
  records.clear()
  for (const record of current) {
    if (record.hasValue) disposeOnce(record, record.value)
    record.consumers.clear()
    record.inFlight = null
    record.status = 'absent'
    record.hasValue = false
    record.value = undefined
  }
}
