/// <reference types="vite/client" />
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Eye, EyeOff, Layers3, Rotate3D, RotateCcw } from 'lucide-react'
import {
  anatomyCatalog,
  structures,
  type AnatomyId,
  type AnatomyStructure,
  type MeshAssociation,
} from '../data/anatomy'
import { disposeModelResources } from '../utils/disposeModelResources'
import {
  disposeMuscularAssetState,
  getMuscularAssociationRecords,
  isMuscularStructure,
  loadMuscularAssets,
  shouldShowTendonAccents,
  type AnatomyLayer,
  type MuscularAssetState,
} from './muscularViewer'

export type { AnatomyLayer } from './muscularViewer'

type Props = {
  selectedId: AnatomyId | null
  onSelect: (id: AnatomyId | null) => void
  fitStructureIds: ReadonlySet<AnatomyId>
  visibleStructureIds: ReadonlySet<AnatomyId>
  matchedStructureCount: number
  hiddenCount: number
  isolationId: AnatomyId | null
  opacityById: Partial<Record<AnatomyId, number>>
}

/** Additive M2 contract surface. Existing Viewport props keep their e03d321 defaults and behavior. */
export type M2ViewportProps = {
  readonly layer?: AnatomyLayer
  readonly onLayerChange?: (layer: AnatomyLayer) => void
  readonly muscleOpacity?: number
  readonly showTendonAccents?: boolean
}

export type ViewportProps = Props & M2ViewportProps

export type SkeletonAssetState =
  | { status: 'idle' | 'loading' }
  | { status: 'ready'; model: THREE.Group; meshesBySourceId: ReadonlyMap<string, THREE.Mesh> }
  | { status: 'missing' | 'invalid' | 'network-error'; message: string }

type WebGLState =
  | { status: 'checking' }
  | { status: 'available' }
  | { status: 'unavailable'; message: string }

export type SkeletonMesh = {
  structure: AnatomyStructure
  association: MeshAssociation
  source: THREE.Mesh
}

type BoneProps = SkeletonMesh & {
  selectedId: AnatomyId | null
  onSelect: (id: AnatomyId) => void
  wire: boolean
  opacity: number
  highlightIds: ReadonlySet<AnatomyId>
  highlightColor: string
  highlightOpacity: number
  interactive: boolean
  reducedMotion: boolean
}

type MuscleVisualIntent = {
  readonly baseColorFamily?: string
  readonly tendonAccent?: {
    readonly colorFamily?: string
    readonly visibleByDefault?: boolean
  }
}

type VisualProfileModule = {
  getMuscleVisualProfile?: (profileId: string) => MuscleVisualIntent | undefined
}

type MuscleProps = {
  structure: AnatomyStructure
  association: MeshAssociation
  source: THREE.Mesh
  intent: MuscleVisualIntent | undefined
  selectedId: AnatomyId | null
  onSelect: (id: AnatomyId) => void
  opacity: number
  highlightIds: ReadonlySet<AnatomyId>
  highlightColor: string
  highlightOpacity: number
  interactive: boolean
  showTendonAccents: boolean
  reducedMotion: boolean
}

export type AssetLoaderProps = {
  retryVersion: number
  onStateChange: (state: SkeletonAssetState) => void
}

export type RendererBoundaryProps = {
  children: ReactNode
  fallback: ReactNode
  onError: (error: Error) => void
}

const skeletonAssetUrl = '/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb'
const skeletonRecordsBySourceId = new Map(
  Array.from(anatomyCatalog.meshAssociationsById.values())
    .filter(({ association }) => association.url === skeletonAssetUrl)
    .map((record) => [record.association.sourceMeshId, record] as const),
)

/** Bot1 owns profile metadata; this eager optional glob adds no static dependency on the Bot1-owned module. */
const visualProfileModules = import.meta.glob<VisualProfileModule>('../visual-profiles.ts', { eager: true })
const visualProfileModule = visualProfileModules['../visual-profiles.ts']

function getMuscleVisualIntent(structure: AnatomyStructure): MuscleVisualIntent | undefined {
  const profileId = (structure as AnatomyStructure & { visualProfileId?: string }).visualProfileId
  return profileId ? visualProfileModule?.getMuscleVisualProfile?.(profileId) : undefined
}

const muscleBaseColors: Readonly<Record<string, string>> = {
  'deep-rose-red': '#9d4655',
  'muted-crimson': '#8f3542',
  'rich-red': '#b0444d',
  'brick-red': '#9b4b40',
  'deep-red': '#963844',
  'burgundy-red': '#812f45',
  'warm-red': '#a94a48',
  'bright-red': '#bd4a4d',
  'muted-red': '#91454a',
}

const tendonColors: Readonly<Record<string, string>> = {
  ivory: '#f4ead8',
  'bone-white': '#e8e2d4',
  'pale-gold': '#edd6a6',
}

function colorForFamily(family: string | undefined, fallback: string): string {
  return family ? muscleBaseColors[family] ?? fallback : fallback
}

function usePrefersReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false,
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mediaQuery = window.matchMedia(query)
    const update = () => setReduced(mediaQuery.matches)
    update()
    mediaQuery.addEventListener('change', update)
    return () => mediaQuery.removeEventListener('change', update)
  }, [])

  return reduced
}

