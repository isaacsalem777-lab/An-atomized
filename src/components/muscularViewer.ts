import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import {
  anatomyCatalog,
  type AnatomyCatalog,
  type AnatomyStructure,
  type MeshAssociation,
  type MeshAssociationRecord,
} from '../data/anatomy'
import { disposeModelResources } from '../utils/disposeModelResources'

export type AnatomyLayer = 'skeleton' | 'muscular' | 'both'

type ExtendedMeshAssociation = MeshAssociation & {
  readonly nodePath?: string
  readonly sha256?: string
  readonly runtimeSha256?: string
}

type ExtendedAnatomyStructure = AnatomyStructure & {
  readonly selectable?: boolean
  readonly visualProfileId?: string
}

export type MuscularAssetState =
  | { status: 'idle' }
  | { status: 'loading'; loadedCount: number; totalCount: number }
  | {
      status: 'ready'
      modelsByCacheKey: ReadonlyMap<string, THREE.Group>
      meshesBySourceMeshId: ReadonlyMap<string, THREE.Mesh>
    }
  | { status: 'error'; message: string }

export type MuscularAssetGroup = {
  readonly key: string
  readonly url: string
  readonly hash: string | undefined
  readonly associations: readonly MeshAssociationRecord[]
}

export type MuscularAssetPlanGroup = MuscularAssetGroup & {
  readonly regions: readonly string[]
  readonly structureIds: readonly string[]
}

export type MuscularAssetPlan = {
  readonly regions: readonly string[] | null
  readonly records: number
  readonly groups: readonly MuscularAssetPlanGroup[]
}

type ResponseLike = {
  readonly ok: boolean
  readonly status: number
  readonly headers: { get(name: string): string | null }
  arrayBuffer(): Promise<ArrayBuffer>
}

export type MuscularFetch = (url: string, init: RequestInit) => Promise<ResponseLike>

export type MuscularLoaderOptions = {
  readonly fetch?: MuscularFetch
  /** Test seam only; production always uses anatomyCatalog.meshAssociationsById. */
  readonly records?: readonly MeshAssociationRecord[]
  /**
   * Optional anatomical region filter. Omitted loads every selectable muscular
   * structure and preserves the current viewer path. An empty array selects none.
   */
  readonly regions?: readonly string[]
  /**
   * Maximum number of GLB groups fetched/parsed at once. Defaults to 1, which
   * preserves the current sequential behavior; higher values are opt-in.
   */
  readonly maxConcurrentGroups?: number
  /**
   * Maximum retained response-cache bytes. Defaults to Infinity, preserving
   * the current unbounded cache; finite values enable bounded LRU eviction.
   */
  readonly maxCachedBytes?: number
}

export type MuscularCacheStats = {
  readonly entries: number
  readonly bytes: number
  readonly maxBytes: number
  readonly inFlight: number
}

/** Bot4 reads muscular geometry only through the shared catalog's association index. */
export function getMuscularAssociationRecords(
  catalog: Pick<AnatomyCatalog, 'meshAssociationsById'> = anatomyCatalog,
): readonly MeshAssociationRecord[] {
  return Array.from(catalog.meshAssociationsById.values()).filter(({ structure }) => {
    const extended = structure as ExtendedAnatomyStructure
    return structure.system === 'Muscular' && extended.selectable !== false
  })
}

export function isMuscularStructure(structure: AnatomyStructure): boolean {
  const extended = structure as ExtendedAnatomyStructure
  return structure.system === 'Muscular' && extended.selectable !== false
}

export function filterMuscularRecordsByRegions(
  records: readonly MeshAssociationRecord[],
  regions: readonly string[] | undefined,
): readonly MeshAssociationRecord[] {
  if (!regions) return records
  const selected = new Set(regions)
  return records.filter(({ structure }) => selected.has(structure.region))
}

export function associationCacheKey(association: MeshAssociation): string {
  const extended = association as ExtendedMeshAssociation
  const hash = extended.runtimeSha256 ?? extended.sha256
  return hash ? `${association.url}#${hash}` : `${association.url}#unhashed:${association.id}`
}

export function groupMuscularAssociations(
  records: readonly MeshAssociationRecord[],
): readonly MuscularAssetGroup[] {
  const groups = new Map<string, {
    key: string
    url: string
    hash: string | undefined
    associations: MeshAssociationRecord[]
  }>()

  records.forEach((record) => {
    const extended = record.association as ExtendedMeshAssociation
    const key = associationCacheKey(record.association)
    const group = groups.get(key) ?? {
      key,
      url: record.association.url,
      hash: extended.runtimeSha256 ?? extended.sha256,
      associations: [],
    }
    group.associations.push(record)
    groups.set(key, group)
  })

  return Array.from(groups.values(), (group) => ({ ...group, associations: [...group.associations] }))
}

