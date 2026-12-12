import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'

import { expect, test } from '@playwright/test'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const repoRoot = path.resolve(process.cwd())
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const glbPath = path.join(assetDir, 'head-neck-batch-1.glb')
const manifestPath = path.join(assetDir, 'head-neck-batch-1.manifest.json')

async function resolveFirstExisting(candidates: string[]): Promise<string | undefined> {
  for (const candidate of candidates) {
    try {
      await fs.access(candidate)
      return candidate
    } catch {
      // continue
    }
  }
  return undefined
}

const sharedRootCandidates = [
  process.env.AN_ATOMIZED_HEAD_NECK_SHARED_ROOT,
  path.join(repoRoot, 'docs', 'm3', 'integration', 'head-neck-continuation'),
].filter((value): value is string => Boolean(value))
const inventoryCandidates = [
  process.env.AN_ATOMIZED_ZANATOMY_FBX_INVENTORY,
  path.join(repoRoot, 'scripts', 'zanatomy-fbx-inventory.json'),
].filter((value): value is string => Boolean(value))

const sharedRoot = await resolveFirstExisting(sharedRootCandidates)
const assignmentsPath = sharedRoot ? path.join(sharedRoot, 'head-neck-assignments.json') : undefined
const inventoryPath = await resolveFirstExisting(inventoryCandidates)

const sha256 = (value: Uint8Array | Buffer) => createHash('sha256').update(value).digest('hex')
const asArrayBuffer = (buffer: Buffer) => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer

type ManifestMesh = {
  assetId: string
  structureId: string
  sourceMeshId: string
  sourceNodeName: string
  sourceNodePath: string
  nodePath: string
  url: string
  sha256: string
  licenseId: string
  triangles: number
  laterality: 'left' | 'right'
  alignmentMethod: string
  runtimeGeometrySha256: string
}

type Manifest = {
  assetId: string
  runtime: { url: string; bytes: number; sha256: string }
  alignment: { method: string; bakedIntoVertexPositions: boolean }
  coverage: { requiredTargets: number; acceptedIds: string[]; remainingIds: string[] }
  validation: {
    expectedMeshes: number
    expectedTriangles: number
    priorCandidatePackOverlap: Array<{ packId: string; overlapCount: number; overlapIds: string[] }>
  }
  deficiencies: Array<{ reason: string; ids: string[] }>
  meshes: ManifestMesh[]
}

async function readJson<T>(filePath: string): Promise<T> {
  return JSON.parse(await fs.readFile(filePath, 'utf8')) as T
}

test('head-neck batch 1 publishes exactly the accepted and deficient Bot2 IDs', async () => {
  if (!assignmentsPath) throw new Error('Nonportable fixture missing: head-neck-assignments.json not found; set AN_ATOMIZED_HEAD_NECK_SHARED_ROOT or provide docs/m3/integration/head-neck-continuation/head-neck-assignments.json')
  const assignments = await readJson<{ workers: { bot2: { targetIds: string[] } } }>(assignmentsPath!)
  const manifest = await readJson<Manifest>(manifestPath)
  const targets = assignments.workers.bot2.targetIds
  const accepted = manifest.coverage.acceptedIds
  const remaining = manifest.coverage.remainingIds

  expect(targets).toHaveLength(113)
  expect(accepted).toHaveLength(34)
  expect(remaining).toHaveLength(79)
  expect(new Set(accepted).size).toBe(accepted.length)
  expect(new Set(remaining).size).toBe(remaining.length)
  expect([...accepted, ...remaining].sort()).toEqual([...targets].sort())
  expect(accepted).not.toContain('anatomy:muscle:transverse-arytenoid:left')
  expect(accepted).not.toContain('anatomy:muscle:transverse-arytenoid:right')
  expect(manifest.coverage.requiredTargets).toBe(113)
  expect(manifest.deficiencies.flatMap((group) => group.ids).sort()).toEqual([...remaining].sort())
})