function validateSkeletonModel(model: THREE.Group): { message: string } | { meshesBySourceId: ReadonlyMap<string, THREE.Mesh> } {
  const meshesBySourceId = new Map<string, THREE.Mesh>()
  let meshCount = 0
  let validationMessage: string | null = null

  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    meshCount += 1

    const sourceId = object.userData.structureId
    if (typeof sourceId !== 'string') {
      validationMessage ??= `The GLB contains a mesh without a structure ID (${object.name || 'unnamed mesh'}).`
      return
    }

    const record = skeletonRecordsBySourceId.get(sourceId)
    if (!record) {
      validationMessage ??= `The GLB contains unknown structure "${sourceId}".`
      return
    }

    const expectedExternalId = record.structure.externalIds?.[0]?.identifier
    if (object.userData.fma !== expectedExternalId) {
      validationMessage ??= `The GLB identifier for "${sourceId}" does not match the anatomy catalog.`
      return
    }
    if (meshesBySourceId.has(sourceId)) {
      validationMessage ??= `The GLB contains duplicate structure "${sourceId}".`
      return
    }

    const positions = object.geometry.getAttribute('position')
    if (!positions || positions.count < 3) {
      validationMessage ??= `The GLB structure "${sourceId}" has no usable vertex geometry.`
      return
    }

    const indices = object.geometry.index
    const elementCount = indices?.count ?? positions.count
    if (elementCount < 3 || elementCount % 3 !== 0) {
      validationMessage ??= `The GLB structure "${sourceId}" has incomplete triangle geometry.`
      return
    }
    for (let index = 0; index < positions.count; index += 1) {
      if (![positions.getX(index), positions.getY(index), positions.getZ(index)].every(Number.isFinite)) {
        validationMessage ??= `The GLB structure "${sourceId}" contains non-finite vertex data.`
        return
      }
    }
    if (indices) {
      for (let index = 0; index < indices.count; index += 1) {
        if (indices.getX(index) >= positions.count) {
          validationMessage ??= `The GLB structure "${sourceId}" contains an out-of-range vertex index.`
          return
        }
      }
    }

    const materials = Array.isArray(object.material) ? object.material : [object.material]
    if (materials.some((material) => !(material instanceof THREE.MeshStandardMaterial))) {
      validationMessage ??= `The GLB structure "${sourceId}" uses an unsupported material.`
      return
    }

    meshesBySourceId.set(sourceId, object)
  })

  if (validationMessage) return { message: validationMessage }
  const expectedMeshCount = skeletonRecordsBySourceId.size
  if (meshCount !== expectedMeshCount || meshesBySourceId.size !== expectedMeshCount) {
    return { message: `Expected ${expectedMeshCount} selectable source meshes, but found ${meshCount}.` }
  }
  return { meshesBySourceId }
}

export async function loadSkeletonAsset(signal: AbortSignal): Promise<SkeletonAssetState> {
  let response: Response
  try {
    response = await fetch(skeletonAssetUrl, { signal, cache: 'no-store' })
  } catch (error) {
    if (signal.aborted) throw error
    return {
      status: 'network-error',
      message: error instanceof Error ? error.message : 'The model request failed.',
    }
  }

  if (response.status === 404) {
    return { status: 'missing', message: 'The model request returned HTTP 404.' }
  }
  if (!response.ok) {
    return { status: 'network-error', message: `The model request returned HTTP ${response.status}.` }
  }
  if (response.headers.get('content-type')?.toLowerCase().includes('text/html')) {
    return { status: 'missing', message: 'The model path returned an HTML page instead of a GLB file.' }
  }

  let content: ArrayBuffer
  try {
    content = await response.arrayBuffer()
  } catch (error) {
    if (signal.aborted) throw error
    return {
      status: 'network-error',
      message: error instanceof Error ? error.message : 'The model response could not be read.',
    }
  }
  if (content.byteLength < 12 || new DataView(content).getUint32(0, true) !== 0x46546c67) {
    return { status: 'invalid', message: 'The model response is not a valid binary glTF file.' }
  }

  let model: THREE.Group
  try {
    model = (await new GLTFLoader().parseAsync(content, '')).scene
  } catch (error) {
    return {
      status: 'invalid',
      message: error instanceof Error ? error.message : 'The GLB parser rejected the model data.',
    }
  }

  const validation = validateSkeletonModel(model)
  if ('message' in validation) {
    disposeModelResources(model)
    return { status: 'invalid', message: validation.message }
  }
  return { status: 'ready', model, meshesBySourceId: validation.meshesBySourceId }
}

export function AssetLoader({ retryVersion, onStateChange }: AssetLoaderProps) {
  useEffect(() => {
    const controller = new AbortController()
    onStateChange({ status: 'loading' })

    void loadSkeletonAsset(controller.signal).then((state) => {
      if (controller.signal.aborted) {
        if (state.status === 'ready') disposeModelResources(state.model)
        return
      }
      onStateChange(state)
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      onStateChange({
        status: 'network-error',
        message: error instanceof Error ? error.message : 'The model could not be loaded.',
      })
    })

    return () => controller.abort()
  }, [onStateChange, retryVersion])
  return null
}

export class RendererErrorBoundary extends Component<RendererBoundaryProps, { error: Error | null }> {
  state = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error) {
    this.props.onError(error)
  }

  render() {
    return this.state.error ? this.props.fallback : this.props.children
  }
}

function CameraDistance({ distance, target, smooth = false }: { distance: number; target: THREE.Vector3; smooth?: boolean }) {
  const { camera, invalidate } = useThree()
  const destination = useMemo(() => new THREE.Vector3(target.x, target.y, target.z + distance), [distance, target])
  const animating = useRef(false)

  useEffect(() => {
    if (!smooth) {
      camera.position.copy(destination)
      camera.lookAt(target)
      camera.updateProjectionMatrix()
      animating.current = false
      invalidate()
      return
    }
    animating.current = true
  }, [camera, destination, invalidate, smooth, target])

  useFrame((_, delta) => {
    if (!animating.current) return
    camera.position.lerp(destination, 1 - Math.exp(-7 * delta))
    camera.lookAt(target)
    if (camera.position.distanceTo(destination) < 0.002) {
      camera.position.copy(destination)
      animating.current = false
    }
  })
  return null
}

function CameraProjectionZoom({ zoom }: { zoom: number }) {
  const { camera } = useThree()
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return
    camera.zoom = 1 / zoom
    camera.updateProjectionMatrix()
  }, [camera, zoom])
  return null
}

