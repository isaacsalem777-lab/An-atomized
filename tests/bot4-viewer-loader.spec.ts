import { expect, test } from '@playwright/test'
import * as THREE from 'three'
import {
  associationCacheKey,
  clearMuscularAssetCache,
  disposeMuscularAssetState,
  groupMuscularAssociations,
  isMuscularStructure,
  loadMuscularAssets,
  resolveMuscularMesh,
  shouldShowTendonAccents,
  validateMuscularModel,
  type MuscularAssetState,
  type MuscularFetch,
} from '../src/components/muscularViewer'
import {
  createAnatomyId,
  type AnatomyId,
  type AnatomyStructure,
  type MeshAssociation,
  type MeshAssociationRecord,
} from '../src/data/anatomy'

const muscleId = (slug: string): AnatomyId => createAnatomyId(`anatomy:muscle:${slug}:left`)

function muscleStructure(slug: string): AnatomyStructure {
  return {
    id: muscleId(slug),
    name: `${slug} left`,
    system: 'Muscular',
    region: 'Thorax',
    laterality: 'left',
    meshAssociations: [],
    selectable: true,
    visualProfileId: `muscle-profile:${slug}:left`,
  } as AnatomyStructure
}

function skeletonStructure(): AnatomyStructure {
  return {
    id: createAnatomyId('anatomy:skeleton:fma52734'),
    name: 'Frontal bone',
    system: 'Bone and joints',
    region: 'Skull',
    laterality: 'unpaired',
    meshAssociations: [],
  }
}

function association(slug: string, nodePath: string, hash = 'runtime-hash'): MeshAssociation {
  return {
    id: `m2-muscular:${slug}:left`,
    source: 'Bot2 test manifest',
    sourceMeshId: `z-anatomy:muscular:${slug}:left`,
    format: 'glb',
    url: '/assets/anatomy/muscular/test.glb',
    nodePath,
    sha256: 'per-mesh-hash',
    runtimeSha256: hash,
  } as MeshAssociation
}

function recordsFor(slugs: readonly string[], hash = 'runtime-hash'): readonly MeshAssociationRecord[] {
  return slugs.map((slug) => ({
    structure: muscleStructure(slug),
    association: association(slug, `${slug}-left`, hash),
  }))
}

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer
}

/** A minimal valid binary glTF with one shared triangle mesh and one named node per slug. */
function triangleGlb(nodeNames: readonly string[]): ArrayBuffer {
  const positions = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0])
  const indices = new Uint16Array([0, 1, 2])
  const binary = new Uint8Array(positions.byteLength + indices.byteLength)
  binary.set(new Uint8Array(positions.buffer), 0)
  binary.set(new Uint8Array(indices.buffer), positions.byteLength)

  const gltf = {
    asset: { version: '2.0' },
    scenes: [{ nodes: nodeNames.map((_, index) => index) }],
    scene: 0,
    nodes: nodeNames.map((name) => ({ name, mesh: 0 })),
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
    buffers: [{
      byteLength: binary.byteLength,
      uri: `data:application/octet-stream;base64,${Buffer.from(binary).toString('base64')}`,
    }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: positions.byteLength, target: 34962 },
      { buffer: 0, byteOffset: positions.byteLength, byteLength: indices.byteLength, target: 34963 },
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] },
      { bufferView: 1, componentType: 5123, count: 3, type: 'SCALAR' },
    ],
  }

  const json = Buffer.from(JSON.stringify(gltf), 'utf8')
  const paddedLength = Math.ceil(json.length / 4) * 4
  const paddedJson = Buffer.alloc(paddedLength, 0x20)
  json.copy(paddedJson)
  const glb = Buffer.alloc(12 + 8 + paddedLength)
  glb.writeUInt32LE(0x46546c67, 0)
  glb.writeUInt32LE(2, 4)
  glb.writeUInt32LE(glb.length, 8)
  glb.writeUInt32LE(paddedLength, 12)
  glb.writeUInt32LE(0x4e4f534a, 16)
  paddedJson.copy(glb, 20)
  return toArrayBuffer(glb)
}

function responseFor(content: ArrayBuffer) {
  return {
    ok: true,
    status: 200,
    headers: { get: (name: string) => name.toLowerCase() === 'content-type' ? 'model/gltf-binary' : null },
    arrayBuffer: async () => content,
  }
}

test.beforeAll(() => {
  // three's GLTFLoader dispatches ProgressEvent; Node's test worker does not define it.
  if (typeof (globalThis as { ProgressEvent?: unknown }).ProgressEvent === 'undefined') {
    class ProgressEventPolyfill extends Event {
      readonly loaded: number
      readonly total: number
      readonly lengthComputable: boolean

      constructor(type: string, init: { loaded?: number; total?: number; lengthComputable?: boolean } = {}) {
        super(type)
        this.loaded = init.loaded ?? 0
        this.total = init.total ?? 0
        this.lengthComputable = init.lengthComputable ?? false
      }
    }
    ;(globalThis as { ProgressEvent?: unknown }).ProgressEvent = ProgressEventPolyfill
  }
})

