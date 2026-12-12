// Rebuild a runtime muscular bundle and its manifest from the pinned Z-Anatomy FBX.
// This is an offline asset build: no web server or viewer port is used.
//
// Usage:
//   npm run build:muscular-assets
//   M2_MUSCLE_SOURCE_FBX=/path/to/MuscularSystem100.fbx npm run build:muscular-assets
//   npm run build:muscular-assets -- --upper-arm-heads
//   npm run build:muscular-assets -- --pectoralis-parts
//   npm run build:muscular-assets -- --shoulder-back-parts
//   npm run build:muscular-assets -- --gastrocnemius
//   npm run build:muscular-assets -- --lower-leg-muscles
//   npm run build:muscular-assets -- --jaw-muscles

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
import { subdivisionBundles } from './muscular-subdivision-bundles.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceUrl = 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx'
const sourceSha256 = '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279'
const sourceBytes = 37343180
const retrieved = '2026-11-25'
const sourceCache = path.join(os.tmpdir(), 'an-atomized-m2-research', 'MuscularSystem100.fbx')
const defaultSourcePath = existsSync(sourceCache)
  ? sourceCache
  : path.join(os.tmpdir(), 'opencode', 'bot2-source', 'MuscularSystem100.fbx')

const args = process.argv.slice(2)
const subdivisionBundle = subdivisionBundles.find(({ name }) => args[0] === `--${name}`)
if (args.length > 1 || (args.length === 1 && !subdivisionBundle)) {
  throw new Error(`Expected no flags or one of: ${subdivisionBundles.map(({ name }) => `--${name}`).join(', ')}`)
}
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const runtimeFilename = `${subdivisionBundle?.name ?? 'muscular'}.glb`
const runtimePath = path.join(assetDir, runtimeFilename)
const manifestPath = path.join(assetDir, subdivisionBundle ? `${subdivisionBundle.name}.manifest.json` : 'manifest.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')

const licenseId = 'z-anatomy-cc-by-sa-4.0'
const runtimeUrl = `/assets/anatomy/muscular/${runtimeFilename}`
const credit = [
  'Derived from Z-Anatomy MuscularSystem100 (PC-Version), created by Lluís Vinent Juanico and contributors,',
  'licensed CC BY-SA 4.0. Upstream also requires attribution to BodyParts3D - The Database Center for Life Science -',
  'CC-BY-SA 2.1 Japan. Bot2 combined per-side source components into one parent muscle mesh per Bot1 ID,',
  'baked a uniform transform into BodyParts3D skeleton coordinates, and assigned viewer-neutral material.',
  'No proprietary ASTRAL CHAIN geometry is included.',
].join(' ')

// The parent bundle keeps all 26 accepted M2 identities and component order.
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