/** Browser-free plan used to prove that a region subset touches fewer GLB groups. */
export function planMuscularAssetGroups(
  records: readonly MeshAssociationRecord[],
  regions?: readonly string[],
): MuscularAssetPlan {
  const selected = filterMuscularRecordsByRegions(records, regions)
  const groups = groupMuscularAssociations(selected).map((group) => ({
    ...group,
    regions: [...new Set(group.associations.map(({ structure }) => structure.region))].sort(),
    structureIds: group.associations.map(({ structure }) => String(structure.id)),
  }))
  return { regions: regions ? [...regions] : null, records: selected.length, groups }
}

export function resolveNodePath(root: THREE.Object3D, nodePath: string): THREE.Object3D | undefined {
  let current: THREE.Object3D | undefined = root
  nodePath.split('/').filter(Boolean).forEach((segment) => {
    current = current?.getObjectByName(segment)
  })
  return current
}

function firstMesh(object: THREE.Object3D | undefined): THREE.Mesh | undefined {
  if (!object) return undefined
  if (object instanceof THREE.Mesh) return object
  let found: THREE.Mesh | undefined
  object.traverse((child) => {
    if (!found && child instanceof THREE.Mesh) found = child
  })
  return found
}

export function resolveMuscularMesh(
  model: THREE.Group,
  association: MeshAssociation,
  structure: AnatomyStructure,
): THREE.Mesh | undefined {
  const extended = association as ExtendedMeshAssociation
  if (extended.nodePath) return firstMesh(resolveNodePath(model, extended.nodePath))

  let found: THREE.Mesh | undefined
  model.traverse((object) => {
    if (found || !(object instanceof THREE.Mesh)) return
    const userData = object.userData as Record<string, unknown>
    if (
      userData.sourceMeshId === association.sourceMeshId
      || userData.structureId === structure.id
      || object.name === association.sourceMeshId
      || object.name === association.id
    ) {
      found = object
    }
  })
  return found
}

function hasUsableGeometry(mesh: THREE.Mesh): boolean {
  const positions = mesh.geometry.getAttribute('position')
  if (!positions || positions.count < 3) return false
  const indices = mesh.geometry.index
  const elementCount = indices?.count ?? positions.count
  if (elementCount < 3 || elementCount % 3 !== 0) return false
  for (let index = 0; index < positions.count; index += 1) {
    if (![positions.getX(index), positions.getY(index), positions.getZ(index)].every(Number.isFinite)) return false
  }
  if (indices) {
    for (let index = 0; index < indices.count; index += 1) {
      if (indices.getX(index) >= positions.count) return false
    }
  }
  return true
}

export function validateMuscularModel(
  model: THREE.Group,
  records: readonly MeshAssociationRecord[],
): { meshesBySourceMeshId: ReadonlyMap<string, THREE.Mesh> } | { message: string } {
  const meshesBySourceMeshId = new Map<string, THREE.Mesh>()

  for (const { structure, association } of records) {
    const mesh = resolveMuscularMesh(model, association, structure)
    const label = (association as ExtendedMeshAssociation).nodePath ?? association.sourceMeshId
    if (!mesh) return { message: `Muscular mesh "${label}" was not found in the GLB.` }
    if (!hasUsableGeometry(mesh)) return { message: `Muscular mesh "${label}" has no usable triangle geometry.` }
    meshesBySourceMeshId.set(association.sourceMeshId, mesh)
  }

  return { meshesBySourceMeshId }
}

const successfulResponses = new Map<string, ArrayBuffer>()
const pendingResponses = new Map<string, {
  promise: Promise<ArrayBuffer>
  controller: AbortController
  consumers: number
}>()
const disposedModels = new WeakSet<THREE.Group>()
let cachedResponseBytes = 0
let maxCachedResponseBytes = Number.POSITIVE_INFINITY
let cacheGeneration = 0

function evictCachedResponses(): void {
  while (cachedResponseBytes > maxCachedResponseBytes && successfulResponses.size > 0) {
    const oldestKey = successfulResponses.keys().next().value as string | undefined
    if (!oldestKey) break
    const oldest = successfulResponses.get(oldestKey)
    cachedResponseBytes -= oldest?.byteLength ?? 0
    successfulResponses.delete(oldestKey)
  }
}

function cacheMuscularResponse(key: string, content: ArrayBuffer, generation: number): void {
  if (generation !== cacheGeneration || content.byteLength > maxCachedResponseBytes) return
  if (!successfulResponses.has(key)) {
    successfulResponses.set(key, content)
    cachedResponseBytes += content.byteLength
  } else {
    successfulResponses.delete(key)
    successfulResponses.set(key, content)
  }
  evictCachedResponses()
}

