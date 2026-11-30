// Rebuild the M2 runtime muscular GLB and canonical manifest from the pinned Z-Anatomy FBX.
// This is an offline asset build: no web server or viewer port is used.
//
// Usage:
//   npm run build:muscular-assets
//   M2_MUSCLE_SOURCE_FBX=/path/to/MuscularSystem100.fbx npm run build:muscular-assets

import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceUrl = 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx'
const sourceSha256 = '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279'
const sourceBytes = 37343180
const retrieved = '2026-11-25'
const defaultSourcePath = path.join(os.tmpdir(), 'opencode', 'bot2-source', 'MuscularSystem100.fbx')

const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const runtimePath = path.join(assetDir, 'muscular.glb')
const manifestPath = path.join(assetDir, 'manifest.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')

const licenseId = 'z-anatomy-cc-by-sa-4.0'
const runtimeUrl = '/assets/anatomy/muscular/muscular.glb'
const credit = [
  'Derived from Z-Anatomy MuscularSystem100 (PC-Version), created by Lluís Vinent Juanico and contributors,',
  'licensed CC BY-SA 4.0. Upstream also requires attribution to BodyParts3D - The Database Center for Life Science -',
  'CC-BY-SA 2.1 Japan. Bot2 combined per-side source components into one parent muscle mesh per Bot1 ID,',
  'baked a uniform transform into BodyParts3D skeleton coordinates, and assigned viewer-neutral material.',
  'No proprietary ASTRAL CHAIN geometry is included.',
].join(' ')

// Source node names are provenance only. They are never registered as selectable subdivisions:
// Bot1 publishes 26 parent IDs and no subdivision IDs at this foundation.
const muscles = [
  {
    group: 'pectoralis-major',
    nodes: (side) => [
      `Clavicular_head_of_pectoralis_major_muscle${side}`,
      `Sternocostal_head_of_pectoralis_major_muscle${side}`,
      `(Abdominal_part_of_pectoralis_major_muscle)${side}`,
    ],
  },
  { group: 'latissimus-dorsi', nodes: (side) => [`Latissimus_dorsi_muscle${side}`] },
  {
    group: 'deltoid',
    nodes: (side) => [
      `Acromial_part_of_deltoid_muscle${side}`,
      `Clavicular_part_of_deltoid_muscle${side}`,
      `Scapular_spinal_part_of_deltoid_muscle${side}`,
    ],
  },
  {
    group: 'trapezius',
    nodes: (side) => [
      `Ascending_part_of_trapezius_muscle${side}`,
      `Descending_part_of_trapezius_muscle${side}`,
      `Transverse_part_of_trapezius_muscle${side}`,
    ],
  },
  { group: 'supraspinatus', nodes: (side) => [`Supraspinatus_muscle${side}`] },
  { group: 'infraspinatus', nodes: (side) => [`Infraspinatus_muscle${side}`] },
  { group: 'teres-minor', nodes: (side) => [`Teres_minor_muscle${side}`] },
  { group: 'subscapularis', nodes: (side) => [`Subscapularis_muscle${side}`] },
  { group: 'serratus-anterior', nodes: (side) => [`Serratus_anterior_muscle${side}`] },
  {
    group: 'biceps-brachii',
    nodes: (side) => [
      `Long_head_of_biceps_brachii${side}`,
      `Short_head_of_biceps_brachii${side}`,
    ],
  },
  {
    group: 'triceps-brachii',
    nodes: (side) => [
      `Long_head_of_triceps_brachii${side}`,
      `Medial_head_of_triceps_brachii${side}`,
      `Lateral_head_of_triceps_brachii${side}`,
    ],
  },
  { group: 'rectus-abdominis', nodes: (side) => [`Rectus_abdominis_muscle${side}`] },
  { group: 'external-oblique', nodes: (side) => [`External_abdominal_oblique_muscle${side}`] },
]

const sides = [
  { side: 'left', suffix: 'l' },
  { side: 'right', suffix: 'r' },
]

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

function asArrayBuffer(buffer) {
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
}

