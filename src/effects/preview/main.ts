import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import {
  EffectClock,
  countEffectResources,
  createActionIndicators,
  createAttachmentMarkers,
  createSelectionOutline,
  resolveEffectQuality,
  updateSelectionOutline,
  validateActionIndicators,
  validateAttachmentSites,
  type ActionIndicatorRecord,
  type ActionIndicators,
  type AttachmentSite,
  type AttachmentMarkers,
  type EffectMotion,
  type EffectObject,
  type EffectTier,
  type SelectionOutlineOptions,
} from '../index'
import { disposeModelResources } from '../../utils/disposeModelResources'
import './preview.css'

const MODEL_URL = '/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb'
const WIDTH = 480
const HEIGHT = 360

type AttachmentStats = {
  verified: number
  rejected: number
  renderable: number
  connectors: number
  active: string | null
}

type Stats = {
  ready: boolean
  tornDown: boolean
  frames: number
  ticks: number
  clockSubscribers: number
  meshCount: number
  structureIds: string[]
  drawCalls: number
  triangles: number
  programs: number
  geometries: number
  textures: number
  trackedResources: number
  trackedEffectObjects: number
  selectedId: string | null
  selectionVisible: boolean
  selectionPointerTransparent: boolean | null
  probeMaterialVersion: number | null
  selectedMaterialVersion: number | null
  outlineMaterialVersion: number | null
  qualityMotion: EffectMotion
  qualityTier: EffectTier
  markerDetail: 'simple' | 'full'
  attachments: AttachmentStats
  actions: Omit<AttachmentStats, 'connectors'>
  rejectionReasons: { attachments: string[]; actions: string[] }
}

type PreviewApi = {
  stats(): Stats
  frame(delta?: number): Stats
  setSelection(structureId: string | null): boolean
  setOutlineOptions(patch: SelectionOutlineOptions): Stats
  setAnatomicalData(attachments: readonly AttachmentSite[], actions: readonly ActionIndicatorRecord[]): boolean
  setAnatomySelection(structureId: string | null): boolean
  setQuality(motion: EffectMotion, tier: EffectTier): Stats
  destroyEffects(): boolean
  rebuildEffects(): boolean
  teardown(): Stats
}

declare global {
  interface Window {
    __bot8AdaptationPreview?: PreviewApi
  }
}

const canvas = document.querySelector<HTMLCanvasElement>('#stage')
const statusElement = document.querySelector<HTMLElement>('#status')
if (!canvas || !statusElement) throw new Error('BOT8 preview markup is incomplete.')
const status = statusElement

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false })
renderer.setPixelRatio(1)
renderer.setSize(WIDTH, HEIGHT, false)

const scene = new THREE.Scene()
scene.background = new THREE.Color('#060a10')
scene.add(new THREE.AmbientLight('#dff6ff', 1.15))
const keyLight = new THREE.DirectionalLight('#f4fdff', 2.2)
keyLight.position.set(4, 5, 6)
scene.add(keyLight)

const camera = new THREE.PerspectiveCamera(37, WIDTH / HEIGHT, 0.1, 100)
const anatomyRoot = new THREE.Group()
anatomyRoot.name = 'bot8-preview-anatomy'
scene.add(anatomyRoot)
const effectsRoot = new THREE.Group()
effectsRoot.name = 'bot8-preview-effects'
scene.add(effectsRoot)

const clock = new EffectClock()
const meshesByStructureId = new Map<string, THREE.Mesh>()
const previewMaterials = new Set<THREE.Material>()
let model: THREE.Group | null = null
let quality = resolveEffectQuality({ motion: 'full', tier: 'balanced' })
let outline: EffectObject<THREE.Mesh> | null = null
let attachments: AttachmentMarkers | null = null
let actions: ActionIndicators | null = null
let attachmentRecords: readonly AttachmentSite[] = []
let actionRecords: readonly ActionIndicatorRecord[] = []
let selectedId: string | null = null
let ready = false
let disposed = false
let frames = 0
let ticks = 0
let unsubscribeClock: (() => void) | null = null

function subscribeClock(): void {
  if (unsubscribeClock) return
  unsubscribeClock = clock.subscribe(() => { ticks += 1 })
}