test('head-neck batch 1 manifest records exact provenance for every mesh', async () => {
  const manifest = await readJson<Manifest>(manifestPath)
  const accepted = manifest.coverage.acceptedIds
  const glb = await fs.readFile(glbPath)
  expect(sha256(glb)).toBe(manifest.runtime.sha256)
  expect(glb.byteLength).toBe(manifest.runtime.bytes)
  expect(manifest.runtime.url).toBe('/assets/anatomy/muscular/head-neck-batch-1.glb')
  expect(manifest.assetId).toBe('bot2-head-neck-batch-1')
  expect(manifest.alignment.bakedIntoVertexPositions).toBe(true)
  expect(manifest.alignment.method).toMatch(/^uniform-center-scale/)

  expect(manifest.meshes).toHaveLength(34)
  expect(manifest.validation.expectedMeshes).toBe(34)
  expect(manifest.meshes.reduce((sum, mesh) => sum + mesh.triangles, 0)).toBe(manifest.validation.expectedTriangles)
  expect(manifest.validation.acceptedM2SourceOverlap).toEqual([])
  const overlap = manifest.validation.priorCandidatePackOverlap
  expect(overlap.map((entry) => entry.packId).sort()).toEqual(['m3-head-neck-batch1', 'suboccipital-posterior-neck'])
  expect(overlap.find((entry) => entry.packId === 'm3-head-neck-batch1')?.overlapCount).toBe(22)
  expect(overlap.find((entry) => entry.packId === 'suboccipital-posterior-neck')?.overlapCount).toBe(14)
  for (const entry of overlap) {
    expect(entry.overlapIds.length).toBe(entry.overlapCount)
    for (const id of entry.overlapIds) expect(accepted).toContain(id)
  }

  for (const mesh of manifest.meshes) {
    expect(mesh.assetId).toMatch(/^bot2-head-neck-batch1:/)
    expect(mesh.structureId).toMatch(/^anatomy:muscle:/)
    expect(mesh.sourceMeshId).toMatch(/^z-anatomy:muscular:/)
    expect(mesh.sourceNodePath.endsWith(`/${mesh.sourceNodeName}`)).toBe(true)
    expect(mesh.nodePath).toBe(`${mesh.structureId.replace('anatomy:muscle:', '').replaceAll(':', '--')}`)
    expect(mesh.url).toBe(manifest.runtime.url)
    expect(mesh.sha256).toBe(manifest.runtime.sha256)
    expect(mesh.licenseId).toBe('z-anatomy-cc-by-sa-4.0')
    expect(mesh.alignmentMethod).toBe(manifest.alignment.method)
    expect(mesh.triangles).toBeGreaterThan(0)
    expect(['left', 'right']).toContain(mesh.laterality)
  }
})

test('head-neck batch 1 source paths match the pinned FBX inventory', async () => {
  if (!inventoryPath) throw new Error('Nonportable fixture missing: zanatomy-fbx-inventory.json not found; set AN_ATOMIZED_ZANATOMY_FBX_INVENTORY or provide scripts/zanatomy-fbx-inventory.json')
  const manifest = await readJson<Manifest>(manifestPath)
  const inventory = await readJson<{ source: { sha256: string }; nodes: Array<{ nodePath: string; name: string; triangles: number }> }>(inventoryPath!)
  expect(inventory.source.sha256).toBe('4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279')

  const sourceByPath = new Map(inventory.nodes.map((node) => [node.nodePath, node]))
  for (const mesh of manifest.meshes) {
    const source = sourceByPath.get(mesh.sourceNodePath)
    expect(source).toBeDefined()
    expect(source?.name).toBe(mesh.sourceNodeName)
    expect(source?.triangles).toBe(mesh.triangles)
  }
})

test('shipped GLB has one independently selectable mesh per accepted ID', async () => {
  const manifest = await readJson<Manifest>(manifestPath)
  const glb = await fs.readFile(glbPath)
  const gltf = await new GLTFLoader().parseAsync(asArrayBuffer(glb), '')
  const meshes = new Map<string, { triangles: number }>()
  gltf.scene.traverse((object) => {
    const mesh = object as { isMesh?: boolean; name: string; geometry: { getAttribute(name: string): { count: number } | undefined; getIndex(): { count: number } | null } }
    if (!mesh.isMesh) return
    const positions = mesh.geometry.getAttribute('position')
    const index = mesh.geometry.getIndex()
    meshes.set(mesh.name, { triangles: (index?.count ?? positions?.count ?? 0) / 3 })
  })

  expect(meshes.size).toBe(34)
  for (const entry of manifest.meshes) {
    expect(meshes.has(entry.nodePath)).toBe(true)
    expect(meshes.get(entry.nodePath)?.triangles).toBe(entry.triangles)
  }
})

test('head-neck batch 1 does not reuse accepted M2 source meshes', async () => {
  const manifest = await readJson<Manifest>(manifestPath)
  const accepted = await readJson<{ meshes: Array<{ sourceNodes?: string[]; sourceNode?: string }> }>(
    path.join(assetDir, 'manifest.json'),
  )
  const acceptedSourceNames = new Set<string>()
  for (const entry of accepted.meshes) {
    for (const name of entry.sourceNodes ?? []) acceptedSourceNames.add(name)
    if (entry.sourceNode) acceptedSourceNames.add(entry.sourceNode)
  }
  for (const mesh of manifest.meshes) {
    expect(acceptedSourceNames.has(mesh.sourceNodeName)).toBe(false)
  }
})