function meshWorldBounds(root) {
  root.updateMatrixWorld(true)
  const bounds = new THREE.Box3()
  root.traverse((object) => {
    if (!object.isMesh) return
    if (!object.geometry.boundingBox) object.geometry.computeBoundingBox()
    if (object.geometry.boundingBox) bounds.union(object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld))
  })
  if (bounds.isEmpty()) throw new Error('Cannot compute bounds: no meshes found.')
  return bounds
}

async function readSource() {
  const source = process.env.M2_MUSCLE_SOURCE_FBX ?? defaultSourcePath
  if (!existsSync(source)) {
    await fs.mkdir(path.dirname(source), { recursive: true })
    const response = await fetch(sourceUrl)
    if (!response.ok) throw new Error(`Source download failed: HTTP ${response.status}`)
    await fs.writeFile(source, Buffer.from(await response.arrayBuffer()))
  }
  const buffer = await fs.readFile(source)
  if (buffer.byteLength !== sourceBytes) {
    throw new Error(`Unexpected source size ${buffer.byteLength}; expected ${sourceBytes}.`)
  }
  const digest = sha256(buffer)
  if (digest !== sourceSha256) throw new Error(`Unexpected source SHA-256 ${digest}; expected ${sourceSha256}.`)
  return buffer
}

function parseFbx(buffer) {
  // FBXLoader only needs these browser globals for embedded-media fallbacks; this source has none.
  globalThis.window ??= { URL: { createObjectURL: () => '' }, innerWidth: 1, innerHeight: 1 }
  globalThis.Blob ??= class Blob {}
  return new FBXLoader().parse(asArrayBuffer(buffer), '')
}

async function readSkeleton() {
  const buffer = await fs.readFile(skeletonPath)
  const gltf = await new GLTFLoader().parseAsync(asArrayBuffer(buffer), '')
  return meshWorldBounds(gltf.scene)
}

async function exportGlb(scene) {
  // GLTFExporter's binary path uses FileReader for the final Blob; Node 26 provides Blob but not FileReader.
  globalThis.FileReader ??= class FileReader {
    result = null
    onloadend = null
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((arrayBuffer) => {
        this.result = arrayBuffer
        this.onloadend?.()
      })
    }
  }
  const exporter = new GLTFExporter()
  const arrayBuffer = await exporter.parseAsync(scene, { binary: true, onlyVisible: true })
  return Buffer.from(arrayBuffer)
}