function fitCamera(): void {
  if (meshesByStructureId.size === 0) return
  anatomyRoot.updateMatrixWorld(true)
  const bounds = new THREE.Box3().setFromObject(anatomyRoot)
  const size = bounds.getSize(new THREE.Vector3())
  const center = bounds.getCenter(new THREE.Vector3())
  const verticalHalfAngle = THREE.MathUtils.degToRad(37 / 2)
  const horizontalHalfAngle = Math.atan(Math.tan(verticalHalfAngle) * camera.aspect)
  const distance = (
    Math.max(
      size.x / 2 / Math.tan(horizontalHalfAngle),
      size.y / 2 / Math.tan(verticalHalfAngle),
    ) + size.z / 2
  ) * 1.15
  camera.position.set(center.x, center.y, center.z + Math.max(distance, 1))
  camera.lookAt(center)
  camera.updateProjectionMatrix()
}

async function loadModel(): Promise<void> {
  try {
    const response = await fetch(MODEL_URL, { cache: 'no-store' })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const buffer = await response.arrayBuffer()
    const loaded = (await new GLTFLoader().parseAsync(buffer, '')).scene
    loaded.updateMatrixWorld(true)
    loaded.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const structureId = object.userData.structureId
      if (typeof structureId !== 'string') return
      const sourceMaterial = Array.isArray(object.material) ? object.material[0] : object.material
      if (!(sourceMaterial instanceof THREE.MeshStandardMaterial)) return

      // Mirror the viewer's per-structure cloned MeshStandardMaterial without
      // mutating the parsed source material or its geometry.
      const material = new THREE.MeshStandardMaterial().copy(sourceMaterial)
      previewMaterials.add(material)
      const mesh = new THREE.Mesh(object.geometry, material)
      mesh.name = structureId
      mesh.userData = { ...object.userData, structureId }
      mesh.matrixAutoUpdate = false
      mesh.matrix.copy(object.matrixWorld)
      mesh.matrixWorldNeedsUpdate = true
      anatomyRoot.add(mesh)
      meshesByStructureId.set(structureId, mesh)
    })
    model = loaded
    fitCamera()
    ready = true
    status.textContent = `Ready · ${meshesByStructureId.size} real BodyParts3D meshes`
  } catch (error) {
    ready = false
    status.textContent = `Could not load skeleton asset: ${error instanceof Error ? error.message : String(error)}`
  }
}

function materialVersion(mesh: THREE.Mesh | undefined): number | null {
  if (!mesh) return null
  const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
  return material ? material.version : null
}

function stats(): Stats {
  const counts = countEffectResources(scene)
  const structureIds = Array.from(meshesByStructureId.keys())
  const probeId = structureIds[0] ?? null
  const outlineMaterial = outline ? (outline.material as THREE.ShaderMaterial) : null
  return {
    ready,
    tornDown: disposed,
    frames,
    ticks,
    clockSubscribers: clock.subscriberCount,
    meshCount: structureIds.length,
    structureIds: structureIds.slice(0, 2),
    drawCalls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    programs: renderer.info.programs?.length ?? 0,
    geometries: renderer.info.memory.geometries,
    textures: renderer.info.memory.textures,
    trackedResources: counts.resources,
    trackedEffectObjects: counts.trackers,
    selectedId,
    selectionVisible: Boolean(outline && outline.visible),
    selectionPointerTransparent: outline ? outline.userData.bot8PointerTransparent === true : null,
    probeMaterialVersion: materialVersion(probeId ? meshesByStructureId.get(probeId) : undefined),
    selectedMaterialVersion: materialVersion(selectedId ? meshesByStructureId.get(selectedId) : undefined),
    outlineMaterialVersion: outlineMaterial?.version ?? null,
    qualityMotion: quality.motion,
    qualityTier: quality.tier,
    markerDetail: quality.markerDetail,
    attachments: {
      verified: attachments?.verifiedCount ?? 0,
      rejected: attachments?.rejectedCount ?? 0,
      renderable: attachments?.renderableCount ?? 0,
      connectors: attachments?.connectorCount ?? 0,
      active: attachments?.activeStructureId ?? null,
    },
    actions: {
      verified: actions?.verifiedCount ?? 0,
      rejected: actions?.rejectedCount ?? 0,
      renderable: actions?.renderableCount ?? 0,
      active: actions?.activeStructureId ?? null,
    },
    rejectionReasons: {
      attachments: validateAttachmentSites(attachmentRecords).rejected.map(({ reason }) => reason),
      actions: validateActionIndicators(actionRecords).rejected.map(({ reason }) => reason),
    },
  }
}

