import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Vector3 } from 'three'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')

async function loadScene(file) {
  const buffer = await fs.readFile(file)
  return (await new GLTFLoader().parseAsync(
    buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength), '',
  )).scene
}

function fmt(n) {
  return Number(n).toFixed(4)
}

function meshSummary(root, matcher) {
  const rows = []
  root.updateMatrixWorld(true)
  root.traverse((object) => {
    if (!object.isMesh) return
    const label = [object.name, ...(() => {
      const names = []
      let p = object.parent
      while (p && p !== root) {
        if (p.name) names.unshift(p.name)
        p = p.parent
      }
      return names
    })()].filter(Boolean).join('/')
    if (matcher && !matcher.test(label)) return
    const geometry = object.geometry
    geometry.computeBoundingBox()
    const box = geometry.boundingBox.clone().applyMatrix4(object.matrixWorld)
    const center = box.getCenter(new Vector3())
    const triangles = (geometry.index?.count ?? geometry.getAttribute('position').count) / 3
    rows.push({
      name: object.name,
      path: label,
      center: [fmt(center.x), fmt(center.y), fmt(center.z)].join(','),
      min: [fmt(box.min.x), fmt(box.min.y), fmt(box.min.z)].join(','),
      max: [fmt(box.max.x), fmt(box.max.y), fmt(box.max.z)].join(','),
      triangles,
      material: Array.isArray(object.material) ? object.material.map(m => m.name || m.type).join('+') : (object.material.name || object.material.type),
    })
  })
  return rows
}

const mode = process.argv[2] ?? 'landmarks'
if (mode === 'landmarks') {
  const skeleton = await loadScene(skeletonPath)
  const names = /(skull|cranium|mandible|hyoid|thyroid|C[1-7]|atlas|axis|temporal|occipital|sphenoid|zygomatic|arynx|pharyn)/i
  console.log('SKELETON', JSON.stringify(meshSummary(skeleton, names), null, 2))
  for (const file of (await fs.readdir(assetDir)).filter(name => name.endsWith('.glb')).sort()) {
    const scene = await loadScene(path.join(assetDir, file))
    const rows = meshSummary(scene, /(arytenoid|crico|thyro|pharyn|scalene|splenius|semispinalis|longissimus|iliocostalis|oblique|transverse|rectus-capitis|rectus-colli)/i)
    if (rows.length) console.log(file, JSON.stringify(rows, null, 2))
  }
} else if (mode === 'all') {
  const file = process.argv[3]
  const scene = await loadScene(path.join(assetDir, file))
  console.log(file, JSON.stringify(meshSummary(scene), null, 2))
}
