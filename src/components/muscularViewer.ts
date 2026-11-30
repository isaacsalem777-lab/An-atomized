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
const disposedModels = new WeakSet<THREE.Group>()

export function clearMuscularAssetCache(): void {
  successfulResponses.clear()
}

export function hasCachedMuscularResponse(cacheKey: string): boolean {
  return successfulResponses.has(cacheKey)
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

async function fetchMuscularBytes(fetcher: MuscularFetch, url: string, signal: AbortSignal): Promise<ArrayBuffer> {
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
  return content
}

async function parseMuscularModel(content: ArrayBuffer): Promise<THREE.Group> {
  const model = (await new GLTFLoader().parseAsync(content.slice(0), '')).scene
  if (!(model instanceof THREE.Group)) throw new Error('The muscular GLB did not contain a scene graph.')
  return model
}

/**
 * Parses every catalog-declared muscular GLB group. Successful network bytes are cached by URL + runtime hash;
 * failures are never cached. Parsed Three.js resources are returned to the caller, which owns disposal.
 */
export async function loadMuscularAssets(
  signal: AbortSignal,
  options: MuscularLoaderOptions = {},
): Promise<MuscularAssetState> {
  const records = options.records ?? getMuscularAssociationRecords()
  if (records.length === 0) return { status: 'idle' }

  const groups = groupMuscularAssociations(records)
  const fetcher = options.fetch ?? ((url: string, init: RequestInit) => globalThis.fetch(url, init) as Promise<ResponseLike>)
  const models = new Map<string, THREE.Group>()
  const meshesBySourceMeshId = new Map<string, THREE.Mesh>()
  const fetchedBytes = new Map<string, ArrayBuffer>()
  const pendingFetches = new Map<string, Promise<ArrayBuffer>>()

  try {
    for (const group of groups) {
      const cached = successfulResponses.get(group.key)
      let content = cached
      if (!content) {
        const pending = pendingFetches.get(group.key) ?? fetchMuscularBytes(fetcher, group.url, signal)
        pendingFetches.set(group.key, pending)
        content = await pending
        fetchedBytes.set(group.key, content)
      }
      if (signal.aborted) {
        disposeLoadedModels(models)
        return { status: 'error', message: 'Muscular geometry loading was cancelled.' }
      }

      const model = await parseMuscularModel(content)
      models.set(group.key, model)
      const validation = validateMuscularModel(model, group.associations)
      if ('message' in validation) {
        disposeLoadedModels(models)
        return { status: 'error', message: validation.message }
      }
      validation.meshesBySourceMeshId.forEach((mesh, sourceMeshId) => {
        meshesBySourceMeshId.set(sourceMeshId, mesh)
      })
    }

    fetchedBytes.forEach((content, key) => {
      if (!successfulResponses.has(key)) successfulResponses.set(key, content)
    })

    if (signal.aborted) {
      disposeLoadedModels(models)
      return { status: 'error', message: 'Muscular geometry loading was cancelled.' }
    }
    return { status: 'ready', modelsByCacheKey: models, meshesBySourceMeshId }
  } catch (error) {
    disposeLoadedModels(models)
    if (signal.aborted) {
      return { status: 'error', message: 'Muscular geometry loading was cancelled.' }
    }
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'The muscular geometry could not be loaded.',
    }
  }
}

export function shouldShowTendonAccents(
  requested: boolean | undefined,
  profileSupplied: boolean,
  visibleByDefault = true,
): boolean {
  return requested ?? (profileSupplied && visibleByDefault)
}