function cachedResponse(key: string): ArrayBuffer | undefined {
  const content = successfulResponses.get(key)
  if (!content) return undefined
  successfulResponses.delete(key)
  successfulResponses.set(key, content)
  return content
}

function evictFailedMuscularResponse(key: string, content: ArrayBuffer): void {
  // A concurrent retry may already have replaced these bytes.
  if (successfulResponses.get(key) !== content) return
  successfulResponses.delete(key)
  cachedResponseBytes -= content.byteLength
}

/**
 * Sets the global retained-byte ceiling for fetched GLB responses. Existing
 * entries are evicted immediately in oldest-used-first order. This is opt-in:
 * omitting it preserves the historical unbounded cache behavior.
 */
export function configureMuscularAssetCache(options: { readonly maxCachedBytes: number }): void {
  const limit = options.maxCachedBytes
  if (limit === Number.POSITIVE_INFINITY) {
    maxCachedResponseBytes = limit
    return
  }
  if (!Number.isFinite(limit) || limit < 0) {
    throw new Error('Muscular response cache byte limit must be non-negative or Infinity.')
  }
  maxCachedResponseBytes = limit
  evictCachedResponses()
}

export function clearMuscularAssetCache(): void {
  cacheGeneration += 1
  successfulResponses.clear()
  cachedResponseBytes = 0
  pendingResponses.forEach(({ controller }) => controller.abort())
  pendingResponses.clear()
}

export function hasCachedMuscularResponse(cacheKey: string): boolean {
  return successfulResponses.has(cacheKey)
}

export function muscularCacheStats(): MuscularCacheStats {
  return {
    entries: successfulResponses.size,
    bytes: cachedResponseBytes,
    maxBytes: maxCachedResponseBytes,
    inFlight: pendingResponses.size,
  }
}

export function disposeMuscularAssetState(state: MuscularAssetState): void {
  if (state.status !== 'ready') return
  state.modelsByCacheKey.forEach((model) => {
    if (disposedModels.has(model)) return
    disposedModels.add(model)
    disposeModelResources(model)
  })
}

function disposeLoadedModels(models: ReadonlyMap<string, THREE.Group>): void {
  models.forEach((model) => {
    disposeModelResources(model)
  })
}

async function fetchMuscularBytes(
  fetcher: MuscularFetch,
  group: MuscularAssetGroup,
  signal: AbortSignal,
): Promise<ArrayBuffer> {
  const { url } = group
  const response = await fetcher(url, { signal, cache: 'no-store' })
  if (response.status === 404) throw new Error(`The muscular model request returned HTTP 404 (${url}).`)
  if (!response.ok) throw new Error(`The muscular model request returned HTTP ${response.status} (${url}).`)
  if (response.headers.get('content-type')?.toLowerCase().includes('text/html')) {
    throw new Error(`The muscular asset path returned an HTML page instead of a GLB file (${url}).`)
  }

  const content = await response.arrayBuffer()
  if (content.byteLength < 12 || new DataView(content).getUint32(0, true) !== 0x46546c67) {
    throw new Error(`The muscular asset response is not a valid binary glTF file (${url}).`)
  }

  const expectedHash = group.hash
  const subtle = globalThis.crypto?.subtle
  // Only a digest declared for the whole runtime file can verify these bytes.
  if (subtle && expectedHash && /^[a-f\d]{64}$/i.test(expectedHash) &&
      group.associations.some(({ association }) => association.runtimeSha256 === expectedHash)) {
    const digest = await subtle.digest('SHA-256', content)
    const actualHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
    if (actualHash !== expectedHash.toLowerCase()) {
      throw new Error(`The muscular asset response does not match the catalog SHA-256 (${url}).`)
    }
  }
  return content
}

/**
 * Shares one network fetch across concurrent callers using the same URL+hash.
 * A caller's abort releases only its own consumer; the shared fetch is aborted
 * when every consumer has released it. Failed bytes are never cached.
 */
function acquireMuscularBytes(
  group: MuscularAssetGroup,
  fetcher: MuscularFetch,
  signal: AbortSignal,
  generation: number,
): Promise<ArrayBuffer> {
  const { key } = group
  const cached = cachedResponse(key)
  if (cached) return Promise.resolve(cached)

  let pending = pendingResponses.get(key)
  if (!pending) {
    const controller = new AbortController()
    const promise = fetchMuscularBytes(fetcher, group, controller.signal)
    const entry = { promise, controller, consumers: 0 }
    pending = entry
    pendingResponses.set(key, entry)
    const startedGeneration = generation
    void promise
      .then((content) => cacheMuscularResponse(key, content, startedGeneration))
      .catch(() => undefined)
      .finally(() => {
        if (pendingResponses.get(key) === entry) pendingResponses.delete(key)
      })
  }

  const entry = pending
  entry.consumers += 1
  let released = false
  const release = () => {
    if (released) return
    released = true
    entry.consumers -= 1
    if (entry.consumers === 0 && pendingResponses.get(key) === entry) {
      // A replacement viewport can mount before the aborted fetch settles.
      pendingResponses.delete(key)
      entry.controller.abort()
    }
  }

  let onAbort = () => {}
  const cancellation = new Promise<never>((_resolve, reject) => {
    onAbort = () => {
      reject(new Error('Muscular geometry loading was cancelled.'))
      release()
    }
  })
  if (signal.aborted) onAbort()
  else signal.addEventListener('abort', onAbort, { once: true })

  return Promise.race([entry.promise, cancellation]).finally(() => {
    signal.removeEventListener('abort', onAbort)
    release()
  })
}

