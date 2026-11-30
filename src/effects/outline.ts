import * as THREE from 'three'
import { EffectResourceTracker, attachEffectResources, type EffectObject } from './EffectResourceTracker'

export type SelectionOutlineOptions = {
  /** Codex cyan by default; Bot4 may pass the viewer's selection color. */
  color?: THREE.ColorRepresentation
  /** Screen-stable silhouette width in view units. */
  thickness?: number
  opacity?: number
}

const outlineVertex = /* glsl */ `
  uniform float uThickness;
  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vec3 viewNormal = normalize(normalMatrix * normal);
    viewPosition.xyz += viewNormal * uThickness * max(-viewPosition.z, 0.5) * 0.02;
    gl_Position = projectionMatrix * viewPosition;
  }
`

const outlineFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    gl_FragColor = vec4(uColor, uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

/**
 * Static inverted-hull silhouette for the one viewer-selected mesh.
 *
 * The source BufferGeometry is intentionally shared; only the outline
 * ShaderMaterial is owned and released by `disposeEffect()`. The shell is
 * pointer-transparent and never writes the viewer's base material, so picking,
 * selection state, camera and resource ownership remain with Bot4/Codex.
 */
export function createSelectionOutline(
  source: THREE.Mesh,
  options: SelectionOutlineOptions = {},
): EffectObject<THREE.Mesh> {
  const tracker = new EffectResourceTracker()
  const material = tracker.track(new THREE.ShaderMaterial({
    name: 'BOT8 Selection Outline',
    vertexShader: outlineVertex,
    fragmentShader: outlineFragment,
    uniforms: {
      uColor: { value: new THREE.Color(options.color ?? '#4ED7E5') },
      uThickness: { value: options.thickness ?? 1.6 },
      uOpacity: { value: options.opacity ?? 0.85 },
    },
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
  }))
  material.userData.bot8Effect = 'selection-outline'

  const mesh = new THREE.Mesh(source.geometry, material)
  mesh.name = `${source.name || 'mesh'}-bot8-selection-outline`
  mesh.renderOrder = source.renderOrder - 1
  mesh.frustumCulled = source.frustumCulled
  mesh.raycast = () => undefined
  mesh.userData.bot8PointerTransparent = true
  mesh.userData.bot8SourceStructureId = source.userData.structureId ?? source.name
  return attachEffectResources(mesh, tracker)
}

/** Update uniforms only; no recompile, animation, or base-material mutation. */
export function updateSelectionOutline(mesh: THREE.Mesh, patch: SelectionOutlineOptions): void {
  const uniforms = (mesh.material as THREE.ShaderMaterial).uniforms
  if (!uniforms) return
  if (patch.color !== undefined) (uniforms.uColor.value as THREE.Color).set(patch.color)
  if (patch.thickness !== undefined) uniforms.uThickness.value = patch.thickness
  if (patch.opacity !== undefined) uniforms.uOpacity.value = patch.opacity
}
