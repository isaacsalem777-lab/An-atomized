import { expect, test } from '@playwright/test'
import {
  associationCacheKey,
  clearMuscularAssetCache,
  configureMuscularAssetCache,
  disposeMuscularAssetState,
  filterMuscularRecordsByRegions,
  hasCachedMuscularResponse,
  loadMuscularAssets,
  muscularCacheStats,
  planMuscularAssetGroups,
  type MuscularFetch,
} from '../src/components/muscularViewer'
import {
  createAnatomyId,
  type AnatomyId,
  type AnatomyStructure,
  type MeshAssociation,
  type MeshAssociationRecord,
} from '../src/data/anatomy'

type Deferred<T> = {
  readonly promise: Promise<T>
  readonly resolve: (value: T) => void
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((next) => { resolve = next })
  return { promise, resolve }
}

function structure(slug: string, region: string): AnatomyStructure {
  return {
    id: createAnatomyId(`anatomy:muscle:${slug}:left`) as AnatomyId,
    name: `${slug} left`,
    system: 'Muscular',
    region,
    laterality: 'left',
    meshAssociations: [],
    selectable: true,
  } as AnatomyStructure
}

function association(slug: string, url: string, hash: string): MeshAssociation {
  return {
    id: `bot9-test:${slug}:left`,
    source: 'Bot9 test manifest',
    sourceMeshId: `z-anatomy:muscular:${slug}:left`,
    format: 'glb',
    url,
    nodePath: `${slug}-left`,
    sha256: 'per-mesh-hash',
    runtimeSha256: hash,
  } as MeshAssociation
}

function record(slug: string, region: string, url: string, hash = `hash-${slug}`): MeshAssociationRecord {
  return { structure: structure(slug, region), association: association(slug, url, hash) }
}

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer
}

/** Minimal valid GLB with one shared triangle and one named node per slug. */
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
  const padded = Buffer.alloc(paddedLength, 0x20)
  json.copy(padded)
  const glb = Buffer.alloc(12 + 8 + paddedLength)
  glb.writeUInt32LE(0x46546c67, 0)
  glb.writeUInt32LE(2, 4)
  glb.writeUInt32LE(glb.length, 8)
  glb.writeUInt32LE(paddedLength, 12)
  glb.writeUInt32LE(0x4e4f534a, 16)
  padded.copy(glb, 20)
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

test.beforeEach(() => {
  clearMuscularAssetCache()
  configureMuscularAssetCache({ maxCachedBytes: Number.POSITIVE_INFINITY })
})

test('region planning selects fewer URL+hash groups, leaves the default path unchanged', () => {
  const records = [
    record('pectoralis-major', 'Thorax', '/thoracic.glb'),
    record('deltoid', 'Shoulder', '/shoulder.glb'),
    record('sternocleidomastoid', 'Anterior neck', '/neck.glb'),
  ]

  expect(filterMuscularRecordsByRegions(records, undefined)).toHaveLength(3)
  expect(filterMuscularRecordsByRegions(records, [])).toHaveLength(0)
  expect(filterMuscularRecordsByRegions(records, ['Thorax']).map(({ structure }) => structure.region))
    .toEqual(['Thorax'])

  const plan = planMuscularAssetGroups(records, ['Thorax'])
  expect(plan.regions).toEqual(['Thorax'])
  expect(plan.records).toBe(1)
  expect(plan.groups).toHaveLength(1)
  expect(plan.groups[0].url).toBe('/thoracic.glb')
  expect(plan.groups[0].regions).toEqual(['Thorax'])
  expect(plan.groups[0].structureIds).toHaveLength(1)

  const all = planMuscularAssetGroups(records)
  expect(all.regions).toBeNull()
  expect(all.groups).toHaveLength(3)
})

test('region-filtered loading fetches only selected bundles and exposes only selected meshes', async () => {
  const records = [
    record('pectoralis-major', 'Thorax', '/thoracic.glb'),
    record('sternocleidomastoid', 'Anterior neck', '/neck.glb'),
  ]
  const urls: string[] = []
  const bytesByUrl = new Map([
    ['/thoracic.glb', triangleGlb(['pectoralis-major-left'])],
    ['/neck.glb', triangleGlb(['sternocleidomastoid-left'])],
  ])
  const fetcher: MuscularFetch = async (url) => {
    urls.push(url)
    return responseFor(bytesByUrl.get(url)!)
  }

  const state = await loadMuscularAssets(new AbortController().signal, {
    records,
    regions: ['Thorax'],
    fetch: fetcher,
  })

  expect(urls).toEqual(['/thoracic.glb'])
  expect(state.status).toBe('ready')
  if (state.status === 'ready') {
    expect(state.modelsByCacheKey.size).toBe(1)
    expect([...state.meshesBySourceMeshId.keys()]).toEqual(['z-anatomy:muscular:pectoralis-major:left'])
    disposeMuscularAssetState(state)
  }
})