async function parseMuscularModel(content: ArrayBuffer): Promise<THREE.Group> {
  const model = (await new GLTFLoader().parseAsync(content, '')).scene
  if (!(model instanceof THREE.Group)) throw new Error('The muscular GLB did not contain a scene graph.')
  return model
}

function resolveGroupConcurrency(requested: number | undefined, groupCount: number): number {
  if (requested === undefined) return Math.min(1, groupCount)
  if (!Number.isInteger(requested) || requested < 1) {
    throw new Error('maxConcurrentGroups must be a positive integer.')
  }
  return Math.min(requested, groupCount)
}

/**
 * Parses catalog-declared muscular GLB groups. By default the original
 * sequential path is unchanged. Additive options enable region filtering,
 * bounded response retention, cross-call in-flight sharing and bounded
 * parallelism without changing geometry, validation or disposal semantics.
 */
export async function loadMuscularAssets(
  signal: AbortSignal,
  options: MuscularLoaderOptions = {},
): Promise<MuscularAssetState> {
  if (options.maxCachedBytes !== undefined) configureMuscularAssetCache({ maxCachedBytes: options.maxCachedBytes })

  const records = filterMuscularRecordsByRegions(options.records ?? getMuscularAssociationRecords(), options.regions)
  if (records.length === 0) return { status: 'idle' }

  const groups = groupMuscularAssociations(records)
  const workerCount = resolveGroupConcurrency(options.maxConcurrentGroups, groups.length)
  const fetcher = options.fetch ?? ((url: string, init: RequestInit) => globalThis.fetch(url, init) as Promise<ResponseLike>)
  const generation = cacheGeneration
  const models = new Map<string, THREE.Group>()
  const meshesBySourceMeshId = new Map<string, THREE.Mesh>()
  const loadController = new AbortController()
  const relayAbort = () => loadController.abort()
  if (signal.aborted) loadController.abort()
  else signal.addEventListener('abort', relayAbort, { once: true })
  const activeSignal = loadController.signal

  const loadGroup = async (group: MuscularAssetGroup): Promise<void> => {
    if (activeSignal.aborted) return
    const content = await acquireMuscularBytes(group, fetcher, activeSignal, generation)
    if (activeSignal.aborted) return

    let model: THREE.Group
    try {
      model = await parseMuscularModel(content)
    } catch (error) {
      evictFailedMuscularResponse(group.key, content)
      throw error
    }
    if (activeSignal.aborted) {
      disposeModelResources(model)
      return
    }
    models.set(group.key, model)

    const validation = validateMuscularModel(model, group.associations)
    if ('message' in validation) {
      evictFailedMuscularResponse(group.key, content)
      throw new Error(validation.message)
    }
    validation.meshesBySourceMeshId.forEach((mesh, sourceMeshId) => {
      meshesBySourceMeshId.set(sourceMeshId, mesh)
    })
  }

  try {
    let cursor = 0
    const worker = async (): Promise<void> => {
      while (cursor < groups.length && !activeSignal.aborted) {
        const group = groups[cursor]
        cursor += 1
        await loadGroup(group)
      }
    }
    await Promise.all(Array.from({ length: workerCount }, worker))

    if (activeSignal.aborted) {
      disposeLoadedModels(models)
      return { status: 'error', message: 'Muscular geometry loading was cancelled.' }
    }
    return { status: 'ready', modelsByCacheKey: models, meshesBySourceMeshId }
  } catch (error) {
    const callerAborted = signal.aborted
    loadController.abort()
    disposeLoadedModels(models)
    if (callerAborted) {
      return { status: 'error', message: 'Muscular geometry loading was cancelled.' }
    }
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'The muscular geometry could not be loaded.',
    }
  } finally {
    signal.removeEventListener('abort', relayAbort)
  }
}

export function shouldShowTendonAccents(
  requested: boolean | undefined,
  profileSupplied: boolean,
  visibleByDefault = true,
): boolean {
  return requested ?? (profileSupplied && visibleByDefault)
}