const noAnatomyIds: ReadonlySet<AnatomyId> = new Set()

function ScannerRig({ reducedMotion }: { reducedMotion: boolean }) {
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const plane = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (reducedMotion) return
    const t = clock.elapsedTime
    if (ringA.current) { ringA.current.rotation.z = t * 0.18; ringA.current.rotation.x = Math.PI / 2 }
    if (ringB.current) { ringB.current.rotation.z = -t * 0.12; ringB.current.rotation.x = Math.PI / 2 }
    if (plane.current) {
      plane.current.position.y = Math.sin(t * 0.7) * 1.8
      const mat = plane.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.06 + (Math.sin(t * 1.2) + 1) * 0.015
    }
  })
  return (
    <group raycast={() => null}>
      <mesh ref={ringA} position={[0, 0, 0]}>
        <torusGeometry args={[2.6, 0.008, 8, 120]} />
        <meshBasicMaterial color="#8be9ff" transparent opacity={0.22} />
      </mesh>
      <mesh ref={ringB} position={[0, 0, 0]}>
        <torusGeometry args={[2.9, 0.005, 8, 120]} />
        <meshBasicMaterial color="#ff7b66" transparent opacity={0.12} />
      </mesh>
      <mesh ref={plane} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 3.2, 96]} />
        <meshBasicMaterial color="#8be9ff" transparent opacity={0.06} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Bone({
  structure,
  association,
  source,
  selectedId,
  onSelect,
  wire,
  opacity,
  highlightIds,
  highlightColor,
  highlightOpacity,
  interactive,
  reducedMotion,
}: BoneProps) {
  const [hovered, setHovered] = useState(false)
  const selected = selectedId === structure.id
  const highlighted = selected || highlightIds.has(structure.id)
  const { object, materials } = useMemo(() => {
    const object = source.clone(true)
    const materials: THREE.MeshStandardMaterial[] = []
    const externalIds = structure.externalIds ?? []
    const fmaId = externalIds.find(({ system }) => system === 'FMA')?.identifier
    const anatomyUserData = {
      anatomyId: structure.id,
      meshAssociationId: association.id,
      assetSource: association.source,
      sourceMeshId: association.sourceMeshId,
      meshId: association.sourceMeshId,
      externalIds,
      ...(fmaId ? { fmaId } : {}),
    }

    object.name = association.id
    object.userData = { ...object.userData, ...anatomyUserData }
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return

      const sourceMaterials = Array.isArray(child.material) ? child.material : [child.material]
      const clonedMaterials = sourceMaterials.map((sourceMaterial) => {
        if (sourceMaterial instanceof THREE.MeshStandardMaterial) {
          return sourceMaterial.clone()
        }
        return new THREE.MeshStandardMaterial().copy(sourceMaterial)
      })
      child.name = association.id
      child.userData = { ...child.userData, ...anatomyUserData }
      child.material = Array.isArray(child.material)
        ? clonedMaterials
        : clonedMaterials[0] ?? new THREE.MeshStandardMaterial()
      child.castShadow = false
      child.receiveShadow = false
      materials.push(...clonedMaterials)
    })

    return { object, materials }
  }, [association, source, structure])

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials])
  useEffect(() => {
    materials.forEach((material) => {
      const currentOpacity = highlighted && !selected ? highlightOpacity : opacity / 100
      material.color.set(selected ? '#7ef3ff' : highlighted ? highlightColor : hovered ? '#eefcff' : '#d7e3ea')
      material.emissive.set(selected ? '#00b7c8' : highlighted ? highlightColor : hovered ? '#1a3a44' : '#07131b')
      material.emissiveIntensity = selected ? 0.62 : highlighted ? 0.38 : hovered ? 0.12 : 0.03
      material.roughness = selected ? 0.28 : 0.42
      material.metalness = selected ? 0.08 : 0.03
      material.opacity = currentOpacity
      material.depthWrite = currentOpacity === 1
      if (material.transparent !== (currentOpacity < 1)) {
        material.transparent = currentOpacity < 1
        material.needsUpdate = true
      }
      if (material.wireframe !== wire) {
        material.wireframe = wire
        material.needsUpdate = true
      }
    })
  }, [highlightColor, highlightIds, highlightOpacity, highlighted, hovered, materials, opacity, selected, wire])
  useFrame(({ clock }) => {
    if (!selected || reducedMotion) return
    const pulse = 0.52 + Math.sin(clock.elapsedTime * 3.2) * 0.16
    materials.forEach((material) => { material.emissiveIntensity = pulse })
  })

  return <group
    name={association.id}
    onClick={interactive ? (event) => {
      event.stopPropagation()
      onSelect(structure.id)
    } : undefined}
    onPointerOver={interactive ? (event) => {
      event.stopPropagation()
      setHovered(true)
      document.body.style.cursor = 'pointer'
    } : undefined}
    onPointerOut={interactive ? () => {
      setHovered(false)
      document.body.style.cursor = 'auto'
    } : undefined}
  >
    <primitive object={object} dispose={null}/>
  </group>
}