function clearAnatomyEffects(): void {
  if (attachments) {
    attachments.parent?.remove(attachments)
    attachments.disposeEffect()
    attachments = null
  }
  if (actions) {
    actions.parent?.remove(actions)
    actions.disposeEffect()
    actions = null
  }
}

function rebuildAnatomyEffects(): void {
  clearAnatomyEffects()
  attachments = createAttachmentMarkers(attachmentRecords, {
    quality,
    meshesByStructureId,
    structureId: selectedId,
  })
  effectsRoot.add(attachments)
  actions = createActionIndicators(actionRecords, {
    quality,
    meshesByStructureId,
    structureId: selectedId,
  })
  effectsRoot.add(actions)
}

function setSelection(structureId: string | null): boolean {
  if (disposed) return false
  if (outline) {
    outline.parent?.remove(outline)
    outline.disposeEffect()
    outline = null
  }
  const source = structureId ? meshesByStructureId.get(structureId) : undefined
  selectedId = source ? structureId : null
  if (source) {
    outline = createSelectionOutline(source, { color: '#4ED7E5', thickness: 1.6, opacity: 0.85 })
    source.add(outline)
  }
  attachments?.setStructureId(selectedId)
  actions?.setStructureId(selectedId)
  status.textContent = source ? `Selection outline · ${source.name}` : 'Selection cleared'
  return Boolean(source)
}

function setOutlineOptions(patch: SelectionOutlineOptions): Stats {
  if (outline && !disposed) updateSelectionOutline(outline, patch)
  return stats()
}

function setAnatomicalData(
  nextAttachments: readonly AttachmentSite[],
  nextActions: readonly ActionIndicatorRecord[],
): boolean {
  if (disposed) return false
  attachmentRecords = nextAttachments
  actionRecords = nextActions
  rebuildAnatomyEffects()
  status.textContent = 'Anatomical claim gate evaluated'
  return true
}

function setAnatomySelection(structureId: string | null): boolean {
  if (disposed) return false
  attachments?.setStructureId(structureId)
  actions?.setStructureId(structureId)
  return true
}

function setQuality(motion: EffectMotion, tier: EffectTier): Stats {
  quality = resolveEffectQuality({ motion, tier })
  if (!disposed) rebuildAnatomyEffects()
  return stats()
}

function destroyEffects(): boolean {
  if (disposed) return false
  if (outline) {
    outline.parent?.remove(outline)
    outline.disposeEffect()
    outline = null
  }
  clearAnatomyEffects()
  effectsRoot.clear()
  unsubscribeClock?.()
  unsubscribeClock = null
  disposed = true
  status.textContent = 'Effects destroyed · viewer resources untouched'
  return stats().tornDown
}

function rebuildEffects(): boolean {
  if (!disposed || !model) return false
  disposed = false
  subscribeClock()
  if (selectedId) setSelection(selectedId)
  rebuildAnatomyEffects()
  status.textContent = `Rebuilt · ${meshesByStructureId.size} real BodyParts3D meshes`
  return true
}

function teardown(): Stats {
  if (!disposed) destroyEffects()
  if (model) {
    disposeModelResources(model)
    model = null
  }
  for (const material of previewMaterials) material.dispose()
  previewMaterials.clear()
  anatomyRoot.clear()
  clock.dispose()
  renderer.dispose()
  ready = false
  status.textContent = 'Preview torn down · all resources released'
  return stats()
}

function frame(delta = 1 / 60): Stats {
  if (!disposed) clock.tick(delta)
  renderer.render(scene, camera)
  frames += 1
  return stats()
}

const api: PreviewApi = {
  stats,
  frame,
  setSelection,
  setOutlineOptions,
  setAnatomicalData,
  setAnatomySelection,
  setQuality,
  destroyEffects,
  rebuildEffects,
  teardown,
}
window.__bot8AdaptationPreview = api

subscribeClock()
void loadModel()