test('concurrent callers share one in-flight GLB fetch and one caller abort does not cancel the other', async () => {
  const records = [record('pectoralis-major', 'Thorax', '/shared.glb', 'shared-hash')]
  const gate = deferred<ArrayBuffer>()
  let calls = 0
  let observedSignal: AbortSignal | undefined
  const fetcher: MuscularFetch = async (_url, init) => {
    calls += 1
    observedSignal = init.signal
    return responseFor(await gate.promise)
  }

  const firstController = new AbortController()
  const first = loadMuscularAssets(firstController.signal, { records, fetch: fetcher })
  const second = loadMuscularAssets(new AbortController().signal, { records, fetch: fetcher })
  expect(calls).toBe(1)

  firstController.abort()
  await expect(first).resolves.toEqual({ status: 'error', message: 'Muscular geometry loading was cancelled.' })
  expect(observedSignal?.aborted).toBe(false)

  gate.resolve(triangleGlb(['pectoralis-major-left']))
  const result = await second
  expect(calls).toBe(1)
  expect(result.status).toBe('ready')
  if (result.status === 'ready') disposeMuscularAssetState(result)
})

test('immediate remount starts a fresh fetch when the last consumer aborts', async () => {
  const records = [record('masseter', 'Head', '/head.glb')]
  const firstRequest = deferred<ArrayBuffer>()
  const requests: AbortSignal[] = []
  const validBytes = triangleGlb(['masseter-left'])
  const fetcher: MuscularFetch = async (_url, init) => {
    requests.push(init.signal as AbortSignal)
    return responseFor(requests.length === 1 ? await firstRequest.promise : validBytes)
  }
  const controller = new AbortController()
  const first = loadMuscularAssets(controller.signal, { records, fetch: fetcher })
  controller.abort()
  const replacement = loadMuscularAssets(new AbortController().signal, { records, fetch: fetcher })
  firstRequest.resolve(new ArrayBuffer(0))

  expect(requests).toHaveLength(2)
  expect(requests[0].aborted).toBe(true)
  expect((await first).status).toBe('error')
  const state = await replacement
  expect(state.status).toBe('ready')
  disposeMuscularAssetState(state)
})

test('bounded response cache evicts oldest-used bytes and refuses oversized entries', async () => {
  const firstRecord = record('pectoralis-major', 'Thorax', '/thoracic.glb')
  const secondRecord = record('deltoid', 'Shoulder', '/shoulder.glb')
  const bytesByUrl = new Map([
    ['/thoracic.glb', triangleGlb(['pectoralis-major-left'])],
    ['/shoulder.glb', triangleGlb(['deltoid-left'])],
  ])
  const fetcher: MuscularFetch = async (url) => responseFor(bytesByUrl.get(url)!)
  const cap = Math.max(...[...bytesByUrl.values()].map((bytes) => bytes.byteLength))

  const first = await loadMuscularAssets(new AbortController().signal, {
    records: [firstRecord],
    fetch: fetcher,
    maxCachedBytes: cap,
  })
  expect(hasCachedMuscularResponse(associationCacheKey(firstRecord.association))).toBe(true)

  const second = await loadMuscularAssets(new AbortController().signal, {
    records: [secondRecord],
    fetch: fetcher,
    maxCachedBytes: cap,
  })
  expect(hasCachedMuscularResponse(associationCacheKey(firstRecord.association))).toBe(false)
  expect(hasCachedMuscularResponse(associationCacheKey(secondRecord.association))).toBe(true)
  expect(muscularCacheStats().bytes).toBeLessThanOrEqual(cap)
  if (first.status === 'ready') disposeMuscularAssetState(first)
  if (second.status === 'ready') disposeMuscularAssetState(second)

  const oversized = record('latissimus-dorsi', 'Back', '/oversized.glb', 'oversized-hash')
  const largeBytes = new ArrayBuffer(cap + 64)
  new DataView(largeBytes).setUint32(0, 0x46546c67, true)
  await loadMuscularAssets(new AbortController().signal, {
    records: [oversized],
    fetch: async () => responseFor(largeBytes),
    maxCachedBytes: cap,
  })
  expect(hasCachedMuscularResponse(associationCacheKey(oversized.association))).toBe(false)
})

test('maxConcurrentGroups 1 stays sequential and 2 starts two fetches before either resolves', async () => {
  const records = [
    record('pectoralis-major', 'Thorax', '/thoracic.glb'),
    record('deltoid', 'Shoulder', '/shoulder.glb'),
  ]

  let calls = 0
  let gates = [deferred<ArrayBuffer>(), deferred<ArrayBuffer>()]
  const countFetcher: MuscularFetch = async () => {
    const index = calls
    calls += 1
    return responseFor(await gates[index].promise)
  }
  const sequential = loadMuscularAssets(new AbortController().signal, { records, fetch: countFetcher })
  expect(calls).toBe(1)
  gates[0].resolve(triangleGlb(['pectoralis-major-left']))
  for (let attempt = 0; attempt < 20 && calls < 2; attempt += 1) {
    await new Promise<void>((resolve) => setTimeout(resolve, 0))
  }
  expect(calls).toBe(2)
  gates[1].resolve(triangleGlb(['deltoid-left']))
  const sequentialResult = await sequential
  if (sequentialResult.status === 'ready') disposeMuscularAssetState(sequentialResult)

  clearMuscularAssetCache()
  calls = 0
  gates = [deferred<ArrayBuffer>(), deferred<ArrayBuffer>()]
  const parallel = loadMuscularAssets(new AbortController().signal, {
    records,
    fetch: countFetcher,
    maxConcurrentGroups: 2,
  })
  expect(calls).toBe(2)
  gates[0].resolve(triangleGlb(['pectoralis-major-left']))
  gates[1].resolve(triangleGlb(['deltoid-left']))
  const parallelResult = await parallel
  expect(parallelResult.status).toBe('ready')
  if (parallelResult.status === 'ready') disposeMuscularAssetState(parallelResult)
})