function sourcePathWithin(object, root) {
  const names = []
  for (let current = object; current && current !== root; current = current.parent) names.push(current.name)
  return names.reverse().join('/')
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
  const meshesByPath = new Map()
  sourceScene.traverse((object) => {
    if (!object.isMesh) return
    if (!meshesByName.has(object.name)) meshesByName.set(object.name, object)
    const sourcePath = sourcePathWithin(object, sourceScene)
    const matches = meshesByPath.get(sourcePath) ?? []
    matches.push(object)
    meshesByPath.set(sourcePath, matches)
  })

  const root = new THREE.Group()
  root.name = subdivisionBundle?.name ?? 'muscular-system'
  const material = new THREE.MeshStandardMaterial({
    name: 'muscular-neutral',
    color: 0x9b4545,
    roughness: 0.88,
    metalness: 0,
  })

  const meshes = []
  const selectedMuscles = subdivisionBundle?.components ?? muscles
  for (const muscle of selectedMuscles) {
    for (const { side, suffix } of muscle.unpaired ? [{ side: 'unpaired', suffix: '' }] : sides) {
      const isSubdivision = 'subdivision' in muscle
      const isPinnedComponent = 'source' in muscle
      const idSuffix = isSubdivision ? `${muscle.group}:${muscle.subdivision}:${side}` : `${muscle.group}:${side}`
      const structureId = `anatomy:muscle:${idSuffix}`
      // Hyphens survive GLTFLoader's PropertyBinding name sanitization; colons do not.
      const nodeName = idSuffix.replaceAll(':', '-')
      const sourceNodes = muscle.unpaired ? muscle.sourceNames ?? sides.map(({ suffix }) => muscle.source + suffix)
        : isPinnedComponent ? (muscle.pairedSources ?? [muscle.source]).map(name => name + suffix) : muscle.nodes(suffix)
      const sourceNodePath = isPinnedComponent && !muscle.unpaired && sourceNodes.length === 1 ? `${muscle.parentPath}/${sourceNodes[0]}` : null
      const geometries = []
      for (const sourceName of sourceNodes) {
        const exactPath = isPinnedComponent ? muscle.parentPath + '/' + sourceName : null
        const matches = exactPath ? meshesByPath.get(exactPath) : null
        if (exactPath && matches?.length !== 1) {
          throw new Error(`Expected one mesh at "${exactPath}" for ${structureId}.`)
        }
        const sourceMesh = exactPath ? matches[0] : meshesByName.get(sourceName)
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
      if (isPinnedComponent && (merged.index || positions.count / 3 !== muscle.triangles)) {
        throw new Error(`Unexpected source triangle count or layout for ${structureId}.`)
      }
      for (let i = 0; i < positions.count; i += 1) {
        if (![positions.getX(i), positions.getY(i), positions.getZ(i)].every(Number.isFinite)) {
          throw new Error(`Non-finite position in ${structureId}.`)
        }
      }
      const mesh = new THREE.Mesh(merged, material)
      mesh.name = nodeName
      root.add(mesh)
      meshes.push({
        assetId: `${isPinnedComponent ? 'm3-muscular' : 'm2-muscular'}:${idSuffix}`,
        structureId,
        sourceMeshId: `z-anatomy:muscular:${idSuffix}`,
        ...(isSubdivision ? { subdivisionOf: `anatomy:muscle:${muscle.group}:${side}` } : {}),
        ...(sourceNodePath ? { sourceNodePath } : {}),
        ...((muscle.unpaired || muscle.pairedSources) ? { sourceNodePaths: sourceNodes.map(name => muscle.parentPath + '/' + name) } : {}),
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

  const expectedCount = selectedMuscles.reduce((count, muscle) => count + (muscle.unpaired ? 1 : sides.length), 0)
  if (meshes.length !== expectedCount) throw new Error(`Expected ${expectedCount} runtime meshes, produced ${meshes.length}.`)

  // A whole muscle can refer to multiple existing nodes. This avoids adding a duplicate vertex buffer.
  const aggregateGroups = new Set(subdivisionBundle?.aggregateParents)
  const associations = [
    ...meshes,
    ...meshes.flatMap((mesh) => {
      const [, , group, subdivision, side] = mesh.structureId.split(':')
      if (!mesh.subdivisionOf || !aggregateGroups.has(group)) return []
      const { subdivisionOf, ...component } = mesh
      const suffix = `${group}:whole:${subdivision}:${side}`
      return [{
        ...component,
        structureId: subdivisionOf,
        aggregateMember: mesh.structureId,
        assetId: `m3-muscular:${suffix}`,
        sourceMeshId: `z-anatomy:muscular:${suffix}`,
      }]
    }),
  ]
  const identityCount = new Set(associations.map((mesh) => mesh.structureId)).size

  const runtime = await exportGlb(root)
  const runtimeDigest = sha256(runtime)
  await fs.mkdir(assetDir, { recursive: true })
  await fs.writeFile(runtimePath, runtime)

  const manifest = {
    dataset: 'Z-Anatomy MuscularSystem100 (PC-Version)',
    version: `source-blob-2477e1b6caf97d7174762b5eec6cf1c80db64eed; ${subdivisionBundle ? `M3 ${subdivisionBundle.name} bundle 1.0.0` : 'Bot2 runtime 1.0.0'}`,
    retrieved,
    license: 'CC-BY-SA-4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    credit: subdivisionBundle
      ? `Derived from Z-Anatomy MuscularSystem100 (PC-Version), created by Lluís Vinent Juanico and contributors, CC BY-SA 4.0. Upstream also requires attribution to BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan. AN-ATOMIZED exported each original ${subdivisionBundle.credit} separately, baked the accepted skeleton alignment into the geometry, and assigned viewer-neutral material.`
      : credit,
    readiness: 'runtime-ready',
    coverage: { required: identityCount, available: identityCount, planned: 0 },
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
    // Subdivision provenance is carried in the same entry as each individual mesh association.
    meshes: associations.map(({ sourceNodes, ...entry }) => ({
      ...entry,
      sha256: runtimeDigest,
      ...(subdivisionBundle && !entry.sourceNodePaths ? { sourceNode: sourceNodes[0] } : {}),
    })),
  }
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

  // Keep the component mapping in a committed side artifact for provenance review.
  if (!subdivisionBundle) {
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
  }

  console.log(`Wrote ${path.relative(repoRoot, runtimePath)} (${runtime.byteLength} bytes, sha256 ${runtimeDigest})`)
  console.log(`Wrote ${path.relative(repoRoot, manifestPath)} with ${associations.length} associations for ${identityCount} identities`)
  console.log(`Alignment scale ${scale.toFixed(9)}, source center ${sourceCenter.toArray().join(',')}`)
}

await main()
