import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'
const vite = await createServer({
  configFile: false, logLevel: 'silent', appType: 'custom',
  server: { middlewareMode: true, watch: null },
})

try {
  const {
    getMuscularAssociationRecords, loadMuscularAssets, clearMuscularAssetCache, disposeMuscularAssetState,
  } = await vite.ssrLoadModule('/src/components/muscularViewer.ts')
  const { muscularProgressLessons } = await vite.ssrLoadModule('/src/components/muscularCurriculumSource.ts')
  const allRecords = getMuscularAssociationRecords()
  const arrayBuffers = new Map()
  const inputBuffers = new WeakSet()
  const response = (bytes) => new Response(bytes, { status: 200, headers: { 'content-type': 'model/gltf-binary' } })
  const cachedBytes = async url => {
    if (!arrayBuffers.has(url)) {
      const data = await readFile('public' + url)
      const bytes = Uint8Array.from(data).buffer
      inputBuffers.add(bytes)
      arrayBuffers.set(url, bytes)
    }
    return arrayBuffers.get(url)
  }
  const countedFetch = async (url) => ({
    ok: true,
    headers: new Headers({ 'content-type': 'model/gltf-binary' }),
    arrayBuffer: () => cachedBytes(url),
  })

  const records = allRecords.filter(({ association }) => association.url.endsWith('/arm-flexors.glb'))
  const corrupted = Buffer.alloc(12)
  corrupted.writeUInt32LE(0x46546c67)
  corrupted.writeUInt32LE(1, 4)
  corrupted.writeUInt32LE(corrupted.byteLength, 8)
  const correct = await cachedBytes(records[0].association.url)
  const wrongBundle = await cachedBytes('/assets/anatomy/muscular/upper-arm-heads.glb')
  const changedPosition = correct.slice(0)
  const glb = new DataView(changedPosition)
  const jsonLength = glb.getUint32(12, true)
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(changedPosition, 20, jsonLength)))
  const position = json.accessors[json.meshes[0].primitives[0].attributes.POSITION]
  assert.equal(position.componentType, 5126)
  const offset = 28 + jsonLength + (json.bufferViews[position.bufferView].byteOffset ?? 0) + (position.byteOffset ?? 0)
  glb.setFloat32(offset, glb.getFloat32(offset, true) + .0001, true)

  const legacyRecords = records.map(record => ({
    ...record,
    association: { ...record.association, runtimeSha256: undefined },
  }))
  const legacyChanged = await loadMuscularAssets(new AbortController().signal, {
    records: legacyRecords, fetch: async () => response(changedPosition),
  })
  assert.equal(legacyChanged.status, 'ready', 'the mutated GLB still resolves all catalog meshes')
  disposeMuscularAssetState(legacyChanged)
  clearMuscularAssetCache()

  const retries = []
  const cases = [
    ['malformed GLB', corrupted, legacyRecords],
    ['missing catalog meshes', wrongBundle, legacyRecords],
    ['valid GLB with changed geometry', changedPosition, records],
  ]
  for (const [problem, rejected, requestedRecords] of cases) {
    let fetches = 0
    const fetch = async () => response(++fetches === 1 ? rejected : correct)
    const first = await loadMuscularAssets(new AbortController().signal, { records: requestedRecords, fetch })
    const second = await loadMuscularAssets(new AbortController().signal, { records: requestedRecords, fetch })
    assert.equal(first.status, 'error')
    if (rejected === changedPosition) assert.match(first.message, /SHA-256/)
    if (second.status === 'ready') disposeMuscularAssetState(second)
    clearMuscularAssetCache()
    retries.push({ problem, first: first.status, second: second.status, fetches })
  }

  const measured = []
  for (const id of ['arm', 'head-neck-identification']) {
    const ids = new Set(muscularProgressLessons.find(lesson => lesson.id === id).ids)
    const records = allRecords.filter(({ structure }) => ids.has(structure.id))
    let copiedInputBytes = 0
    const originalSlice = ArrayBuffer.prototype.slice
    ArrayBuffer.prototype.slice = function (begin, end) {
      if (inputBuffers.has(this) && begin === 0 && (end === undefined || end === this.byteLength)) {
        copiedInputBytes += this.byteLength
      }
      return originalSlice.call(this, begin, end)
    }
    try {
      const state = await loadMuscularAssets(new AbortController().signal,
        { records, fetch: countedFetch, maxConcurrentGroups: 2 })
      assert.equal(state.status, 'ready')
      disposeMuscularAssetState(state)
      measured.push({ id, copiedInputBytes, meshes: state.meshesBySourceMeshId.size })
    } finally {
      ArrayBuffer.prototype.slice = originalSlice
      clearMuscularAssetCache()
    }
  }
  console.log(JSON.stringify({ retries, measured }, null, 2))
  if (!process.argv.includes('--measure-only')) {
    for (const { problem, second, fetches } of retries) {
      assert.equal(second, 'ready', problem)
      assert.equal(fetches, 2, problem)
    }
    assert(measured.every(row => row.copiedInputBytes === 0))
  }
} finally {
  await vite.close()
}