async function main() {
  const sourceBuffer = await readSource()
  const sourceScene = parseFbx(sourceBuffer)
  sourceScene.updateMatrixWorld(true)

  const sourceBounds = meshWorldBounds(sourceScene)
  const skeletonBounds = await readSkeleton()
  const scale = skeletonBounds.getSize(new THREE.Vector3()).y / sourceBounds.getSize(new THREE.Vector3()).y
  const sourceCenter = sourceBounds.getCenter(new THREE.Vector3())
  const targetCenter = skeletonBounds.getCenter(new THREE.Vector3())
  const alignment = new THREE.Matrix4()
    .makeTranslation(targetCenter.x, targetCenter.y, targetCenter.z)
    .multiply(new THREE.Matrix4().makeScale(scale, scale, scale))
    .multiply(new THREE.Matrix4().makeTranslation(-sourceCenter.x, -sourceCenter.y, -sourceCenter.z))

  const meshesByName = new Map()
  sourceScene.traverse((object) => {
    if (object.isMesh && !meshesByName.has(object.name)) meshesByName.set(object.name, object)
  })

  const root = new THREE.Group()
  root.name = 'muscular-system'
  const material = new THREE.MeshStandardMaterial({
    name: 'muscular-neutral',
    color: 0x9b4545,
    roughness: 0.88,
    metalness: 0,
  })

  const meshes = []
  for (const muscle of muscles) {
    for (const { side, suffix } of sides) {
      const structureId = `anatomy:muscle:${muscle.group}:${side}`
      // Hyphens survive GLTFLoader's PropertyBinding name sanitization; colons do not.
      const nodeName = `${muscle.group}-${side}`
      const sourceNodes = muscle.nodes(suffix)
      const geometries = []
      for (const sourceName of sourceNodes) {
        const sourceMesh = meshesByName.get(sourceName)
        if (!sourceMesh) throw new Error(`Missing source mesh "${sourceName}" for ${structureId}.`)
        if (sourceMesh.isSkinnedMesh) throw new Error(`Unexpected skinned source mesh "${sourceName}".`)
        const geometry = sourceMesh.geometry.clone()
        geometry.clearGroups()
        geometry.applyMatrix4(sourceMesh.matrixWorld)
        geometry.applyMatrix4(alignment)
        geometries.push(geometry)
      }
      const merged = mergeGeometries(geometries, false)
      if (!merged) throw new Error(`Failed to merge source meshes for ${structureId}.`)
      merged.computeBoundingBox()
      merged.computeBoundingSphere()
      const positions = merged.getAttribute('position')
      const normals = merged.getAttribute('normal')
      if (!positions || positions.count < 3) throw new Error(`No geometry for ${structureId}.`)
      if (!normals || normals.count !== positions.count) throw new Error(`Missing normals for ${structureId}.`)
      for (let i = 0; i < positions.count; i += 1) {
        if (![positions.getX(i), positions.getY(i), positions.getZ(i)].every(Number.isFinite)) {
          throw new Error(`Non-finite position in ${structureId}.`)
        }
      }
      const mesh = new THREE.Mesh(merged, material)
      mesh.name = nodeName
      root.add(mesh)
      meshes.push({
        assetId: `m2-muscular:${muscle.group}:${side}`,
        structureId,
        sourceMeshId: `z-anatomy:muscular:${muscle.group}:${side}`,
        nodePath: nodeName,
        format: 'glb',
        url: runtimeUrl,
        laterality: side,
        triangles: positions.count / 3,
        licenseId,
        sourceNodes,
      })
    }
  }

  if (meshes.length !== 26) throw new Error(`Expected 26 runtime meshes, produced ${meshes.length}.`)

  const runtime = await exportGlb(root)
  const runtimeDigest = sha256(runtime)
  await fs.mkdir(assetDir, { recursive: true })
  await fs.writeFile(runtimePath, runtime)

  const manifest = {
    dataset: 'Z-Anatomy MuscularSystem100 (PC-Version)',
    version: `source-blob-2477e1b6caf97d7174762b5eec6cf1c80db64eed; Bot2 runtime 1.0.0`,
    retrieved,
    license: 'CC-BY-SA-4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    credit,
    readiness: 'runtime-ready',
    coverage: { required: 26, available: 26, planned: 0 },
    source: {
      url: sourceUrl,
      sha256: sourceSha256,
      bytes: sourceBytes,
      licenseFile: 'UPSTREAM-LICENSE.txt',
      licenseFileSha256: 'af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693',
      licenseFileUrl: 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/License.txt',
    },
    alignment: {
      method: 'uniform-center-scale from full FBX mesh bounds to BodyParts3D skeleton bounds',
      scale,
      sourceCenter: sourceCenter.toArray(),
      targetCenter: targetCenter.toArray(),
      bakedIntoVertexPositions: true,
    },
    runtime: { bytes: runtime.byteLength, sha256: runtimeDigest },
    meshes: meshes.map(({ sourceNodes, ...entry }) => ({ ...entry, sha256: runtimeDigest })),
  }
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

  // Keep the component mapping in a committed side artifact for provenance review.
  const mappingPath = path.join(assetDir, 'component-nodes.json')
  const mapping = Object.fromEntries(
    meshes.map((entry) => [
      entry.sourceMeshId,
      {
        structureId: entry.structureId,
        nodePath: entry.nodePath,
        sourceNodes: entry.sourceNodes,
        selectableSubdivision: false,
      },
    ]),
  )
  await fs.writeFile(mappingPath, `${JSON.stringify(mapping, null, 2)}\n`)

  console.log(`Wrote ${path.relative(repoRoot, runtimePath)} (${runtime.byteLength} bytes, sha256 ${runtimeDigest})`)
  console.log(`Wrote ${path.relative(repoRoot, manifestPath)} with ${meshes.length} mesh entries`)
  console.log(`Alignment scale ${scale.toFixed(9)}, source center ${sourceCenter.toArray().join(',')}`)
}

await main()