test.beforeEach(() => clearMuscularAssetCache())

test('cache keys prefer runtimeSha256 and group catalog associations by URL and hash', () => {
  const records = recordsFor(['pectoralis-major', 'deltoid'])
  expect(associationCacheKey(records[0].association)).toBe('/assets/anatomy/muscular/test.glb#runtime-hash')

  const groups = groupMuscularAssociations(records)
  expect(groups).toHaveLength(1)
  expect(groups[0].hash).toBe('runtime-hash')
  expect(groups[0].associations).toHaveLength(2)

  const withFallback = recordsFor(['trapezius'], 'different-runtime')
  delete (withFallback[0].association as MeshAssociation & { runtimeSha256?: string }).runtimeSha256
  expect(associationCacheKey(withFallback[0].association)).toBe('/assets/anatomy/muscular/test.glb#per-mesh-hash')
})

test('nodePath resolves a named GLB child and validation rejects a missing node', () => {
  const records = recordsFor(['pectoralis-major'])
  const model = new THREE.Group()
  const child = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial())
  child.name = 'pectoralis-major-left'
  model.add(child)

  expect(resolveMuscularMesh(model, records[0].association, records[0].structure)).toBe(child)
  const valid = validateMuscularModel(model, records)
  expect('message' in valid).toBe(false)
  if (!('message' in valid)) expect(valid.meshesBySourceMeshId.get(records[0].association.sourceMeshId)).toBe(child)

  const missing = recordsFor(['missing-muscle'])
  const invalid = validateMuscularModel(model, missing)
  expect('message' in invalid).toBe(true)
})

test('loader reads one GLB for two associations and reuses only successful responses', async () => {
  const records = recordsFor(['pectoralis-major', 'deltoid'])
  const bytes = triangleGlb(['pectoralis-major-left', 'deltoid-left'])
  let calls = 0
  const fetcher: MuscularFetch = async () => {
    calls += 1
    return responseFor(bytes)
  }

  const first = await loadMuscularAssets(new AbortController().signal, { fetch: fetcher, records })
  expect(first.status).toBe('ready')
  expect(calls).toBe(1)
  if (first.status === 'ready') {
    expect(first.modelsByCacheKey.size).toBe(1)
    expect(first.meshesBySourceMeshId.size).toBe(2)
    disposeMuscularAssetState(first)
  }

  const second = await loadMuscularAssets(new AbortController().signal, {
    fetch: async () => { throw new Error('unexpected network request') },
    records,
  })
  expect(second.status).toBe('ready')
  if (second.status === 'ready') disposeMuscularAssetState(second)
})

test('failed loads are not cached as success and remain retryable', async () => {
  const records = recordsFor(['pectoralis-major'])
  const failed = await loadMuscularAssets(new AbortController().signal, {
    fetch: async () => responseFor(new ArrayBuffer(8)),
    records,
  })
  expect(failed.status).toBe('error')
  expect(failed.status === 'error' && failed.message).toContain('valid binary glTF')
  expect(failed.status === 'error' && failed.message).toContain('test.glb')

  const retried = await loadMuscularAssets(new AbortController().signal, {
    fetch: async () => responseFor(triangleGlb(['pectoralis-major-left'])),
    records,
  })
  expect(retried.status).toBe('ready')
  if (retried.status === 'ready') disposeMuscularAssetState(retried)
})

test('viewer-owned parsed resources are disposed once', async () => {
  const records = recordsFor(['pectoralis-major', 'deltoid'])
  const state: MuscularAssetState = await loadMuscularAssets(new AbortController().signal, {
    fetch: async () => responseFor(triangleGlb(['pectoralis-major-left', 'deltoid-left'])),
    records,
  })
  expect(state.status).toBe('ready')
  if (state.status !== 'ready') return

  const mesh = state.meshesBySourceMeshId.get(records[0].association.sourceMeshId)
  expect(mesh).toBeDefined()
  const geometry = mesh!.geometry
  const material = mesh!.material as THREE.Material
  let geometryDisposals = 0
  let materialDisposals = 0
  const originalGeometryDispose = geometry.dispose.bind(geometry)
  const originalMaterialDispose = material.dispose.bind(material)
  geometry.dispose = () => { geometryDisposals += 1; originalGeometryDispose() }
  material.dispose = () => { materialDisposals += 1; originalMaterialDispose() }

  disposeMuscularAssetState(state)
  disposeMuscularAssetState(state)
  expect(geometryDisposals).toBe(1)
  expect(materialDisposals).toBe(1)
})

test('tendon accents default on only when a profile supplies them, and skeleton is not muscle', () => {
  expect(shouldShowTendonAccents(undefined, true, true)).toBe(true)
  expect(shouldShowTendonAccents(undefined, true, false)).toBe(false)
  expect(shouldShowTendonAccents(undefined, false, true)).toBe(false)
  expect(shouldShowTendonAccents(false, true, true)).toBe(false)
  expect(isMuscularStructure(muscleStructure('deltoid'))).toBe(true)
  expect(isMuscularStructure(skeletonStructure())).toBe(false)
})
