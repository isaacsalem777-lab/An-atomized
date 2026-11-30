import type { AnatomyId, AnatomyStructure } from './anatomy'
import type { MuscularConceptSection } from './muscularCurriculum'
import { getReviewedMuscularLearningContent } from './muscularLearningContent'

export type StructureLearningContent = {
  readonly learningObjective: string
  readonly identificationCue: string
  readonly commonConfusion?: string
  // Additive Bot3 fields. Existing callers keep the original three fields.
  readonly sourceIds?: readonly string[]
  readonly conceptSections?: readonly MuscularConceptSection[]
  readonly reviewed?: boolean
}

const skullLearningContent: Readonly<Record<string, StructureLearningContent>> = {
  'anatomy:bone:frontal': {
    learningObjective: 'Identify the frontal bone as the forehead bone forming the anterior cranial vault and superior orbit.',
    identificationCue: 'Look for the broad, curved forehead plate at the front of the cranium.',
    commonConfusion: 'Do not confuse it with the parietal bones, which sit behind it on the top and sides of the skull.',
  },
  'anatomy:skeleton:fma52788': {
    learningObjective: 'Identify the right parietal bone as part of the paired roof and upper side walls of the cranial cavity.',
    identificationCue: 'Find the large, relatively flat bone on the upper right side of the skull behind the frontal bone.',
    commonConfusion: 'It is often confused with the left parietal or temporal bone; check its superior position and sagittal border.',
  },
  'anatomy:skeleton:fma52789': {
    learningObjective: 'Identify the left parietal bone as part of the paired roof and upper side walls of the cranial cavity.',
    identificationCue: 'Find the large, relatively flat bone on the upper left side of the skull behind the frontal bone.',
    commonConfusion: 'It is often confused with the right parietal or temporal bone; check its superior position and sagittal border.',
  },
  'anatomy:skeleton:fma52738': {
    learningObjective: 'Identify the right temporal bone as the lateral skull bone housing ear structures and forming part of the jaw joint.',
    identificationCue: 'Look on the lower right side of the skull near the ear region, below the parietal bone.',
    commonConfusion: 'Do not confuse it with the parietal bone above it or the zygomatic bone in front of it.',
  },
  'anatomy:skeleton:fma52739': {
    learningObjective: 'Identify the left temporal bone as the lateral skull bone housing ear structures and forming part of the jaw joint.',
    identificationCue: 'Look on the lower left side of the skull near the ear region, below the parietal bone.',
    commonConfusion: 'Do not confuse it with the parietal bone above it or the zygomatic bone in front of it.',
  },
  'anatomy:skeleton:fma52735': {
    learningObjective: 'Identify the occipital bone as the posterior and inferior bone of the cranial base.',
    identificationCue: 'Look at the back and base of the skull; it surrounds the large opening for the spinal cord.',
    commonConfusion: 'Do not confuse it with the parietal bones, which form the upper sides rather than the posterior base.',
  },
  'anatomy:skeleton:fma52736': {
    learningObjective: 'Identify the sphenoid bone as the central cranial base bone that connects many skull bones.',
    identificationCue: 'It sits deep in the skull base, spanning across the middle cranial floor behind the frontal bone.',
    commonConfusion: 'Its deep position makes it easy to miss; do not confuse it with the ethmoid or temporal bones.',
  },
  'anatomy:skeleton:fma52740': {
    learningObjective: 'Identify the ethmoid bone as a light cranial bone contributing to the nasal cavity and medial orbit.',
    identificationCue: 'Look between the orbits at the midline, forming part of the nasal septum and cavity roof.',
    commonConfusion: 'Do not confuse it with the vomer or nasal bones; the ethmoid is deeper and contributes to the cranial floor.',
  },
  'anatomy:bone:zygomatic:right': {
    learningObjective: 'Identify the right zygomatic bone as the cheekbone forming the lateral orbit and zygomatic arch.',
    identificationCue: 'Find the prominent cheekbone on the right side, lateral to the maxilla and below the orbit.',
    commonConfusion: 'Do not confuse it with the maxilla; the zygomatic bone forms the cheek prominence and lateral orbital rim.',
  },
  'anatomy:bone:zygomatic:left': {
    learningObjective: 'Identify the left zygomatic bone as the cheekbone forming the lateral orbit and zygomatic arch.',
    identificationCue: 'Find the prominent cheekbone on the left side, lateral to the maxilla and below the orbit.',
    commonConfusion: 'Do not confuse it with the maxilla; the zygomatic bone forms the cheek prominence and lateral orbital rim.',
  },
  'anatomy:bone:maxilla:right': {
    learningObjective: 'Identify the right maxilla as the upper jaw bone supporting upper teeth and forming part of the orbit and nasal cavity.',
    identificationCue: 'Look at the central face on the right, above the teeth and beside the nose.',
    commonConfusion: 'Do not confuse it with the mandible below or the zygomatic bone laterally.',
  },
  'anatomy:bone:maxilla:left': {
    learningObjective: 'Identify the left maxilla as the upper jaw bone supporting upper teeth and forming part of the orbit and nasal cavity.',
    identificationCue: 'Look at the central face on the left, above the teeth and beside the nose.',
    commonConfusion: 'Do not confuse it with the mandible below or the zygomatic bone laterally.',
  },
  'anatomy:bone:mandible': {
    learningObjective: 'Identify the mandible as the lower jaw bone, the movable bone of the skull used for chewing and speech.',
    identificationCue: 'Look for the U-shaped lower jaw at the bottom of the face; it is the only freely movable skull bone.',
    commonConfusion: 'Do not confuse it with the maxilla, which is the fixed upper jaw.',
  },
  'anatomy:skeleton:fma53647': {
    learningObjective: 'Identify the right nasal bone as one of the small paired bones forming the bridge of the nose.',
    identificationCue: 'Look at the upper bridge of the nose on the right, between the frontal bone and nasal cartilage region.',
    commonConfusion: 'Do not confuse it with the maxilla or lacrimal bone nearby; nasal bones are small and at the nose bridge.',
  },
  'anatomy:skeleton:fma53648': {
    learningObjective: 'Identify the left nasal bone as one of the small paired bones forming the bridge of the nose.',
    identificationCue: 'Look at the upper bridge of the nose on the left, between the frontal bone and nasal cartilage region.',
    commonConfusion: 'Do not confuse it with the maxilla or lacrimal bone nearby; nasal bones are small and at the nose bridge.',
  },
  'anatomy:skeleton:fma53645': {
    learningObjective: 'Identify the right lacrimal bone as a small bone in the medial orbit near the tear drainage area.',
    identificationCue: 'Look at the inner wall of the right eye socket, near the nose.',
    commonConfusion: 'Do not confuse it with the ethmoid or nasal bone; the lacrimal bone is a small medial orbital bone.',
  },
  'anatomy:skeleton:fma53646': {
    learningObjective: 'Identify the left lacrimal bone as a small bone in the medial orbit near the tear drainage area.',
    identificationCue: 'Look at the inner wall of the left eye socket, near the nose.',
    commonConfusion: 'Do not confuse it with the ethmoid or nasal bone; the lacrimal bone is a small medial orbital bone.',
  },
  'anatomy:skeleton:fma53655': {
    learningObjective: 'Identify the right palatine bone as a posterior bone of the hard palate and nasal cavity.',
    identificationCue: 'It sits deep in the posterior palate and nasal region, behind the maxilla.',
    commonConfusion: 'Its deep position makes it easy to confuse with the maxilla; palatine bones form the posterior hard palate.',
  },
  'anatomy:skeleton:fma53656': {
    learningObjective: 'Identify the left palatine bone as a posterior bone of the hard palate and nasal cavity.',
    identificationCue: 'It sits deep in the posterior palate and nasal region, behind the maxilla.',
    commonConfusion: 'Its deep position makes it easy to confuse with the maxilla; palatine bones form the posterior hard palate.',
  },
  'anatomy:skeleton:fma9710': {
    learningObjective: 'Identify the vomer as the thin midline bone forming the inferior part of the nasal septum.',
    identificationCue: 'Look at the midline inside the nasal cavity, below the ethmoid.',
    commonConfusion: 'Do not confuse it with the ethmoid; the vomer forms the inferior nasal septum.',
  },
  'anatomy:skeleton:fma54737': {
    learningObjective: 'Identify the right inferior nasal concha as a curved bone projecting into the nasal cavity.',
    identificationCue: 'Look inside the right nasal cavity for a scroll-like shelf along the lateral wall.',
    commonConfusion: 'Do not confuse it with the ethmoid conchae; the inferior nasal concha is a separate bone.',
  },
  'anatomy:skeleton:fma54738': {
    learningObjective: 'Identify the left inferior nasal concha as a curved bone projecting into the nasal cavity.',
    identificationCue: 'Look inside the left nasal cavity for a scroll-like shelf along the lateral wall.',
    commonConfusion: 'Do not confuse it with the ethmoid conchae; the inferior nasal concha is a separate bone.',
  },
}