function Muscle({
  structure,
  association,
  source,
  intent,
  selectedId,
  onSelect,
  opacity,
  highlightIds,
  highlightColor,
  highlightOpacity,
  interactive,
  showTendonAccents,
  reducedMotion,
}: MuscleProps) {
  const [hovered, setHovered] = useState(false)
  const selected = selectedId === structure.id
  const highlighted = selected || highlightIds.has(structure.id)
  const baseColor = colorForFamily(intent?.baseColorFamily, '#a24750')
  const accentColor = tendonColors[intent?.tendonAccent?.colorFamily ?? ''] ?? '#eadfc8'

  const { object, materials, accentGeometry } = useMemo(() => {
    const object = source.clone(true)
    const materials: THREE.MeshStandardMaterial[] = []
    const externalIds = structure.externalIds ?? []
    const anatomyUserData = {
      anatomyId: structure.id,
      meshAssociationId: association.id,
      assetSource: association.source,
      sourceMeshId: association.sourceMeshId,
      meshId: association.sourceMeshId,
      externalIds,
      layer: 'muscular',
    }

    object.name = association.id
    object.userData = { ...object.userData, ...anatomyUserData }
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return

      const sourceMaterials = Array.isArray(child.material) ? child.material : [child.material]
      const clonedMaterials = sourceMaterials.map((sourceMaterial) => {
        if (sourceMaterial instanceof THREE.MeshStandardMaterial) return sourceMaterial.clone()
        return new THREE.MeshStandardMaterial().copy(sourceMaterial)
      })
      child.name = association.id
      child.userData = { ...child.userData, ...anatomyUserData }
      child.material = Array.isArray(child.material)
        ? clonedMaterials
        : clonedMaterials[0] ?? new THREE.MeshStandardMaterial()
      child.castShadow = false
      child.receiveShadow = false
      materials.push(...clonedMaterials)
    })

    return { object, materials, accentGeometry: new THREE.EdgesGeometry(source.geometry, 24) }
  }, [association, source, structure])

  const accentMaterial = useMemo(() => new THREE.LineBasicMaterial({
    color: accentColor,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  }), [accentColor])

  useEffect(() => () => {
    materials.forEach((material) => material.dispose())
    accentGeometry.dispose()
    accentMaterial.dispose()
  }, [accentGeometry, accentMaterial, materials])

  useEffect(() => {
    const glossy = intent?.baseColorFamily === 'deep-rose-red'
      || intent?.baseColorFamily === 'rich-red'
      || intent?.baseColorFamily === 'bright-red'
    materials.forEach((material) => {
      const currentOpacity = highlighted && !selected
        ? Math.max(opacity, highlightOpacity)
        : opacity
      material.color.set(selected ? '#7ef3ff' : highlighted ? highlightColor : hovered ? '#d97b83' : baseColor)
      material.emissive.set(selected ? '#00b7c8' : highlighted ? highlightColor : hovered ? '#371820' : '#000000')
      material.emissiveIntensity = selected ? 0.58 : highlighted ? 0.34 : hovered ? 0.18 : 0.02
      material.roughness = glossy ? 0.38 : 0.68
      material.metalness = 0.01
      material.opacity = currentOpacity
      material.depthWrite = currentOpacity >= 1
      if (material.transparent !== (currentOpacity < 1)) {
        material.transparent = currentOpacity < 1
        material.needsUpdate = true
      }
    })
  }, [baseColor, highlightColor, highlightIds, highlightOpacity, highlighted, hovered, intent, materials, opacity, selected])

  useFrame(({ clock }) => {
    if (!selected || reducedMotion) return
    const pulse = 0.46 + Math.sin(clock.elapsedTime * 3.2) * 0.14
    materials.forEach((material) => { material.emissiveIntensity = pulse })
  })

  return <group
    name={association.id}
    onClick={interactive ? (event) => {
      event.stopPropagation()
      onSelect(structure.id)
    } : undefined}
    onPointerOver={interactive ? (event) => {
      event.stopPropagation()
      setHovered(true)
      document.body.style.cursor = 'pointer'
    } : undefined}
    onPointerOut={interactive ? () => {
      setHovered(false)
      document.body.style.cursor = 'auto'
    } : undefined}
  >
    <primitive object={object} dispose={null}/>
    {showTendonAccents && <lineSegments
      geometry={accentGeometry}
      material={accentMaterial}
      raycast={() => null}
    />}
  </group>
}

export type SkeletonModelProps = {
  model: THREE.Group
  meshes: readonly SkeletonMesh[]
  fitMeshes: readonly THREE.Mesh[]
  selectedId: AnatomyId | null
  onSelect: (id: AnatomyId) => void
  wire: boolean
  opacityById: Partial<Record<AnatomyId, number>>
  resetKey: number
  highlightIds?: ReadonlySet<AnatomyId>
  highlightColor?: string
  highlightOpacity?: number
  interactive?: boolean
  controlsEnabled?: boolean
  fitScale?: number
  viewportInsetBottom?: number
  smoothFit?: boolean
}

type SceneMesh = {
  structure: AnatomyStructure
  association: MeshAssociation
  source: THREE.Mesh
  kind: 'skeleton' | 'muscular'
  intent?: MuscleVisualIntent
}

type SceneModelProps = Omit<SkeletonModelProps, 'meshes'> & {
  meshes: readonly SceneMesh[]
  muscleOpacity: number
  showTendonAccents: (structureId: AnatomyId) => boolean
  reducedMotion: boolean
}

