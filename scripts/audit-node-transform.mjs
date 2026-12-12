import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Box3, Vector3 } from 'three'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const file = path.join(assetDir, process.argv[2])
const buffer = await fs.readFile(file)
const scene = (await new GLTFLoader().parseAsync(
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength), '',
)).scene
scene.updateMatrixWorld(true)
const wanted = new RegExp(process.argv[3])
scene.traverse((object) => {
  if (!object.isMesh || !wanted.test(object.name)) return
  const local = new Box3().setFromBufferAttribute(object.geometry.getAttribute('position'))
  const world = local.clone().applyMatrix4(object.matrixWorld)
  console.log(JSON.stringify({
    name: object.name,
    matrix: object.matrix.elements.map(n => Number(n.toFixed(6))),
    matrixWorld: object.matrixWorld.elements.map(n => Number(n.toFixed(6))),
    localMin: local.min.toArray(),
    localMax: local.max.toArray(),
    localCenter: local.getCenter(new Vector3()).toArray(),
    worldMin: world.min.toArray(),
    worldMax: world.max.toArray(),
    worldCenter: world.getCenter(new Vector3()).toArray(),
  }, null, 2))
})