function buildDefaultObjective(structure: AnatomyStructure): string {
  const educationalObjective = structure.educational?.learningObjectives?.[0]?.trim()
  if (educationalObjective) return educationalObjective
  return `Identify the ${structure.name} on the 3D model and distinguish it from nearby structures.`
}

function buildDefaultCue(structure: AnatomyStructure): string {
  if (structure.location?.trim()) return structure.location.trim()
  if (structure.description?.trim()) return structure.description.trim()
  return `Use the highlighted 3D model and available reference details to locate the ${structure.name}.`
}

export function getStructureLearningContent(structure: AnatomyStructure): StructureLearningContent {
  // Additive adapter: reviewed muscle IDs resolve first; every skeleton ID falls
  // through to the unchanged Codex curated/default path below.
  const muscular = getReviewedMuscularLearningContent(structure)
  if (muscular) return muscular

  const curated = skullLearningContent[structure.id]
  if (curated) return curated

  return {
    learningObjective: buildDefaultObjective(structure),
    identificationCue: buildDefaultCue(structure),
  }
}

export function getLearningContentForIds(ids: readonly AnatomyId[], structuresById: ReadonlyMap<AnatomyId, AnatomyStructure>): StructureLearningContent[] {
  return ids
    .map(id => structuresById.get(id))
    .filter((structure): structure is AnatomyStructure => Boolean(structure))
    .map(getStructureLearningContent)
}