function SceneModel({
  model,
  meshes,
  fitMeshes,
  selectedId,
  onSelect,
  wire,
  opacityById,
  resetKey,
  highlightIds = noAnatomyIds,
  highlightColor = '#456eff',
  highlightOpacity = 1,
  interactive = true,
  controlsEnabled = true,
  fitScale = 1,
  viewportInsetBottom = 0,
  smoothFit = false,
  muscleOpacity,
  showTendonAccents,
  reducedMotion,
}: SceneModelProps) {
  const { size } = useThree()
  const target = useMemo(() => {
    const bounds = new THREE.Box3()
    if (fitMeshes.length > 0) fitMeshes.forEach(mesh => bounds.expandByObject(mesh))
    else bounds.setFromObject(model)
    const aspect = size.width / Math.max(size.height, 1)
    const verticalHalfAngle = THREE.MathUtils.degToRad(37 / 2)
    const horizontalHalfAngle = Math.atan(Math.tan(verticalHalfAngle) * aspect)
    const modelSize = bounds.getSize(new THREE.Vector3())
    const center = bounds.getCenter(new THREE.Vector3())
    const topInset = size.width < 600 ? 44 : 48
    const bottomInset = Math.max(56, viewportInsetBottom)
    const availableHeight = Math.max(size.height - topInset - bottomInset, size.height * (viewportInsetBottom > 0 ? 0.3 : 0.5))
    const horizontalFit = modelSize.x / 2 / Math.tan(horizontalHalfAngle)
    const verticalFit = modelSize.y / 2 / Math.tan(verticalHalfAngle) * size.height / availableHeight
    const fitDistance = (Math.max(horizontalFit, verticalFit) + modelSize.z / 2) * 1.08 * fitScale
    const visibleHeight = 2 * fitDistance * Math.tan(verticalHalfAngle)
    center.y += ((topInset - bottomInset) / 2 / Math.max(size.height, 1)) * visibleHeight
    return { center, fitDistance }
  }, [fitMeshes, fitScale, model, size.height, size.width, viewportInsetBottom])
  const { center, fitDistance } = target

  return <>
    <CameraDistance
      key={`camera-${resetKey}`}
      distance={fitDistance}
      target={center}
      smooth={smoothFit && !reducedMotion}
    />
    <group>
      {meshes.map((mesh) => mesh.kind === 'muscular'
        ? <Muscle
            key={mesh.association.id}
            structure={mesh.structure}
            association={mesh.association}
            source={mesh.source}
            intent={mesh.intent}
            selectedId={selectedId}
            onSelect={onSelect}
            opacity={muscleOpacity}
            highlightIds={highlightIds}
            highlightColor={highlightColor}
            highlightOpacity={highlightOpacity}
            interactive={interactive}
            showTendonAccents={showTendonAccents(mesh.structure.id)}
            reducedMotion={reducedMotion}
          />
        : <Bone
            key={mesh.association.id}
            structure={mesh.structure}
            association={mesh.association}
            source={mesh.source}
            selectedId={selectedId}
            onSelect={onSelect}
            wire={wire}
            opacity={opacityById[mesh.structure.id] ?? 100}
            highlightIds={highlightIds}
            highlightColor={highlightColor}
            highlightOpacity={highlightOpacity}
            interactive={interactive}
            reducedMotion={reducedMotion}
          />)}
    </group>
    {controlsEnabled && <OrbitControls
      key={`controls-${resetKey}-${fitDistance}`}
      makeDefault
      enableDamping={!reducedMotion}
      dampingFactor={0.08}
      minDistance={fitDistance * 0.3}
      maxDistance={fitDistance * 3}
      target={center}
    />}
  </>
}

/** Backwards-compatible skeleton-only export. */
export function SkeletonModel({
  model,
  meshes,
  fitMeshes,
  selectedId,
  onSelect,
  wire,
  opacityById,
  resetKey,
  highlightIds,
  highlightColor,
  highlightOpacity,
  interactive,
  controlsEnabled,
  fitScale,
  viewportInsetBottom,
  smoothFit,
}: SkeletonModelProps) {
  return <SceneModel
    model={model}
    meshes={meshes.map((mesh) => ({ ...mesh, kind: 'skeleton' as const }))}
    fitMeshes={fitMeshes}
    selectedId={selectedId}
    onSelect={onSelect}
    wire={wire}
    opacityById={opacityById}
    resetKey={resetKey}
    highlightIds={highlightIds}
    highlightColor={highlightColor}
    highlightOpacity={highlightOpacity}
    interactive={interactive}
    controlsEnabled={controlsEnabled}
    fitScale={fitScale}
    viewportInsetBottom={viewportInsetBottom}
    smoothFit={smoothFit}
    muscleOpacity={1}
    showTendonAccents={() => false}
    reducedMotion={false}
  />
}

function isFailure(state: SkeletonAssetState) {
  return state.status === 'missing' || state.status === 'invalid' || state.status === 'network-error'
}

function failureLabel(state: SkeletonAssetState) {
  if (state.status === 'missing') return 'Missing model asset'
  if (state.status === 'invalid') return 'Invalid model data'
  return 'Network error'
}

type MuscularAssetLoaderProps = {
  enabled: boolean
  retryVersion: number
  onStateChange: (state: MuscularAssetState) => void
}

function MuscularAssetLoader({ enabled, retryVersion, onStateChange }: MuscularAssetLoaderProps) {
  useEffect(() => {
    if (!enabled) {
      onStateChange({ status: 'idle' })
      return
    }

    const controller = new AbortController()
    onStateChange({ status: 'loading', loadedCount: 0, totalCount: getMuscularAssociationRecords().length })
    void loadMuscularAssets(controller.signal).then((state) => {
      if (controller.signal.aborted) return
      onStateChange(state)
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      onStateChange({
        status: 'error',
        message: error instanceof Error ? error.message : 'The muscular geometry could not be loaded.',
      })
    })

    return () => controller.abort()
  }, [enabled, onStateChange, retryVersion])
  return null
}

export default function Viewport({
  selectedId,
  onSelect,
  fitStructureIds,
  visibleStructureIds,
  matchedStructureCount,
  hiddenCount,
  isolationId,
  opacityById,
  layer,
  onLayerChange,
  muscleOpacity,
  showTendonAccents,
}: ViewportProps) {
  const [wire, setWire] = useState(false)
  const [labels, setLabels] = useState(true)
  const [resetKey, setResetKey] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [webgl, setWebgl] = useState<WebGLState>({ status: 'checking' })
  const [assetState, setAssetState] = useState<SkeletonAssetState>({ status: 'idle' })
  const assetStateRef = useRef(assetState)
  const [retryVersion, setRetryVersion] = useState(0)
  const [muscularState, setMuscularState] = useState<MuscularAssetState>({ status: 'idle' })
  const muscularStateRef = useRef(muscularState)
  const [muscularRetryVersion, setMuscularRetryVersion] = useState(0)
  const [muscularRequested, setMuscularRequested] = useState(false)
  const reducedMotion = usePrefersReducedMotion()

  const muscularRecords = useMemo(() => getMuscularAssociationRecords(), [])
  const hasMuscularLayer = muscularRecords.length > 0
  const [internalLayer, setInternalLayer] = useState<AnatomyLayer>(layer ?? 'skeleton')

  useEffect(() => {
    if (layer !== undefined) setInternalLayer(layer)
  }, [layer])

  const activeLayer = layer ?? internalLayer
  useEffect(() => {
    if (activeLayer !== 'skeleton') setMuscularRequested(true)
  }, [activeLayer])

  const changeLayer = useCallback((next: AnatomyLayer) => {
    if (layer === undefined) setInternalLayer(next)
    if (next !== 'skeleton') setMuscularRequested(true)
    onLayerChange?.(next)
  }, [layer, onLayerChange])

  const updateAssetState = useCallback((state: SkeletonAssetState) => {
    const previous = assetStateRef.current
    if (previous.status === 'ready' && previous !== state) disposeModelResources(previous.model)
    assetStateRef.current = state
    setAssetState(state)
  }, [])

  const updateMuscularState = useCallback((state: MuscularAssetState) => {
    const previous = muscularStateRef.current
    if (previous.status === 'ready' && previous !== state) disposeMuscularAssetState(previous)
    muscularStateRef.current = state
    setMuscularState(state)
  }, [])

  const handleRendererError = useCallback((error: Error) => {
    const message = /webgl|context/i.test(error.message)
      ? 'This browser or device did not provide a WebGL 2 context.'
      : `The browser found WebGL 2 support, but the 3D renderer could not initialize (${error.message}).`
    setWebgl({ status: 'unavailable', message })
  }, [])

  useEffect(() => () => {
    const skeleton = assetStateRef.current
    if (skeleton.status === 'ready') disposeModelResources(skeleton.model)
    disposeMuscularAssetState(muscularStateRef.current)
  }, [])

  const normalizedMuscleOpacity = Number.isFinite(muscleOpacity ?? 1)
    ? Math.min(1, Math.max(0, muscleOpacity ?? 1))
    : 1
  const muscleIntents = useMemo(() => new Map(
    muscularRecords.map((record) => [record.structure.id, getMuscleVisualIntent(record.structure)] as const),
  ), [muscularRecords])
  const tendonVisibility = useCallback((structureId: AnatomyId) => {
    const intent = muscleIntents.get(structureId)
    return shouldShowTendonAccents(
      showTendonAccents,
      Boolean(intent),
      intent?.tendonAccent?.visibleByDefault,
    )
  }, [muscleIntents, showTendonAccents])

  const structureCount = structures.length
  const skeletonMeshCount = skeletonRecordsBySourceId.size
  const readyCount = assetState.status === 'ready' ? assetState.meshesBySourceId.size : 0
  const pendingCount = assetState.status === 'idle' || assetState.status === 'loading' ? 1 : 0
  const failures = isFailure(assetState) ? [assetState] : []
  const skeletonMeshes = assetState.status === 'ready'
    ? Array.from(skeletonRecordsBySourceId.values()).flatMap(({ structure, association }) => {
      const source = assetState.meshesBySourceId.get(association.sourceMeshId)
      return source && visibleStructureIds.has(structure.id) ? [{ structure, association, source }] : []
    })
    : []
  const skeletonFitMeshes = useMemo(() => assetState.status === 'ready'
    ? Array.from(skeletonRecordsBySourceId.values()).flatMap(({ structure, association }) => {
      if (!fitStructureIds.has(structure.id)) return []
      const source = assetState.meshesBySourceId.get(association.sourceMeshId)
      return source ? [source] : []
    })
    : [], [assetState, fitStructureIds])

  const muscularEnabled = hasMuscularLayer && muscularRequested
  const visibleMuscleRecords = useMemo(
    () => muscularRecords.filter(({ structure }) => visibleStructureIds.has(structure.id)),
    [muscularRecords, visibleStructureIds],
  )
  const muscularShown = activeLayer !== 'skeleton'
  const renderedMuscleRecords = muscularShown ? visibleMuscleRecords : []
  const muscleMeshes = muscularState.status === 'ready'
    ? renderedMuscleRecords.flatMap(({ structure, association }) => {
      const source = muscularState.meshesBySourceMeshId.get(association.sourceMeshId)
      return source ? [{
        structure,
        association,
        source,
        kind: 'muscular' as const,
        intent: muscleIntents.get(structure.id),
      }] : []
    })
    : []
  const muscularReady = !hasMuscularLayer
    ? true
    : muscularState.status === 'ready'
      && visibleMuscleRecords.every(({ association }) => muscularState.meshesBySourceMeshId.has(association.sourceMeshId))
  const muscularFitMeshes = muscularState.status === 'ready'
    ? renderedMuscleRecords.flatMap(({ structure, association }) => {
      if (!fitStructureIds.has(structure.id) && isolationId !== structure.id) return []
      const source = muscularState.meshesBySourceMeshId.get(association.sourceMeshId)
      return source ? [source] : []
    })
    : []
  const activeFitMeshes = activeLayer === 'skeleton'
    ? skeletonFitMeshes
    : activeLayer === 'muscular'
      ? muscularFitMeshes
      : [...skeletonFitMeshes, ...muscularFitMeshes]
  const sceneMeshes: readonly SceneMesh[] = [
    ...(activeLayer !== 'muscular' && assetState.status === 'ready'
      ? skeletonMeshes.map((mesh) => ({ ...mesh, kind: 'skeleton' as const }))
      : []),
    ...muscleMeshes,
  ]
  const emptyModel = useMemo(() => new THREE.Group(), [])
  const firstMuscularModel = muscularState.status === 'ready'
    ? Array.from(muscularState.modelsByCacheKey.values())[0]
    : undefined
  const fallbackModel = activeLayer === 'muscular' && firstMuscularModel
    ? firstMuscularModel
    : assetState.status === 'ready' ? assetState.model : firstMuscularModel ?? emptyModel
  const hasRenderableModel = assetState.status === 'ready' || muscularState.status === 'ready'

  const skeletonPending = pendingCount > 0
  const muscularPending = muscularEnabled && muscularShown
    && (muscularState.status === 'idle' || muscularState.status === 'loading')
  const muscularFailure = muscularEnabled && muscularShown && muscularState.status === 'error'
  const topStatus = webgl.status === 'checking'
    ? 'Checking WebGL 2'
    : webgl.status === 'unavailable'
      ? '3D rendering unavailable'
      : muscularFailure
        ? 'Muscular layer unavailable'
        : muscularPending
          ? `Loading muscular geometry${muscularState.status === 'loading' ? ` ${muscularState.loadedCount}/${muscularState.totalCount}` : ''}`
          : failures.length > 0
            ? failureLabel(assetState)
            : skeletonPending
              ? 'Loading skeleton model'
              : `BodyParts3D · ${structureCount} structures`
  const retryFailedAsset = () => setRetryVersion(version => version + 1)
  const retryMuscularAsset = () => setMuscularRetryVersion(version => version + 1)
  const adjustZoom = (amount: number) => {
    setZoom(value => Math.min(1.7, Math.max(0.55, Number((value + amount).toFixed(2)))))
  }
  const showLoadStatus = webgl.status === 'available'
    && (skeletonPending || failures.length > 0 || muscularPending || muscularFailure)
  const activeVisibleCount = activeLayer === 'skeleton'
    ? skeletonMeshes.length
    : activeLayer === 'muscular'
      ? muscleMeshes.length
      : skeletonMeshes.length + muscleMeshes.length
  const selectedStructure = selectedId ? anatomyCatalog.structuresById.get(selectedId) : undefined
  const selectedMuscleId = selectedId && selectedStructure && isMuscularStructure(selectedStructure)
    ? selectedId
    : null
  const layerOptions: readonly AnatomyLayer[] = ['skeleton', 'muscular', 'both']
  const webglFallback = webgl.status === 'unavailable'
    ? <div className="model-render-fallback" role="alert">
      <strong>3D rendering is unavailable</strong>
      <p>{webgl.message}</p>
      <p>Enable browser hardware acceleration or use a browser with WebGL 2 support.</p>
      <button className="tool-button" onClick={() => window.location.reload()}>Reload page</button>
    </div>
    : <div className="model-render-fallback" role="status">Checking WebGL 2 support…</div>

  return <section
    className="viewport"
    data-layer={activeLayer}
    data-muscular-ready={muscularReady ? 'true' : 'false'}
  >
    <div className="viewport-top">
      <div className="viewport-breadcrumb">
        <span className="live-dot" />
        <span className="viewport-kicker">NEURON // ANATOMY SCAN</span>
        <span className="viewport-crumb-sep">/</span>
        <span>3D VIEWPORT</span>
      </div>
      <div className="viewport-top-actions">
        {hasMuscularLayer && <div className="viewport-layer-switch" role="group" aria-label="Anatomy layer">
          {layerOptions.map((option) => <button
            key={option}
            className={`tool-button layer-button ${activeLayer === option ? 'active' : ''}`}
            aria-pressed={activeLayer === option}
            data-layer-option={option}
            onClick={() => changeLayer(option)}
            title={`${option[0].toUpperCase()}${option.slice(1)} layer`}
          >{option}</button>)}
        </div>}
        <span className={`asset-status ${webgl.status === 'unavailable' || failures.length > 0 || muscularFailure ? 'asset-unavailable' : 'asset-live'}`}><i /> {topStatus}</span>
      </div>
    </div>
    <div
      className="model-stage three-stage"
      data-webgl-state={webgl.status}
      data-layer={activeLayer}
      data-ready-count={readyCount}
      data-structure-count={structureCount}
      data-visible-count={visibleStructureIds.size}
      data-selected-id={selectedId ?? ''}
      data-isolation-id={isolationId ?? ''}
      data-camera-zoom={zoom}
      data-model-ready={webgl.status === 'available' && readyCount === skeletonMeshCount}
      data-muscular-ready={muscularReady ? 'true' : 'false'}
      data-muscular-visible-count={muscleMeshes.length}
      data-muscular-selected-id={selectedMuscleId ?? ''}
    >
      <div className="atrium-environment scan-environment" aria-hidden="true">
        <div className="scan-horizon"/>
        <div className="scan-grid"/>
        <div className="scan-ring scan-ring-a"/>
        <div className="scan-ring scan-ring-b"/>
        <div className="scan-sweep"/>
        <div className="scan-vignette"/>
        <div className="scan-corners"><span/><span/><span/><span/></div>
      </div>
      {isolationId && <div className="scene-mode-indicator" role="status">Isolated: {anatomyCatalog.structuresById.get(isolationId)?.name}</div>}
      {!isolationId && selectedId && <div className="scene-mode-indicator scene-selected-indicator" role="status">Scan lock // {anatomyCatalog.structuresById.get(selectedId)?.name}</div>}
      {!isolationId && activeLayer !== 'muscular' && hiddenCount > 0 && <div className="scene-mode-indicator scene-hidden-indicator" role="status">{hiddenCount} structur{hiddenCount === 1 ? 'e' : 'es'} hidden</div>}
      {webgl.status === 'available' && activeVisibleCount === 0 && <div className="model-filter-empty" role="status">
        {matchedStructureCount === 0 ? 'No structures match the selected filters.' : 'All matching structures are hidden.'}
      </div>}
      {webgl.status !== 'unavailable' ? <>
        {webgl.status === 'available' && <>
          <AssetLoader retryVersion={retryVersion} onStateChange={updateAssetState}/>
          <MuscularAssetLoader
            enabled={muscularEnabled}
            retryVersion={muscularRetryVersion}
            onStateChange={updateMuscularState}
          />
        </>}
        <RendererErrorBoundary
          onError={handleRendererError}
          fallback={<div className="model-render-fallback" role="alert">
            <strong>3D rendering could not start</strong>
            <p>Reload the page or enable browser hardware acceleration.</p>
            <button className="tool-button" onClick={() => window.location.reload()}>Reload page</button>
          </div>}
        >
          <Canvas
            camera={{ position: [0, 0, 8], fov: 37 }}
            dpr={[1, 1.8]}
            gl={{ antialias: true, alpha: true }}
            onCreated={() => setWebgl({ status: 'available' })}
            onPointerMissed={() => onSelect(null)}
          >
            <fog attach="fog" args={['#09131d', 7, 18]} />
            <hemisphereLight color="#dff6ff" groundColor="#0b2233" intensity={0.95}/>
            <ambientLight intensity={0.35}/>
            <directionalLight position={[5,6,7]} intensity={2.4} color="#f4fdff"/>
            <directionalLight position={[-5,2,4]} intensity={0.9} color="#5fd4ff"/>
            <directionalLight position={[0,-3,-5]} intensity={0.35} color="#ff6a5a"/>
            <pointLight position={[0,2,5]} intensity={0.55} color="#9befff"/>
            <CameraProjectionZoom zoom={zoom}/>
            <ScannerRig reducedMotion={reducedMotion}/>
            {hasRenderableModel && <SceneModel
              model={fallbackModel}
              meshes={sceneMeshes}
              fitMeshes={activeFitMeshes}
              selectedId={selectedId}
              onSelect={onSelect}
              wire={wire}
              opacityById={opacityById}
              resetKey={resetKey}
              smoothFit={Boolean(isolationId)}
              muscleOpacity={normalizedMuscleOpacity}
              showTendonAccents={tendonVisibility}
              reducedMotion={reducedMotion}
            />}
            {/* Bot8 effects are intentionally not mounted here; this viewer owns only anatomy resources. */}
          </Canvas>
        </RendererErrorBoundary>
        {webgl.status === 'checking' && webglFallback}
        {webgl.status === 'available' && <>
          {labels && <div className="model-label bodyparts-label"><span/> {activeLayer === 'muscular'
            ? `Muscular model · ${muscularRecords.length} structures`
            : `Skeleton model · ${structureCount} structures`}</div>}
          <div className="view-controls">
            <button aria-label="Reset camera" onClick={() => {setResetKey(value => value + 1); setZoom(1)}} title="Reset camera"><RotateCcw size={15}/></button>
            <span className="control-divider"/>
            <button aria-label="Zoom in" onClick={() => adjustZoom(-0.08)} title="Zoom in">＋</button><button aria-label="Zoom out" onClick={() => adjustZoom(0.08)} title="Zoom out">−</button>
            <span className="control-divider"/>
            <button className={wire ? 'active' : ''} aria-label="Toggle wireframe" aria-pressed={wire} onClick={() => setWire(value => !value)} title="Toggle wireframe"><Layers3 size={15}/></button>
            <button className={labels ? 'active' : ''} aria-label="Toggle labels" aria-pressed={labels} onClick={() => setLabels(value => !value)} title="Toggle labels">{labels ? <Eye size={15}/> : <EyeOff size={15}/>}</button>
            <span className="control-divider"/><span className="orbit-indicator"><Rotate3D size={14}/></span>
          </div>
        </>}
      </> : webglFallback}
    </div>
    <div className={`viewport-footer ${showLoadStatus || webgl.status !== 'available' ? 'viewport-footer-status' : ''}`}>
      {webgl.status === 'checking' && <span className="model-status" role="status">Checking WebGL 2 support…</span>}
      {webgl.status === 'unavailable' && <span className="model-status" role="status">The 3D viewport is unavailable.</span>}
      {webgl.status === 'available' && <div className="viewport-caption">
        <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noreferrer" title="BodyParts3D, © The Database Center for Life Science, licensed under CC BY-SA 2.1 Japan.">BodyParts3D · © DBCLS · CC BY-SA 2.1 JP</a>
        <span>OrganUI adaptation · simplified adult-male reference · omissions and combined meshes documented in attribution</span>
      </div>}
      {showLoadStatus && failures.length === 0 && !muscularFailure && <span className="model-status" role="status">
        {muscularPending
          ? `Loading muscular geometry (${muscularState.status === 'loading' ? `${muscularState.loadedCount}/${muscularState.totalCount}` : 'starting'}).`
          : `Loading the skeleton model and validating all ${structureCount} structures.`}
      </span>}
      {showLoadStatus && failures.length > 0 && <div className="model-status model-status-error" role="alert">
        <span>
          The skeleton model could not be loaded. {failureLabel(assetState)}: {assetState.status === 'missing' || assetState.status === 'invalid' || assetState.status === 'network-error' ? assetState.message : ''}
        </span>
        <button className="tool-button" onClick={retryFailedAsset}>Retry loading model</button>
      </div>}
      {muscularFailure && <div className="model-status model-status-error" role="alert">
        <span>The muscular geometry could not be loaded: {muscularState.status === 'error' ? muscularState.message : ''}</span>
        <button className="tool-button" onClick={retryMuscularAsset}>Retry muscular geometry</button>
      </div>}
      {webgl.status === 'available' && !showLoadStatus && <>
        <span className="viewport-hint"><kbd>DRAG</kbd> ORBIT</span><span className="viewport-hint"><kbd>SCROLL</kbd> ZOOM</span><span className="viewport-hint"><kbd>RIGHT DRAG</kbd> PAN</span><span className="footer-right">CAMERA · ORBIT CONTROLS</span>
      </>}
    </div>
  </section>
}
