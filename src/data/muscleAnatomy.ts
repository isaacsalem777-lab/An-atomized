import { suboccipitalAndSemispinalisCapitisFacts } from './suboccipitalAndSemispinalisCapitisFacts'
import transverseArytenoidManifest from '../../public/assets/anatomy/muscular/transverse-arytenoid.manifest.json' with { type: 'json' }
import suboccipitalManifest from '../../public/assets/anatomy/muscular/suboccipital-posterior-neck.manifest.json' with { type: 'json' }
import {
  type AnatomyId,
  type AnatomyReference,
  type AnatomyReferenceClaimField,
  type AnatomyStructure,
  type MeshAssociation,
} from './anatomy'
import {
  createMuscleId,
  createMuscleProfileId,
  MUSCLE_GROUP_SLUGS,
  MUSCLE_SIDES,
  type FoundationMuscleGroup,
  type MuscleGroupSlug,
  type MuscleSide,
  type MuscleLaterality,
} from './muscleIds'
import { createAnatomyId } from './anatomyId'
import { orbicularisOrisFact } from './orbicularisOrisFact'
import faceNeckManifest from '../../public/assets/anatomy/muscular/face-and-posterior-neck.manifest.json' with { type: 'json' }
import superficialManifest from '../../public/assets/anatomy/muscular/superficial-face-and-neck.manifest.json' with { type: 'json' }
import swallowingManifest from '../../public/assets/anatomy/muscular/tongue-and-pharynx.manifest.json' with { type: 'json' }
import pharyngealManifest from '../../public/assets/anatomy/muscular/swallowing-muscles.manifest.json' with { type: 'json' }
import hyoidManifest from '../../public/assets/anatomy/muscular/hyoid-muscles.manifest.json' with { type: 'json' }
import lateralNeckManifest from '../../public/assets/anatomy/muscular/lateral-neck-muscles.manifest.json' with { type: 'json' }
import lowerFaceManifest from '../../public/assets/anatomy/muscular/lower-face-expression.manifest.json' with { type: 'json' }
import lipManifest from '../../public/assets/anatomy/muscular/lip-closure.manifest.json' with { type: 'json' }
import glutealManifest from '../../public/assets/anatomy/muscular/gluteal-muscles.manifest.json' with { type: 'json' }
import deepNeckManifest from '../../public/assets/anatomy/muscular/deep-neck-flexors.manifest.json' with { type: 'json' }
import chestWallManifest from '../../public/assets/anatomy/muscular/deep-chest-wall.manifest.json' with { type: 'json' }
import { diaphragmFact, levatorPalpebraeSuperiorisFact } from './upperEyelidAndDiaphragmFacts'
import breathingManifest from '../../public/assets/anatomy/muscular/breathing-muscles.manifest.json' with { type: 'json' }
import upperEyelidManifest from '../../public/assets/anatomy/muscular/upper-eyelid-elevation.manifest.json' with { type: 'json' }
import { extraocularMuscleFacts } from './extraocularMuscleFacts'
import extraocularManifest from '../../public/assets/anatomy/muscular/eye-movement.manifest.json' with { type: 'json' }
import { eyelidMuscleFacts } from './eyelidMuscleFacts'
import eyelidManifest from '../../public/assets/anatomy/muscular/eyelid-muscles.manifest.json' with { type: 'json' }
import { facialExpressionMuscleFacts } from './facialExpressionMuscleFacts'
import facialExpressionManifest from '../../public/assets/anatomy/muscular/facial-expression.manifest.json' with { type: 'json' }
import { masticationMuscleFacts, masticationSubdivisionFacts } from './masticationMuscleFacts'
import jawManifest from '../../public/assets/anatomy/muscular/jaw-muscles.manifest.json' with { type: 'json' }
import { lowerLegMuscleFacts } from './lowerLegMuscleFacts'
import { thighMuscleFacts } from './thighMuscleFacts'
import { footMuscleFacts } from './footMuscleFacts'
import { hipMuscleFacts } from './hipMuscleFacts'
import { torsoBatchFacts } from './torsoBatchFacts'
import lowerLegManifest from '../../public/assets/anatomy/muscular/lower-leg-muscles.manifest.json' with { type: 'json' }
import fibularisLongusManifest from '../../public/assets/anatomy/muscular/fibularis-longus-muscle.manifest.json' with { type: 'json' }
import fibularisBrevisManifest from '../../public/assets/anatomy/muscular/fibularis-brevis-muscle.manifest.json' with { type: 'json' }
import tibialisPosteriorManifest from '../../public/assets/anatomy/muscular/tibialis-posterior-muscle.manifest.json' with { type: 'json' }
import flexorHallucisLongusManifest from '../../public/assets/anatomy/muscular/flexor-hallucis-longus-muscle.manifest.json' with { type: 'json' }
import flexorDigitorumLongusManifest from '../../public/assets/anatomy/muscular/flexor-digitorum-longus-muscle.manifest.json' with { type: 'json' }
import sartoriusManifest from '../../public/assets/anatomy/muscular/sartorius-muscle.manifest.json' with { type: 'json' }
import gracilisManifest from '../../public/assets/anatomy/muscular/gracilis-muscle.manifest.json' with { type: 'json' }
import adductorLongusManifest from '../../public/assets/anatomy/muscular/adductor-longus-muscle.manifest.json' with { type: 'json' }
import adductorBrevisManifest from '../../public/assets/anatomy/muscular/adductor-brevis-muscle.manifest.json' with { type: 'json' }
import pectineusManifest from '../../public/assets/anatomy/muscular/pectineus-muscle.manifest.json' with { type: 'json' }
import abductorHallucisManifest from '../../public/assets/anatomy/muscular/abductor-hallucis-muscle.manifest.json' with { type: 'json' }
import flexorDigitorumBrevisManifest from '../../public/assets/anatomy/muscular/flexor-digitorum-brevis-muscle.manifest.json' with { type: 'json' }
import extensorDigitorumBrevisManifest from '../../public/assets/anatomy/muscular/extensor-digitorum-brevis-muscle.manifest.json' with { type: 'json' }
import extensorHallucisBrevisManifest from '../../public/assets/anatomy/muscular/extensor-hallucis-brevis-muscle.manifest.json' with { type: 'json' }
import adductorHallucisManifest from '../../public/assets/anatomy/muscular/adductor-hallucis-muscle.manifest.json' with { type: 'json' }
import tensorFasciaeLataeManifest from '../../public/assets/anatomy/muscular/tensor-fasciae-latae-muscle.manifest.json' with { type: 'json' }
import quadratusFemorisManifest from '../../public/assets/anatomy/muscular/quadratus-femoris-muscle.manifest.json' with { type: 'json' }
import piriformisManifest from '../../public/assets/anatomy/muscular/piriformis-muscle.manifest.json' with { type: 'json' }
import semitendinosusManifest from '../../public/assets/anatomy/muscular/semitendinosus-muscle.manifest.json' with { type: 'json' }
import semimembranosusManifest from '../../public/assets/anatomy/muscular/semimembranosus-muscle.manifest.json' with { type: 'json' }
import pectoralisMinorManifest from '../../public/assets/anatomy/muscular/pectoralis-minor-muscle.manifest.json' with { type: 'json' }
import rhomboidMajorManifest from '../../public/assets/anatomy/muscular/rhomboid-major-muscle.manifest.json' with { type: 'json' }
import rhomboidMinorManifest from '../../public/assets/anatomy/muscular/rhomboid-minor-muscle.manifest.json' with { type: 'json' }
import serratusPosteriorSuperiorManifest from '../../public/assets/anatomy/muscular/serratus-posterior-superior-muscle.manifest.json' with { type: 'json' }
import serratusPosteriorInferiorManifest from '../../public/assets/anatomy/muscular/serratus-posterior-inferior-muscle.manifest.json' with { type: 'json' }
import subclaviusManifest from '../../public/assets/anatomy/muscular/subclavius-muscle.manifest.json' with { type: 'json' }
import quadratusLumborumManifest from '../../public/assets/anatomy/muscular/quadratus-lumborum-muscle.manifest.json' with { type: 'json' }
import iliacusManifest from '../../public/assets/anatomy/muscular/iliacus-muscle.manifest.json' with { type: 'json' }
import psoasMajorManifest from '../../public/assets/anatomy/muscular/psoas-major-muscle.manifest.json' with { type: 'json' }
import coccygeusManifest from '../../public/assets/anatomy/muscular/coccygeus-muscle.manifest.json' with { type: 'json' }
import adductorMagnusManifest from '../../public/assets/anatomy/muscular/adductor-magnus-muscle.manifest.json' with { type: 'json' }
import extensorDigitorumLongusManifest from '../../public/assets/anatomy/muscular/extensor-digitorum-longus-muscle.manifest.json' with { type: 'json' }
import extensorHallucisLongusManifest from '../../public/assets/anatomy/muscular/extensor-hallucis-longus-muscle.manifest.json' with { type: 'json' }
import fibularisTertiusManifest from '../../public/assets/anatomy/muscular/fibularis-tertius-muscle.manifest.json' with { type: 'json' }
import popliteusManifest from '../../public/assets/anatomy/muscular/popliteus-muscle.manifest.json' with { type: 'json' }
import { gastrocnemiusFacts } from './gastrocnemiusFacts'
import gastrocnemiusManifest from '../../public/assets/anatomy/muscular/gastrocnemius.manifest.json' with { type: 'json' }
import { shoulderBackPartFacts } from './shoulderBackPartFacts'
import shoulderBackPartManifest from '../../public/assets/anatomy/muscular/shoulder-back-parts.manifest.json' with { type: 'json' }
import { pectoralisPartFacts } from './pectoralisPartFacts'
import pectoralisPartManifest from '../../public/assets/anatomy/muscular/pectoralis-parts.manifest.json' with { type: 'json' }
import { upperArmHeadFacts, type UpperArmHeadFact } from './upperArmHeadFacts'
import upperArmHeadManifest from '../../public/assets/anatomy/muscular/upper-arm-heads.manifest.json' with { type: 'json' }
import { armFlexorFacts } from './armFlexorFacts'
import armFlexorManifest from '../../public/assets/anatomy/muscular/arm-flexors.manifest.json' with { type: 'json' }
import { forearmSuperficialFacts } from './forearmSuperficialFacts'
import palmarisLongusManifest from '../../public/assets/anatomy/muscular/palmaris-longus-muscle.manifest.json' with { type: 'json' }
import flexorCarpiRadialisManifest from '../../public/assets/anatomy/muscular/flexor-carpi-radialis-muscle.manifest.json' with { type: 'json' }
import extensorCarpiRadialisLongusManifest from '../../public/assets/anatomy/muscular/extensor-carpi-radialis-longus-muscle.manifest.json' with { type: 'json' }
import extensorCarpiRadialisBrevisManifest from '../../public/assets/anatomy/muscular/extensor-carpi-radialis-brevis-muscle.manifest.json' with { type: 'json' }
import extensorDigitorumManifest from '../../public/assets/anatomy/muscular/extensor-digitorum-muscle.manifest.json' with { type: 'json' }
import extensorDigitiMinimiManifest from '../../public/assets/anatomy/muscular/extensor-digiti-minimi-muscle.manifest.json' with { type: 'json' }
import extensorCarpiUlnarisManifest from '../../public/assets/anatomy/muscular/extensor-carpi-ulnaris-muscle.manifest.json' with { type: 'json' }
import flexorCarpiUlnarisManifest from '../../public/assets/anatomy/muscular/flexor-carpi-ulnaris-muscle.manifest.json' with { type: 'json' }
import abductorPollicisLongusManifest from '../../public/assets/anatomy/muscular/abductor-pollicis-longus-muscle.manifest.json' with { type: 'json' }
import extensorIndicisManifest from '../../public/assets/anatomy/muscular/extensor-indicis-muscle.manifest.json' with { type: 'json' }
import extensorPollicisBrevisManifest from '../../public/assets/anatomy/muscular/extensor-pollicis-brevis-muscle.manifest.json' with { type: 'json' }
import extensorPollicisLongusManifest from '../../public/assets/anatomy/muscular/extensor-pollicis-longus-muscle.manifest.json' with { type: 'json' }
import flexorPollicisLongusManifest from '../../public/assets/anatomy/muscular/flexor-pollicis-longus-muscle.manifest.json' with { type: 'json' }
import flexorDigitorumProfundusManifest from '../../public/assets/anatomy/muscular/flexor-digitorum-profundus-muscle.manifest.json' with { type: 'json' }
import flexorDigitorumSuperficialisManifest from '../../public/assets/anatomy/muscular/flexor-digitorum-superficialis-muscle.manifest.json' with { type: 'json' }
import anconeusManifest from '../../public/assets/anatomy/muscular/anconeus-muscle.manifest.json' with { type: 'json' }
import pronatorQuadratusManifest from '../../public/assets/anatomy/muscular/pronator-quadratus-muscle.manifest.json' with { type: 'json' }
import hypothenarManifest from '../../public/assets/anatomy/muscular/hypothenar-muscles.manifest.json' with { type: 'json' }
import muscularManifestJson from '../../public/assets/anatomy/muscular/manifest.json' with { type: 'json' }
import { m3HeadNeckStructures } from './m3HeadNeckStructures'

export type DescriptiveRegion = {
  readonly id: string
  readonly label: string
}

type MuscularManifestMesh = {
  readonly assetId: string
  readonly structureId: string
  readonly sourceMeshId: string
  readonly nodePath?: string
  readonly format: string
  readonly url: string
  readonly laterality: MuscleLaterality
  readonly sha256: string
}

type MuscularManifest = {
  readonly dataset: string
  readonly runtime: { readonly sha256: string }
  readonly meshes: readonly MuscularManifestMesh[]
}

const muscularManifest = muscularManifestJson as MuscularManifest
const manifestStructureIds = new Set(muscularManifest.meshes.map((mesh) => mesh.structureId))
const expectedMuscleIds = MUSCLE_GROUP_SLUGS.flatMap((slug) => MUSCLE_SIDES.map((side) => createMuscleId(slug, side)))

if (muscularManifest.meshes.length !== expectedMuscleIds.length) {
  throw new Error(
    `Bot2 muscular manifest must contain ${expectedMuscleIds.length} meshes; found ${muscularManifest.meshes.length}.`,
  )
}
for (const id of expectedMuscleIds) {
  if (!manifestStructureIds.has(id)) {
    throw new Error(`Bot2 muscular manifest is missing a mesh for "${id}".`)
  }
}

function meshAssociationsFor(id: AnatomyId, manifest: MuscularManifest = muscularManifest): readonly MeshAssociation[] {
  return manifest.meshes
    .filter((mesh) => mesh.structureId === id)
    .map((mesh) => ({
      id: mesh.assetId,
      source: manifest.dataset,
      sourceMeshId: mesh.sourceMeshId,
      format: mesh.format as MeshAssociation['format'],
      url: mesh.url,
      nodePath: mesh.nodePath,
      sha256: mesh.sha256,
      runtimeSha256: manifest.runtime.sha256,
    }))
}

type SourceKey = 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8' | 's9' | 's10' | 's11' | 's12' | 's13'

type SourceDefinition = {
  readonly title: string
  readonly publisher: string
  readonly url: string
}

const SOURCES: Readonly<Record<SourceKey, SourceDefinition>> = {
  s1: {
    title: 'Anatomy & Physiology 2e: 11.4 Axial Muscles of the Abdominal Wall and Thorax',
    publisher: 'OpenStax, Rice University',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax',
  },
  s2: {
    title: 'Anatomy & Physiology 2e: 11.5 Muscles of the Pectoral Girdle and Upper Limbs',
    publisher: 'OpenStax, Rice University',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs',
  },
  s3: {
    title: 'Anatomy, Thorax, Pectoralis Major',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK525991/',
  },
  s4: {
    title: 'Anatomy, Back, Latissimus Dorsi',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK448120/',
  },
  s5: {
    title: 'Anatomy, Shoulder and Upper Limb, Deltoid Muscle',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK537056/',
  },
  s6: {
    title: 'Anatomy, Back, Trapezius',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK518994/',
  },
  s7: {
    title: 'Anatomy, Rotator Cuff',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK441844/',
  },
  s8: {
    title: 'Anatomy, Thorax, Serratus Anterior Muscles',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK531457/',
  },
  s9: {
    title: 'Anatomy, Shoulder and Upper Limb, Biceps Muscle',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK519538/',
  },
  s10: {
    title: 'Anatomy, Shoulder and Upper Limb, Triceps Muscle',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK536996/',
  },
  s11: {
    title: 'Anatomy, Abdomen and Pelvis, Rectus Sheath',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK537153/',
  },
  s12: {
    title: 'Anatomy, Abdomen and Pelvis: Anterolateral Abdominal Wall',
    publisher: 'StatPearls, NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK525975/',
  },
  s13: {
    title: 'FMA terms via EBI OLS4',
    publisher: 'FMA via EBI OLS4',
    url: 'https://www.ebi.ac.uk/ols4/api/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma9627',
  },
}

const fmaTermUrl = (fmaId: string): string =>
  `https://www.ebi.ac.uk/ols4/api/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252F${fmaId.toLowerCase()}`

type SourceClaim = {
  readonly key: SourceKey
  readonly supports: readonly AnatomyReferenceClaimField[]
}

const detailedClaims: Readonly<Record<FoundationMuscleGroup, readonly SourceClaim[]>> = {
  'pectoralis-major': [{ key: 's3', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  'latissimus-dorsi': [{ key: 's4', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  deltoid: [{ key: 's5', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  trapezius: [{ key: 's6', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  supraspinatus: [{ key: 's7', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  infraspinatus: [{ key: 's7', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  'teres-minor': [{ key: 's7', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  subscapularis: [{ key: 's7', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  'serratus-anterior': [{ key: 's8', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  'biceps-brachii': [{ key: 's9', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  'triceps-brachii': [{ key: 's10', supports: ['origin', 'insertion', 'action', 'innervation'] }],
  'rectus-abdominis': [
    { key: 's1', supports: ['origin', 'insertion', 'action'] },
    { key: 's11', supports: ['location', 'action', 'innervation'] },
  ],
  'external-oblique': [
    { key: 's1', supports: ['origin', 'insertion', 'action'] },
    { key: 's12', supports: ['location', 'insertion', 'action', 'innervation'] },
  ],
}

export const MUSCLE_GROUP_FMA_IDS: Readonly<Record<FoundationMuscleGroup, string>> = {
  'pectoralis-major': 'fma9627',
  'latissimus-dorsi': 'fma13357',
  deltoid: 'fma32521',
  trapezius: 'fma9626',
  supraspinatus: 'fma9629',
  infraspinatus: 'fma32546',
  'teres-minor': 'fma32550',
  subscapularis: 'fma13413',
  'serratus-anterior': 'fma13397',
  'biceps-brachii': 'fma37670',
  'triceps-brachii': 'fma37688',
  'rectus-abdominis': 'fma9628',
  'external-oblique': 'fma13335',
}

export const ROTATOR_CUFF_GROUP_SLUGS = [
  'supraspinatus',
  'infraspinatus',
  'teres-minor',
  'subscapularis',
] as const satisfies readonly MuscleGroupSlug[]

type MuscleDefinition = {
  readonly slug: FoundationMuscleGroup
  readonly name: string
  readonly sideFma: Readonly<Record<MuscleSide, string>>
  readonly aliases: readonly string[]
  readonly region: string
  readonly subgroup?: string
  readonly location: string
  readonly origin: string
  readonly insertion: string
  readonly primaryActions: readonly string[]
  readonly secondaryActions?: readonly string[]
  readonly innervation: string
  readonly descriptiveRegions?: readonly DescriptiveRegion[]
  readonly overviewSource: SourceKey
}

const definitions: readonly MuscleDefinition[] = [
  {
    slug: 'pectoralis-major',
    name: 'Pectoralis major',
    sideFma: { right: 'fma13373', left: 'fma13374' },
    aliases: ['Pectoralis major muscle', 'Musculus pectoralis major'],
    region: 'Thorax',
    location: 'Thick fan-shaped muscle of the superior anterior thorax and anterior axillary wall.',
    origin: 'Medial half of the clavicle, sternum, upper costal cartilages 1–7, and external oblique aponeurosis.',
    insertion: 'Lateral lip of the intertubercular sulcus of the humerus.',
    primaryActions: ['Arm flexion', 'Arm adduction', 'Medial rotation of the arm'],
    secondaryActions: ['Clavicular head flexes the extended arm', 'Sternocostal portion extends the flexed arm'],
    innervation: 'Lateral pectoral nerve to the clavicular head; medial pectoral nerve to the sternocostal head.',
    descriptiveRegions: [
      { id: 'clavicular-head', label: 'Clavicular head' },
      { id: 'sternocostal-head', label: 'Sternocostal head' },
      { id: 'abdominal-part', label: 'Abdominal part (variable)' },
    ],
    overviewSource: 's2',
  },
  {
    slug: 'latissimus-dorsi',
    name: 'Latissimus dorsi',
    sideFma: { right: 'fma13358', left: 'fma13359' },
    aliases: ['Latissimus dorsi muscle', 'Musculus latissimus dorsi'],
    region: 'Back',
    location: 'Broad triangular superficial muscle of the inferior and mid back; forms the posterior axillary fold with teres major.',
    origin: 'Spinous processes T7–T12, thoracolumbar fascia to lower thoracic, lumbar, and sacral spinous processes, posterior iliac crest, lower 3–4 ribs, and (variably) the inferior angle of the scapula.',
    insertion: 'Floor of the intertubercular sulcus of the humerus.',
    primaryActions: ['Humeral extension', 'Humeral adduction', 'Medial rotation of the humerus'],
    secondaryActions: ['Trunk elevation in climbing', 'Assistance in forced expiration'],
    innervation: 'Thoracodorsal nerve, posterior cord, C6–C8 with C7 predominant.',
    descriptiveRegions: [
      { id: 'costal-attachments', label: 'Costal attachments (descriptive)' },
      { id: 'vertebral-attachments', label: 'Vertebral attachments (descriptive)' },
      { id: 'scapular-attachments', label: 'Scapular attachments (descriptive)' },
      { id: 'fiber-orientation-regions', label: 'Fiber-orientation regions (descriptive only)' },
    ],
    overviewSource: 's2',
  },
  {
    slug: 'deltoid',
    name: 'Deltoid',
    sideFma: { right: 'fma32542', left: 'fma32543' },
    aliases: ['Deltoid muscle', 'Deltoideus', 'Delt'],
    region: 'Shoulder',
    location: 'Thick triangular cap over the glenohumeral joint, superficial to the joint and mirroring the trapezius distal insertion.',
    origin: 'Lateral third of the clavicle, superior acromion, and spine of the scapula.',
    insertion: 'Deltoid tuberosity of the humerus.',
    primaryActions: ['Abduction of the arm after about 15 degrees', 'Stabilization of the glenohumeral joint'],
    secondaryActions: ['Anterior part flexes and medially rotates', 'Middle part abducts', 'Posterior part extends and laterally rotates'],
    innervation: 'Axillary nerve, anterior and posterior branches, C5–C6.',
    descriptiveRegions: [
      { id: 'anterior-clavicular', label: 'Anterior (clavicular) part' },
      { id: 'middle-acromial', label: 'Middle (acromial) part' },
      { id: 'posterior-spinal', label: 'Posterior (spinal) part' },
    ],
    overviewSource: 's2',
  },
  {
    slug: 'trapezius',
    name: 'Trapezius',
    sideFma: { right: 'fma13419', left: 'fma13420' },
    aliases: ['Trapezius muscle', 'Musculus trapezius'],
    region: 'Back',
    location: 'Broad superficial triangular muscle of the upper back and neck, extending from the occiput and nuchal ligament to the scapula and clavicle.',
    origin: 'External occipital protuberance, superior nuchal line, ligamentum nuchae, and spinous processes C7–T12.',
    insertion: 'Lateral third of the clavicle, acromion, and spine of the scapula.',
    primaryActions: ['Scapular elevation', 'Scapular retraction', 'Scapular depression', 'Upward rotation of the scapula'],
    secondaryActions: ['Upper fibers extend the neck', 'Scapular stabilization'],
    innervation: 'Motor: spinal accessory nerve (CN XI). Sensory/proprioception: ventral rami C3–C4.',
    descriptiveRegions: [
      { id: 'descending-upper', label: 'Descending (upper) part' },
      { id: 'transverse-middle', label: 'Transverse (middle) part' },
      { id: 'ascending-lower', label: 'Ascending (lower) part' },
    ],
    overviewSource: 's2',
  },
  {
    slug: 'supraspinatus',
    name: 'Supraspinatus',
    sideFma: { right: 'fma32544', left: 'fma32545' },
    aliases: ['Supraspinatus muscle'],
    region: 'Shoulder',
    subgroup: 'Rotator cuff',
    location: 'Supraspinous fossa superior to the scapular spine, deep to trapezius; a rotator cuff muscle.',
    origin: 'Supraspinous fossa.',
    insertion: 'Superior facet of the greater tubercle of the humerus.',
    primaryActions: ['Initiates abduction from 0–15 degrees', 'Compresses and stabilizes the humeral head'],
    secondaryActions: ['Assists deltoid'],
    innervation: 'Suprascapular nerve, C5–C6.',
    overviewSource: 's2',
  },
  {
    slug: 'infraspinatus',
    name: 'Infraspinatus',
    sideFma: { right: 'fma32547', left: 'fma32548' },
    aliases: ['Infraspinatus muscle'],
    region: 'Shoulder',
    subgroup: 'Rotator cuff',
    location: 'Infraspinous fossa inferior to the scapular spine; a rotator cuff muscle.',
    origin: 'Infraspinous fossa.',
    insertion: 'Greater tubercle of the humerus inferior to supraspinatus.',
    primaryActions: ['Lateral (external) rotation of the humerus', 'Glenohumeral joint stabilization'],
    innervation: 'Suprascapular nerve, C5–C6.',
    overviewSource: 's2',
  },
  {
    slug: 'teres-minor',
    name: 'Teres minor',
    sideFma: { right: 'fma32553', left: 'fma32554' },
    aliases: ['Teres minor muscle'],
    region: 'Shoulder',
    subgroup: 'Rotator cuff',
    location: 'Narrow muscle on the lateral border of the posterior scapula, deep to deltoid; a rotator cuff muscle, distinct from teres major.',
    origin: 'Lateral border of the scapula inferior to the infraglenoid tubercle.',
    insertion: 'Greater tubercle of the humerus inferior to infraspinatus.',
    primaryActions: ['Lateral rotation', 'Weak extension', 'Glenohumeral joint stabilization'],
    innervation: 'Axillary nerve, C5–C6.',
    overviewSource: 's2',
  },
  {
    slug: 'subscapularis',
    name: 'Subscapularis',
    sideFma: { right: 'fma13414', left: 'fma13415' },
    aliases: ['Subscapularis muscle'],
    region: 'Shoulder',
    subgroup: 'Rotator cuff',
    location: 'Anterior scapular surface in the subscapular fossa and posterior wall of the axilla; the deepest rotator cuff muscle.',
    origin: 'Subscapular fossa.',
    insertion: 'Lesser tubercle of the humerus.',
    primaryActions: ['Medial (internal) rotation of the humerus', 'Humeral head stabilization', 'Resistance to anterior dislocation'],
    innervation: 'Upper and lower subscapular nerves, posterior cord, C5–C7.',
    descriptiveRegions: [
      { id: 'upper-fiber-region', label: 'Upper fiber region (descriptive only)' },
      { id: 'lower-fiber-region', label: 'Lower fiber region (descriptive only)' },
    ],
    overviewSource: 's2',
  },
  {
    slug: 'serratus-anterior',
    name: 'Serratus anterior',
    sideFma: { right: 'fma13398', left: 'fma13399' },
    aliases: ['Serratus anterior muscle', 'Boxer’s muscle'],
    region: 'Thorax',
    location: 'Lateral thoracic wall, deep to the scapula and subscapularis and superficial to the ribs; digitated.',
    origin: 'Muscle slips from ribs 1–8 or 1–9.',
    insertion: 'Anterior and costal surface of the medial (vertebral) border of the scapula, especially the inferior angle.',
    primaryActions: ['Scapular protraction', 'Upward rotation of the scapula', 'Holding the scapula to the thorax'],
    secondaryActions: ['Rib elevation and assistance in inspiration when the shoulder girdle is fixed'],
    innervation: 'Long thoracic nerve, C5–C7.',
    descriptiveRegions: [
      { id: 'superior-part', label: 'Superior part (descriptive, not FMA part class)' },
      { id: 'intermediate-part', label: 'Intermediate part (descriptive, not FMA part class)' },
      { id: 'inferior-part', label: 'Inferior part (descriptive, not FMA part class)' },
      { id: 'rib-digitation-regions', label: 'Rib digitations (never selectable)' },
    ],
    overviewSource: 's2',
  },
  {
    slug: 'biceps-brachii',
    name: 'Biceps brachii',
    sideFma: { right: 'fma37671', left: 'fma37672' },
    aliases: ['Biceps', 'biceps brachii muscle', 'caput longum/breve'],
    region: 'Upper limb',
    location: 'Anterior flexor compartment of the arm; crosses the shoulder and elbow with two proximal tendons.',
    origin: 'Long head: supraglenoid tubercle and superior glenoid labrum. Short head: coracoid process.',
    insertion: 'Radial tuberosity and bicipital aponeurosis to the medial forearm fascia.',
    primaryActions: ['Forearm supination', 'Elbow flexion'],
    secondaryActions: ['Weak shoulder flexion'],
    innervation: 'Musculocutaneous nerve, lateral cord, C5–C6.',
    descriptiveRegions: [
      { id: 'long-head', label: 'Long head (fma37683)' },
      { id: 'short-head', label: 'Short head (fma37682)' },
    ],
    overviewSource: 's2',
  },
  {
    slug: 'triceps-brachii',
    name: 'Triceps brachii',
    sideFma: { right: 'fma37689', left: 'fma37690' },
    aliases: ['Triceps', 'triceps brachii muscle'],
    region: 'Upper limb',
    location: 'Posterior extensor compartment of the arm; the radial groove lies between the lateral and medial heads.',
    origin: 'Long head: infraglenoid tubercle. Lateral head: posterior humerus superior to the radial groove. Medial head: posterior humerus inferior to the radial groove and intermuscular septum.',
    insertion: 'Olecranon of the ulna.',
    primaryActions: ['Forearm extension at the elbow'],
    secondaryActions: ['Long head assists shoulder extension and adduction and stabilizes the humeral head'],
    innervation: 'Radial nerve, C6–C8.',
    descriptiveRegions: [
      { id: 'long-head', label: 'Long head (fma37692)' },
      { id: 'medial-head', label: 'Medial head (fma37693)' },
      { id: 'lateral-head', label: 'Lateral head (fma37694)' },
    ],
    overviewSource: 's2',
  },
  {
    slug: 'rectus-abdominis',
    name: 'Rectus abdominis',
    sideFma: { right: 'fma13377', left: 'fma13378' },
    aliases: ['Rectus abdominis muscle'],
    region: 'Abdomen',
    location: 'Paired vertical muscles of the anterior abdominal wall within the rectus sheath, on either side of the linea alba; the linea alba itself is not a muscle.',
    origin: 'Pubic crest and pubic symphysis.',
    insertion: 'Xiphoid process/sternum and costal cartilages 5–7.',
    primaryActions: ['Trunk and lumbar flexion', 'Abdominal compression', 'Increased intra-abdominal pressure', 'Pelvic stabilization'],
    innervation: 'Thoracoabdominal nerves T7–T11 and subcostal nerve T12.',
    descriptiveRegions: [
      { id: 'tendinous-intersections', label: 'Tendinous intersections (collagen bands, never selectable)' },
    ],
    overviewSource: 's1',
  },
  {
    slug: 'external-oblique',
    name: 'External oblique',
    sideFma: { right: 'fma13336', left: 'fma13337' },
    aliases: ['External abdominal oblique muscle', 'obliquus externus abdominis'],
    region: 'Abdomen',
    location: 'Most superficial and largest anterolateral abdominal wall muscle; fibers run inferomedially.',
    origin: 'External surfaces of ribs 5–12.',
    insertion: 'Anterior half of the iliac crest; aponeurosis to the linea alba and anterior rectus sheath, with inguinal ligament contribution.',
    primaryActions: ['Bilateral trunk flexion', 'Abdominal compression'],
    secondaryActions: ['Unilateral ipsilateral lateral flexion', 'Unilateral contralateral trunk rotation'],
    innervation: 'Anterior rami T7–T12; lower wall also via iliohypogastric and ilioinguinal nerves from T12–L1.',
    descriptiveRegions: [
      { id: 'aponeurosis', label: 'Aponeurosis (derived structure, never selectable)' },
      { id: 'inguinal-ligament', label: 'Inguinal ligament (derived structure, never selectable)' },
    ],
    overviewSource: 's1',
  },
]

function createReferences(definition: MuscleDefinition, side: MuscleSide): readonly AnatomyReference[] {
  const prefix = `m2-ref-${definition.slug}-${side}`
  const sideFma = definition.sideFma[side]
  const overview = SOURCES[definition.overviewSource]
  const references: AnatomyReference[] = [{
    id: `${prefix}-overview`,
    title: overview.title,
    publisher: overview.publisher,
    url: overview.url,
    supports: ['location', 'action'],
    reviewStatus: 'reviewed',
  }]

  detailedClaims[definition.slug].forEach(({ key, supports }) => {
    const source = SOURCES[key]
    references.push({
      id: `${prefix}-${key}`,
      title: source.title,
      publisher: source.publisher,
      url: source.url,
      supports,
      reviewStatus: 'reviewed',
    })
  })

  references.push({
    id: `${prefix}-fma`,
    title: `FMA ${sideFma}: ${side} ${definition.name}`,
    publisher: 'FMA via EBI OLS4',
    url: fmaTermUrl(sideFma),
    supports: ['relationship'],
    reviewStatus: 'reviewed',
  })

  return references
}

function createMuscleStructures(): readonly AnatomyStructure[] {
  const bySlug = new Map<MuscleGroupSlug, MuscleDefinition>(definitions.map((definition) => [definition.slug, definition]))

  return MUSCLE_GROUP_SLUGS.flatMap((slug) => {
    const definition = bySlug.get(slug)
    if (!definition) throw new Error(`Missing muscle definition for "${slug}".`)

    return MUSCLE_SIDES.map((side): AnatomyStructure => {
      const id = createAnatomyId(createMuscleId(slug, side))
      const oppositeSide: MuscleSide = side === 'left' ? 'right' : 'left'
      const oppositeId = createAnatomyId(createMuscleId(slug, oppositeSide))

      return {
        id,
        name: definition.name,
        sourceName: `FMA ${definition.sideFma[side]}`,
        system: 'Muscular',
        region: definition.region,
        subgroup: definition.subgroup,
        laterality: side,
        externalIds: [{ system: 'FMA', identifier: definition.sideFma[side] }],
        meshAssociations: meshAssociationsFor(id),
        location: definition.location,
        origin: definition.origin,
        insertion: definition.insertion,
        actions: {
          primary: definition.primaryActions,
          secondary: definition.secondaryActions,
        },
        innervation: definition.innervation,
        aliases: definition.aliases,
        descriptiveRegions: definition.descriptiveRegions,
        relationships: [{ type: 'paired-with', targetId: oppositeId }],
        selectable: true,
        visualProfileId: createMuscleProfileId(slug, side),
        assetReadiness: 'available',
        references: createReferences(definition, side),
      }
    })
  })
}

// Identify the host separately from the publisher of the underlying research.
function citationHost(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '')
  if (host === 'anatomy.ttuhscep.edu') return 'Texas Tech University Health Sciences Center El Paso'
  if (host === 'kenhub.com') return 'Kenhub'
  if (host.endsWith('.ncbi.nlm.nih.gov')) return host.startsWith('pubmed.') ? 'PubMed' : 'NCBI'
  return host
}

function createSourcedMuscles(
  group: MuscleGroupSlug,
  facts: Readonly<Record<string, UpperArmHeadFact & { fmaTermId?: string }>>,
  manifest: MuscularManifest,
  subdivisionRole: 'selectable-head' | 'selectable-part' | undefined,
  region: string,
  lateralities: readonly MuscleLaterality[] = MUSCLE_SIDES,
): AnatomyStructure[] {
  return Object.entries(facts).flatMap(([slug, fact]) => lateralities.map(side => {
    const subdivision = subdivisionRole ? slug : undefined
    const fma = side === 'unpaired' ? fact.fmaTermId : fact.fmaInstanceIds?.[side]
    const sideFma = fma?.replace(':', '').toLowerCase()
    const id = createAnatomyId(createMuscleId(group, side, subdivision))
    const parentId = subdivisionRole ? createAnatomyId(createMuscleId(group, side)) : undefined
    const oppositeId = createAnatomyId(createMuscleId(group, side === 'left' ? 'right' : 'left', subdivision))
    const references = fact.sources.filter(source => side !== 'unpaired' || subdivisionRole ||
      source.fields.some(field => field !== 'name')).map((source, index): AnatomyReference => ({
      id: id + ':reference:' + index,
      title: source.fields.includes('name') ? 'FIPAT TA2 · ' + fact.ta2Id : 'Anatomy reference · ' + citationHost(source.url),
      publisher: source.fields.includes('name') ? 'FIPAT' : citationHost(source.url),
      url: source.url,
      supports: source.fields.flatMap<AnatomyReferenceClaimField>(field =>
        field === 'actions' ? ['action'] : field === 'name' ? (subdivisionRole ? ['subdivision', 'relationship'] : side === 'unpaired' ? [] : ['relationship']) : [field]),
      reviewStatus: 'reviewed',
    }))
    return {
      id,
      parentId,
      name: fact.name,
      aliases: fact.aliases,
      laterality: side,
      system: 'Muscular',
      region,
      location: fact.location,
      origin: fact.origin,
      insertion: fact.insertion,
      actions: { primary: fact.actions },
      innervation: fact.innervation,
      externalIds: sideFma ? [{ system: 'FMA', identifier: sideFma }] : undefined,
      relationships: parentId ? [{ type: 'subdivision-of', targetId: parentId }]
        : side === 'unpaired' ? undefined : [{ type: 'paired-with', targetId: oppositeId }],
      subdivisionRole,
      assetReadiness: 'available',
      meshAssociations: meshAssociationsFor(id, manifest),
      selectable: true,
      visualProfileId: createMuscleProfileId(group, side, subdivision),
      references,
    } satisfies AnatomyStructure
  }))
}

export const upperArmHeadStructures = [
  ...createSourcedMuscles('biceps-brachii', upperArmHeadFacts['biceps-brachii'], upperArmHeadManifest as MuscularManifest, 'selectable-head', 'Arm'),
  ...createSourcedMuscles('triceps-brachii', upperArmHeadFacts['triceps-brachii'], upperArmHeadManifest as MuscularManifest, 'selectable-head', 'Arm'),
]

const armFlexorStructures = (['brachialis', 'brachioradialis', 'coracobrachialis'] as const)
  .flatMap(group => createSourcedMuscles(group, { whole: armFlexorFacts[group] },
    armFlexorManifest as MuscularManifest, undefined, 'Arm'))

const anconeusStructures = createSourcedMuscles('anconeus', {
  whole: {
    name: 'Anconeus',
    aliases: ['Anconeus muscle', 'Anconaeus'],
    location: 'Small triangular muscle at the back and outer side of the elbow.',
    origin: 'Posterior aspect of the lateral epicondyle of the humerus.',
    insertion: 'Lateral olecranon and adjacent upper posterior ulna.',
    actions: ['Assists elbow extension', 'Helps stabilize the elbow'],
    innervation: 'Mainly a branch of the radial nerve to triceps and anconeus. A contribution from the posterior interosseous nerve has also been observed.',
    ta2Id: 2510,
    fmaTermId: 'FMA:37704',
    fmaInstanceIds: { left: 'FMA:37706', right: 'FMA:37705' },
    inheritedFields: [],
    sources: [
      { url: 'https://ta2viewer.openanatomy.org/?id=2510', fields: ['name'] },
      { url: 'https://www.sciencedirect.com/science/article/pii/S0940960212000933', fields: ['location', 'origin', 'insertion'] },
      { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9989790/', fields: ['insertion'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/27573695/', fields: ['actions'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/27245451/', fields: ['actions'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/33881559/', fields: ['innervation'] },
    ],
  },
}, anconeusManifest as MuscularManifest, undefined, 'Arm')

const pronatorQuadratusStructures = createSourcedMuscles('pronator-quadratus', {
  whole: {
    name: 'Pronator quadratus',
    aliases: ['Pronator quadratus muscle'],
    location: 'Flat muscle deep in the front of the distal forearm, spanning the ulna and radius.',
    origin: 'Anterior surface of the distal ulnar shaft.',
    insertion: 'Anterior surface of the distal radial shaft.',
    actions: ['Pronates the forearm', 'Deep fibers help stabilize the distal radioulnar joint'],
    innervation: 'Anterior interosseous nerve, a branch of the median nerve.',
    ta2Id: 2493,
    fmaInstanceIds: { left: 'FMA:38455', right: 'FMA:38454' },
    inheritedFields: [],
    sources: [
      { url: 'https://ta2viewer.openanatomy.org/?id=2493', fields: ['name'] },
      { url: 'https://link.springer.com/article/10.1186/s12891-025-08914-3', fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/27446787/', fields: ['location', 'origin', 'insertion', 'innervation'] },
    ],
  },
}, pronatorQuadratusManifest as MuscularManifest, undefined, 'Arm')

const palmarisLongusStructures = createSourcedMuscles('palmaris-longus', {
  whole: forearmSuperficialFacts['palmaris-longus'],
}, palmarisLongusManifest as MuscularManifest, undefined, 'Arm')

const flexorCarpiRadialisStructures = createSourcedMuscles('flexor-carpi-radialis', {
  whole: forearmSuperficialFacts['flexor-carpi-radialis'],
}, flexorCarpiRadialisManifest as MuscularManifest, undefined, 'Arm')

const extensorCarpiRadialisLongusStructures = createSourcedMuscles('extensor-carpi-radialis-longus', {
  whole: forearmSuperficialFacts['extensor-carpi-radialis-longus'],
}, extensorCarpiRadialisLongusManifest as MuscularManifest, undefined, 'Arm')

const extensorCarpiRadialisBrevisStructures = createSourcedMuscles('extensor-carpi-radialis-brevis', {
  whole: forearmSuperficialFacts['extensor-carpi-radialis-brevis'],
}, extensorCarpiRadialisBrevisManifest as MuscularManifest, undefined, 'Arm')

const extensorDigitorumStructures = createSourcedMuscles('extensor-digitorum', {
  whole: forearmSuperficialFacts['extensor-digitorum'],
}, extensorDigitorumManifest as MuscularManifest, undefined, 'Arm')

const extensorDigitiMinimiStructures = createSourcedMuscles('extensor-digiti-minimi', {
  whole: forearmSuperficialFacts['extensor-digiti-minimi'],
}, extensorDigitiMinimiManifest as MuscularManifest, undefined, 'Arm')

const extensorCarpiUlnarisStructures = createSourcedMuscles('extensor-carpi-ulnaris', {
  whole: forearmSuperficialFacts['extensor-carpi-ulnaris'],
}, extensorCarpiUlnarisManifest as MuscularManifest, undefined, 'Arm')

const flexorCarpiUlnarisStructures = createSourcedMuscles('flexor-carpi-ulnaris', {
  whole: forearmSuperficialFacts['flexor-carpi-ulnaris'],
}, flexorCarpiUlnarisManifest as MuscularManifest, undefined, 'Arm')

const abductorPollicisLongusStructures = createSourcedMuscles('abductor-pollicis-longus', {
  whole: forearmSuperficialFacts['abductor-pollicis-longus'],
}, abductorPollicisLongusManifest as MuscularManifest, undefined, 'Arm')
const extensorIndicisStructures = createSourcedMuscles('extensor-indicis', {
  whole: forearmSuperficialFacts['extensor-indicis'],
}, extensorIndicisManifest as MuscularManifest, undefined, 'Arm')
const extensorPollicisBrevisStructures = createSourcedMuscles('extensor-pollicis-brevis', {
  whole: forearmSuperficialFacts['extensor-pollicis-brevis'],
}, extensorPollicisBrevisManifest as MuscularManifest, undefined, 'Arm')
const extensorPollicisLongusStructures = createSourcedMuscles('extensor-pollicis-longus', {
  whole: forearmSuperficialFacts['extensor-pollicis-longus'],
}, extensorPollicisLongusManifest as MuscularManifest, undefined, 'Arm')
const flexorPollicisLongusStructures = createSourcedMuscles('flexor-pollicis-longus', {
  whole: forearmSuperficialFacts['flexor-pollicis-longus'],
}, flexorPollicisLongusManifest as MuscularManifest, undefined, 'Arm')
const flexorDigitorumProfundusStructures = createSourcedMuscles('flexor-digitorum-profundus', {
  whole: forearmSuperficialFacts['flexor-digitorum-profundus'],
}, flexorDigitorumProfundusManifest as MuscularManifest, undefined, 'Arm')
const flexorDigitorumSuperficialisStructures = createSourcedMuscles('flexor-digitorum-superficialis', {
  whole: forearmSuperficialFacts['flexor-digitorum-superficialis'],
}, flexorDigitorumSuperficialisManifest as MuscularManifest, undefined, 'Arm')

const handAnatomyTable = 'https://anatomy.ttuhscep.edu/musculoskeletal_system/hand_tables.html'
const hypothenarStructures = createSourcedMuscles('abductor-digiti-minimi-of-hand', {
  whole: {
    name: 'Abductor digiti minimi of hand',
    aliases: ['Abductor digiti minimi', 'Abductor digiti minimi muscle of hand'],
    location: 'Superficial muscle of the hypothenar eminence along the little-finger side of the palm.',
    origin: 'Pisiform and the adjacent flexor carpi ulnaris tendon.',
    insertion: 'Ulnar side of the base of the little finger’s proximal phalanx.',
    actions: ['Abducts the little finger'],
    innervation: 'Deep branch of the ulnar nerve.',
    ta2Id: 2529,
    fmaInstanceIds: { left: 'FMA:37397', right: 'FMA:37396' },
    inheritedFields: [],
    sources: [
      { url: 'https://ta2viewer.openanatomy.org/?id=2529', fields: ['name'] },
      { url: handAnatomyTable, fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
      { url: 'https://www.ncbi.nlm.nih.gov/books/NBK537229/', fields: ['location', 'origin', 'insertion', 'actions'] },
    ],
  },
}, hypothenarManifest as MuscularManifest, undefined, 'Hand')

export const pectoralisPartStructures = createSourcedMuscles(
  'pectoralis-major', pectoralisPartFacts, pectoralisPartManifest as MuscularManifest, 'selectable-part', 'Thorax',
)

export const deltoidPartStructures = createSourcedMuscles(
  'deltoid', shoulderBackPartFacts.deltoid, shoulderBackPartManifest as MuscularManifest, 'selectable-part', 'Shoulder',
)

export const trapeziusPartStructures = createSourcedMuscles(
  'trapezius', shoulderBackPartFacts.trapezius, shoulderBackPartManifest as MuscularManifest, 'selectable-part', 'Back',
)

export const gastrocnemiusStructures = [
  ...createSourcedMuscles('gastrocnemius', { whole: gastrocnemiusFacts.whole },
    gastrocnemiusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('gastrocnemius', { medial: gastrocnemiusFacts.medial, lateral: gastrocnemiusFacts.lateral },
    gastrocnemiusManifest as MuscularManifest, 'selectable-head', 'Leg'),
]

export const lowerLegStructures = [
  ...createSourcedMuscles('soleus', { whole: lowerLegMuscleFacts.soleus },
    lowerLegManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('tibialis-anterior', { whole: lowerLegMuscleFacts['tibialis-anterior'] },
    lowerLegManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('fibularis-longus', { whole: lowerLegMuscleFacts['fibularis-longus'] },
    fibularisLongusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('fibularis-brevis', { whole: lowerLegMuscleFacts['fibularis-brevis'] },
    fibularisBrevisManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('tibialis-posterior', { whole: lowerLegMuscleFacts['tibialis-posterior'] },
    tibialisPosteriorManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('flexor-hallucis-longus', { whole: lowerLegMuscleFacts['flexor-hallucis-longus'] },
    flexorHallucisLongusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('flexor-digitorum-longus', { whole: lowerLegMuscleFacts['flexor-digitorum-longus'] },
    flexorDigitorumLongusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('extensor-digitorum-longus', { whole: lowerLegMuscleFacts['extensor-digitorum-longus'] },
    extensorDigitorumLongusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('extensor-hallucis-longus', { whole: lowerLegMuscleFacts['extensor-hallucis-longus'] },
    extensorHallucisLongusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('fibularis-tertius', { whole: lowerLegMuscleFacts['fibularis-tertius'] },
    fibularisTertiusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('popliteus', { whole: lowerLegMuscleFacts['popliteus'] },
    popliteusManifest as MuscularManifest, undefined, 'Leg'),
]

export const thighStructures = [
  ...createSourcedMuscles('sartorius', { whole: thighMuscleFacts.sartorius }, sartoriusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('gracilis', { whole: thighMuscleFacts.gracilis }, gracilisManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('adductor-longus', { whole: thighMuscleFacts['adductor-longus'] }, adductorLongusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('adductor-brevis', { whole: thighMuscleFacts['adductor-brevis'] }, adductorBrevisManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('pectineus', { whole: thighMuscleFacts.pectineus }, pectineusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('adductor-magnus', { whole: thighMuscleFacts['adductor-magnus'] }, adductorMagnusManifest as MuscularManifest, undefined, 'Leg'),
]

export const footStructures = [
  ...createSourcedMuscles('abductor-hallucis', { whole: footMuscleFacts['abductor-hallucis'] }, abductorHallucisManifest as MuscularManifest, undefined, 'Foot'),
  ...createSourcedMuscles('flexor-digitorum-brevis', { whole: footMuscleFacts['flexor-digitorum-brevis'] }, flexorDigitorumBrevisManifest as MuscularManifest, undefined, 'Foot'),
  ...createSourcedMuscles('extensor-digitorum-brevis', { whole: footMuscleFacts['extensor-digitorum-brevis'] }, extensorDigitorumBrevisManifest as MuscularManifest, undefined, 'Foot'),
  ...createSourcedMuscles('extensor-hallucis-brevis', { whole: footMuscleFacts['extensor-hallucis-brevis'] }, extensorHallucisBrevisManifest as MuscularManifest, undefined, 'Foot'),
  ...createSourcedMuscles('adductor-hallucis', { whole: footMuscleFacts['adductor-hallucis'] }, adductorHallucisManifest as MuscularManifest, undefined, 'Foot'),
]

export const hipStructures = [
  ...createSourcedMuscles('tensor-fasciae-latae', { whole: hipMuscleFacts['tensor-fasciae-latae'] }, tensorFasciaeLataeManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('quadratus-femoris', { whole: hipMuscleFacts['quadratus-femoris'] }, quadratusFemorisManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('piriformis', { whole: hipMuscleFacts.piriformis }, piriformisManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('semitendinosus', { whole: hipMuscleFacts.semitendinosus }, semitendinosusManifest as MuscularManifest, undefined, 'Leg'),
  ...createSourcedMuscles('semimembranosus', { whole: hipMuscleFacts.semimembranosus }, semimembranosusManifest as MuscularManifest, undefined, 'Leg'),
]

export const torsoBatchStructures = [
  ...createSourcedMuscles('pectoralis-minor', { whole: torsoBatchFacts['pectoralis-minor'] }, pectoralisMinorManifest as MuscularManifest, undefined, 'Torso'),
  ...createSourcedMuscles('rhomboid-major', { whole: torsoBatchFacts['rhomboid-major'] }, rhomboidMajorManifest as MuscularManifest, undefined, 'Back'),
  ...createSourcedMuscles('rhomboid-minor', { whole: torsoBatchFacts['rhomboid-minor'] }, rhomboidMinorManifest as MuscularManifest, undefined, 'Back'),
  ...createSourcedMuscles('serratus-posterior-superior', { whole: torsoBatchFacts['serratus-posterior-superior'] }, serratusPosteriorSuperiorManifest as MuscularManifest, undefined, 'Back'),
  ...createSourcedMuscles('serratus-posterior-inferior', { whole: torsoBatchFacts['serratus-posterior-inferior'] }, serratusPosteriorInferiorManifest as MuscularManifest, undefined, 'Back'),
  ...createSourcedMuscles('subclavius', { whole: torsoBatchFacts.subclavius }, subclaviusManifest as MuscularManifest, undefined, 'Torso'),
  ...createSourcedMuscles('quadratus-lumborum', { whole: torsoBatchFacts['quadratus-lumborum'] }, quadratusLumborumManifest as MuscularManifest, undefined, 'Torso'),
  ...createSourcedMuscles('iliacus', { whole: torsoBatchFacts.iliacus }, iliacusManifest as MuscularManifest, undefined, 'Pelvis'),
  ...createSourcedMuscles('psoas-major', { whole: torsoBatchFacts['psoas-major'] }, psoasMajorManifest as MuscularManifest, undefined, 'Abdomen'),
  ...createSourcedMuscles('coccygeus', { whole: torsoBatchFacts.coccygeus }, coccygeusManifest as MuscularManifest, undefined, 'Pelvis'),
]

export const masticationStructures = [
  ...createSourcedMuscles('temporalis', { whole: masticationMuscleFacts.temporalis },
    jawManifest as MuscularManifest, undefined, 'Head'),
  ...createSourcedMuscles('medial-pterygoid', { whole: masticationMuscleFacts['medial-pterygoid'] },
    jawManifest as MuscularManifest, undefined, 'Head'),
]

export const jawMovementStructures = [
  ...createSourcedMuscles('masseter', { whole: masticationMuscleFacts.masseter },
    jawManifest as MuscularManifest, undefined, 'Head'),
  ...createSourcedMuscles('masseter', masticationSubdivisionFacts.masseter,
    jawManifest as MuscularManifest, 'selectable-part', 'Head'),
  ...createSourcedMuscles('lateral-pterygoid', { whole: masticationMuscleFacts['lateral-pterygoid'] },
    jawManifest as MuscularManifest, undefined, 'Head'),
  ...createSourcedMuscles('lateral-pterygoid', masticationSubdivisionFacts['lateral-pterygoid'],
    jawManifest as MuscularManifest, 'selectable-head', 'Head'),
]

export const facialExpressionStructures = (['zygomaticus-major', 'zygomaticus-minor', 'buccinator'] as const)
  .flatMap(group => createSourcedMuscles(group, { whole: facialExpressionMuscleFacts[group] },
    facialExpressionManifest as MuscularManifest, undefined, 'Head'))

export const eyelidStructures = [
  ...createSourcedMuscles('orbicularis-oculi', { whole: eyelidMuscleFacts.whole },
    eyelidManifest as MuscularManifest, undefined, 'Head'),
  ...createSourcedMuscles('orbicularis-oculi', { orbital: eyelidMuscleFacts.orbital, palpebral: eyelidMuscleFacts.palpebral },
    eyelidManifest as MuscularManifest, 'selectable-part', 'Head'),
]

export const lipClosureStructures = createSourcedMuscles('orbicularis-oris', { whole: orbicularisOrisFact },
  lipManifest as MuscularManifest, undefined, 'Head', ['unpaired'])

const extraocularGroups = ['superior-rectus', 'inferior-rectus', 'medial-rectus', 'lateral-rectus', 'superior-oblique', 'inferior-oblique'] as const
export const extraocularStructures = extraocularGroups.flatMap(group => createSourcedMuscles(
  group, { whole: extraocularMuscleFacts[group] }, extraocularManifest as MuscularManifest, undefined, 'Head',
))

export const upperEyelidStructures = createSourcedMuscles('levator-palpebrae-superioris',
  { whole: levatorPalpebraeSuperiorisFact }, upperEyelidManifest as MuscularManifest, undefined, 'Head')

export const breathingStructures = createSourcedMuscles('diaphragm', { whole: diaphragmFact },
  breathingManifest as MuscularManifest, undefined, 'Thorax', ['unpaired'])

export const chestWallStructures = createSourcedMuscles('transversus-thoracis', {
  whole: {
    name: 'Transversus thoracis',
    aliases: ['Transverse thoracic muscle', 'Sternocostalis'],
    location: 'Deep surface of the front chest wall.',
    origin: 'Back of the lower sternum and xiphoid region.',
    insertion: 'Inner surfaces of the upper costal cartilages, typically ribs 2–6.',
    actions: ['Helps depress the costal cartilages'],
    innervation: 'Intercostal nerves.',
    ta2Id: 2315,
    inheritedFields: [],
    sources: [
      { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
      { url: 'https://www.jstage.jst.go.jp/article/ofaj1936/48/2-3/48_103/_pdf', fields: ['location', 'origin', 'insertion', 'innervation'] },
      { url: 'https://www.jstage.jst.go.jp/article/ofaj1936/40/3/40_195/_pdf', fields: ['actions'] },
    ],
  },
}, chestWallManifest as MuscularManifest, undefined, 'Thorax')

const prevertebralDissection = 'https://www.sciencedirect.com/science/article/pii/S0940960211002378'
const prevertebralTable = 'https://www.stritch.luc.edu/lumen/meded/grossanatomy/homepage/muscletables/head-neckmuscletable.pdf'
const prevertebralFacts = {
  'longus-colli': {
    name: 'Longus colli',
    aliases: ['Longus cervicis', 'Longus colli muscle'],
    location: 'Deep to the prevertebral fascia, along the front of the cervical and upper thoracic spine.',
    origin: 'Bodies of the lower cervical and upper thoracic vertebrae, and anterior tubercles of the C3–C5 transverse processes.',
    insertion: 'Anterior tubercle of the atlas, upper cervical vertebral bodies, and anterior tubercles of the lower cervical transverse processes.',
    actions: ['Flexes the cervical spine', 'Assists lateral flexion of the neck'],
    innervation: 'Anterior rami of cervical spinal nerves.',
    ta2Id: 2148,
  },
  'longus-capitis': {
    name: 'Longus capitis',
    aliases: ['Longus capitis muscle'],
    location: 'Deep anterior neck, in front of and lateral to longus colli.',
    origin: 'Anterior tubercles of transverse processes C3–C6.',
    insertion: 'Inferior surface of the basilar part of the occipital bone.',
    actions: ['Flexes the head at the atlanto-occipital joints'],
    innervation: 'Anterior rami of upper cervical spinal nerves.',
    ta2Id: 2149,
  },
} as const

export const deepNeckFlexorStructures = (['longus-colli', 'longus-capitis'] as const).flatMap(group =>
  createSourcedMuscles(group, {
    whole: {
      ...prevertebralFacts[group],
      inheritedFields: [],
      sources: [
        { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
        { url: prevertebralDissection, fields: ['location', 'origin', 'insertion', 'innervation'] },
        { url: prevertebralTable, fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
      ],
    },
  }, deepNeckManifest as MuscularManifest, undefined, 'Neck'),
)

const glutealDissection = 'https://cflu.lab.nycu.edu.tw/HumDissection_Class24_CFLu.pdf'
const glutealTeaching = 'https://accessmedicine.mhmedical.com/content.aspx?bookId=2478&sectionId=202021783'
const glutealFacts = {
  'gluteus-maximus': {
    name: 'Gluteus maximus',
    aliases: ['Gluteus maximus muscle'],
    location: 'Superficial muscle of the posterior hip.',
    origin: 'Posterior ilium, dorsal sacrum and coccyx, and sacrotuberous ligament.',
    insertion: 'Iliotibial tract and gluteal tuberosity of the femur.',
    actions: ['Extends the hip', 'Laterally rotates the thigh'],
    innervation: 'Inferior gluteal nerve.',
    ta2Id: 2598,
  },
  'gluteus-medius': {
    name: 'Gluteus medius',
    aliases: ['Gluteus medius muscle'],
    location: 'Lateral hip, partly covered by gluteus maximus.',
    origin: 'Outer surface of the ilium between the posterior and anterior gluteal lines.',
    insertion: 'Lateral and superoposterior facets of the greater trochanter.',
    actions: ['Abducts the hip', 'Stabilizes the pelvis when standing on one leg'],
    innervation: 'Superior gluteal nerve.',
    ta2Id: 2599,
  },
  'gluteus-minimus': {
    name: 'Gluteus minimus',
    aliases: ['Gluteus minimus muscle'],
    location: 'Deep lateral hip, beneath gluteus medius.',
    origin: 'Outer surface of the ilium between the anterior and inferior gluteal lines.',
    insertion: 'Anterior facet of the greater trochanter.',
    actions: ['Abducts the hip', 'Assists medial rotation of the thigh', 'Stabilizes the pelvis when standing on one leg'],
    innervation: 'Superior gluteal nerve.',
    ta2Id: 2600,
  },
} as const

export const glutealStructures = (['gluteus-maximus', 'gluteus-medius', 'gluteus-minimus'] as const).flatMap(group =>
  createSourcedMuscles(group, {
    whole: {
      ...glutealFacts[group],
      inheritedFields: [],
      sources: [
        { url: 'https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
        { url: glutealTeaching, fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
        ...(group === 'gluteus-maximus'
          ? [{ url: glutealDissection, fields: ['location', 'insertion'] as const }]
          : [
            { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4555602/', fields: ['insertion'] as const },
            { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10378667/', fields: ['location', 'innervation'] as const },
          ]),
      ],
    },
  }, glutealManifest as MuscularManifest, undefined, 'Hip'),
)

const lowerFaceFacts = {
  'depressor-anguli-oris': {
    name: 'Depressor anguli oris',
    aliases: ['Triangularis muscle'],
    location: 'Lower cheek beside the chin.',
    origin: 'Oblique line of the mandible.',
    insertion: 'Modiolus at the corner of the mouth.',
    actions: ['Lowers the corner of the mouth'],
    ta2Id: 2076,
  },
  'depressor-labii-inferioris': {
    name: 'Depressor labii inferioris',
    aliases: ['Quadratus labii inferioris muscle'],
    location: 'Between the mandible and lower lip, medial to depressor anguli oris.',
    origin: 'Anterior body of the mandible.',
    insertion: 'Skin of the lower lip, blending with orbicularis oris.',
    actions: ['Pulls the lower lip downward'],
    ta2Id: 2083,
  },
  risorius: {
    name: 'Risorius',
    aliases: ['Risorius muscle'],
    location: 'Superficial cheek, lateral to the corner of the mouth.',
    origin: 'Fascia over the parotid and masseter region.',
    insertion: 'Modiolus at the corner of the mouth.',
    actions: ['Draws the corner of the mouth laterally'],
    ta2Id: 2078,
  },
} as const

const lowerFaceStructures = (['depressor-anguli-oris', 'depressor-labii-inferioris', 'risorius'] as const).flatMap(group =>
  createSourcedMuscles(group, {
    whole: {
      ...lowerFaceFacts[group],
      innervation: 'Facial nerve (CN VII).',
      inheritedFields: [],
      sources: [
        { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
        { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5172484/', fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
        { url: 'https://anatomy.ttuhscep.edu/nervous_system/face_tables.html', fields: ['origin', 'insertion', 'actions', 'innervation'] },
      ],
    },
  }, lowerFaceManifest as MuscularManifest, undefined, 'Head'),
)

const lateralNeckFacts = {
  "sternocleidomastoid": {
    "name": "Sternocleidomastoid",
    "aliases": [
      "Sternomastoid",
      "Sternocleidomastoid muscle"
    ],
    "location": "Superficial anterolateral neck.",
    "origin": "Manubrium and medial clavicle.",
    "insertion": "Mastoid process and lateral superior nuchal line.",
    "actions": [
      "Turns the face to the opposite side",
      "Tilts the head toward the same side"
    ],
    "innervation": "Spinal accessory nerve (CN XI), with proprioceptive input from C2–C3.",
    "ta2Id": 2156
  },
  "anterior-scalene": {
    "name": "Anterior Scalene",
    "aliases": [
      "Scalenus anterior",
      "Anterior Scalene muscle"
    ],
    "location": "Lateral neck, deep to sternocleidomastoid.",
    "origin": "Anterior tubercles of the C3–C6 transverse processes.",
    "insertion": "Scalene tubercle of the first rib.",
    "actions": [
      "Helps bend the neck to the same side",
      "Elevates the first rib"
    ],
    "innervation": "Anterior rami of cervical spinal nerves.",
    "ta2Id": 2152
  },
  "middle-scalene": {
    "name": "Middle Scalene",
    "aliases": [
      "Scalenus medius",
      "Middle Scalene muscle"
    ],
    "location": "Lateral neck, behind the anterior scalene.",
    "origin": "Transverse processes of C2–C7.",
    "insertion": "Upper surface of the first rib, behind the groove for the subclavian artery.",
    "actions": [
      "Helps bend the neck to the same side",
      "Elevates the first rib"
    ],
    "innervation": "Anterior rami of cervical spinal nerves.",
    "ta2Id": 2153
  },
  "posterior-scalene": {
    "name": "Posterior Scalene",
    "aliases": [
      "Scalenus posterior",
      "Posterior Scalene muscle"
    ],
    "location": "Lateral neck, behind the middle scalene.",
    "origin": "Posterior tubercles of lower cervical transverse processes.",
    "insertion": "Outer surface of the second rib.",
    "actions": [
      "Helps bend the neck to the same side",
      "Elevates the second rib"
    ],
    "innervation": "Anterior rami of cervical spinal nerves.",
    "ta2Id": 2154
  }
} as const

const lateralNeckStructures = (["sternocleidomastoid","anterior-scalene","middle-scalene","posterior-scalene"] as const).flatMap(group =>
  createSourcedMuscles(group, {
    whole: {
      ...lateralNeckFacts[group],
      inheritedFields: [],
      sources: [
        { url: 'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
        { url: 'https://anatomy.ttuhscep.edu/schemes/larynx_tables.html', fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
      ],
    },
  }, lateralNeckManifest as MuscularManifest, undefined, 'Neck'),
)

const hyoidFacts = {
  'mylohyoid': {
    name: 'Mylohyoid',
    aliases: ['Mylohyoid muscle'],
    location: 'Floor of the mouth.',
    origin: 'Mylohyoid line of the mandible.',
    insertion: 'Midline raphe and body of the hyoid.',
    actions: ['Raises the floor of the mouth and the hyoid'],
    innervation: 'Nerve to mylohyoid, from the mandibular division of CN V.',
    ta2Id: 2165,
  },
  'stylohyoid': {
    name: 'Stylohyoid',
    aliases: ['Stylohyoid muscle'],
    location: 'Upper lateral neck, beside the posterior digastric belly.',
    origin: 'Styloid process of the temporal bone.',
    insertion: 'Body of the hyoid.',
    actions: ['Elevates and retracts the hyoid'],
    innervation: 'Facial nerve (CN VII).',
    ta2Id: 2164,
  },
  'geniohyoid': {
    name: 'Geniohyoid',
    aliases: ['Geniohyoid muscle'],
    location: 'Floor of the mouth, above the mylohyoid.',
    origin: 'Inferior mental spine of the mandible.',
    insertion: 'Front of the hyoid body.',
    actions: ['Pulls the hyoid forward and upward'],
    innervation: 'C1 fibers traveling with the hypoglossal nerve.',
    ta2Id: 2166,
  },
  'sternohyoid': {
    name: 'Sternohyoid',
    aliases: ['Sternohyoid muscle'],
    location: 'Superficial strap muscle in the anterior neck.',
    origin: 'Posterior manubrium and medial clavicle.',
    insertion: 'Inferior border of the hyoid body.',
    actions: ['Lowers the hyoid'],
    innervation: 'Ansa cervicalis.',
    ta2Id: 2168,
  },
  'sternothyroid': {
    name: 'Sternothyroid',
    aliases: ['Sternothyroid muscle'],
    location: 'Anterior neck, deep to sternohyoid.',
    origin: 'Posterior surface of the manubrium.',
    insertion: 'Oblique line of the thyroid cartilage.',
    actions: ['Lowers the larynx'],
    innervation: 'Ansa cervicalis.',
    ta2Id: 2173,
  },
  'thyrohyoid': {
    name: 'Thyrohyoid',
    aliases: ['Thyrohyoid muscle'],
    location: 'Deep anterior neck, between the hyoid and thyroid cartilage.',
    origin: 'Oblique line of the thyroid cartilage.',
    insertion: 'Lower border of the hyoid body and greater horn.',
    actions: ['Raises the larynx or lowers the hyoid'],
    innervation: 'Upper cervical fibers traveling with the hypoglossal nerve.',
    ta2Id: 2174,
  },
} as const

const hyoidStructures = (Object.keys(hyoidFacts) as (keyof typeof hyoidFacts)[]).flatMap(group =>
  createSourcedMuscles(group, {
    whole: {
      ...hyoidFacts[group],
      inheritedFields: [],
      sources: [
        { url: 'https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
        { url: 'https://anatomy.ttuhscep.edu/nervous_system/antneck_tables.html', fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
        { url: 'https://www.ncbi.nlm.nih.gov/books/NBK539726/', fields: ['location', 'actions'] },
      ],
    },
  }, hyoidManifest as MuscularManifest, undefined, 'Neck'),
)

const faceNeckFacts = {
  'corrugator-supercilii': {
    name: 'Corrugator supercilii',
    aliases: ['Corrugator supercilii muscle'],
    region: 'Head',
    location: 'Medial eyebrow, deep to the surrounding brow muscles.',
    origin: 'Medial brow ridge of the frontal bone.',
    insertion: 'Skin of the eyebrow.',
    actions: ['Draws the eyebrow downward and inward'],
    innervation: 'Facial nerve (CN VII).',
    ta2Id: 2071,
  },
  'levator-anguli-oris': {
    name: 'Levator anguli oris',
    aliases: ['Levator anguli oris muscle'],
    region: 'Head',
    location: 'Deep upper cheek beside the nose.',
    origin: 'Canine fossa of the maxilla.',
    insertion: 'Modiolus at the mouth corner.',
    actions: ['Raises the corner of the mouth'],
    innervation: 'Facial nerve (CN VII).',
    ta2Id: 2084,
  },
  'levator-labii-superioris': {
    name: 'Levator labii superioris',
    aliases: ['Levator labii superioris muscle'],
    region: 'Head',
    location: 'Upper cheek between the lower orbital margin and upper lip.',
    origin: 'Infraorbital margin of the maxilla.',
    insertion: 'Skin of the upper lip.',
    actions: ['Raises the upper lip'],
    innervation: 'Facial nerve (CN VII).',
    ta2Id: 2081,
  },
  'nasalis': {
    name: 'Nasalis',
    aliases: ['Nasalis muscle'],
    region: 'Head',
    location: 'Over the side and bridge of the nose.',
    origin: 'Maxilla beside the nose.',
    insertion: 'Aponeurosis over the nasal bridge and cartilage at the nostril.',
    actions: ['Narrows or widens the nostril depending on the part'],
    innervation: 'Facial nerve (CN VII).',
    ta2Id: 2062,
  },
  'levator-scapulae': {
    name: 'Levator scapulae',
    aliases: ['Levator scapulae muscle'],
    region: 'Neck',
    location: 'Posterolateral neck between the upper cervical spine and the shoulder blade.',
    origin: 'Transverse processes of C1–C4.',
    insertion: 'Medial scapular border between its superior angle and spine.',
    actions: ['Elevates the scapula'],
    innervation: 'Dorsal scapular nerve and branches from C3–C4.',
    ta2Id: 2234,
  },
  'longissimus-capitis': {
    name: 'Longissimus capitis',
    aliases: ['Longissimus capitis muscle'],
    region: 'Neck',
    location: 'Deep posterior neck, extending from the upper back to the skull.',
    origin: 'Upper thoracic transverse processes and lower cervical articular processes.',
    insertion: 'Mastoid process of the temporal bone.',
    actions: ['Extends the head and bends it toward the same side'],
    innervation: 'Posterior rami of spinal nerves.',
    ta2Id: 2266,
  },
} as const

const faceNeckStructures = (Object.keys(faceNeckFacts) as (keyof typeof faceNeckFacts)[]).flatMap(group => {
  const fact = faceNeckFacts[group]
  return createSourcedMuscles(group, {
    whole: {
      ...fact,
      inheritedFields: [],
      sources: [
        { url: 'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
        { url: 'https://anatomy.ttuhscep.edu/anatomytables/muscles_head_neck.html', fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
      ],
    },
  }, faceNeckManifest as MuscularManifest, undefined, fact.region)
})

const swallowingFacts = {
  'genioglossus': {
    name: 'Genioglossus',
    aliases: ['Genioglossus muscle'],
    region: 'Head',
    location: 'Deep floor of the mouth, near the midline.',
    origin: 'Superior mental spine of the mandible.',
    insertion: 'Fans into the tongue from its tip to its root.',
    actions: ['Protrudes and depresses the tongue'],
    innervation: 'Hypoglossal nerve (CN XII).',
    ta2Id: 2117,
  },
  'hyoglossus': {
    name: 'Hyoglossus',
    aliases: ['Hyoglossus muscle'],
    region: 'Head',
    location: 'Between the hyoid and the side of the tongue.',
    origin: 'Body and greater horn of the hyoid.',
    insertion: 'Side of the tongue, blending with its intrinsic muscles.',
    actions: ['Depresses and retracts the tongue'],
    innervation: 'Hypoglossal nerve (CN XII).',
    ta2Id: 2118,
  },
  'stylopharyngeus': {
    name: 'Stylopharyngeus',
    aliases: ['Stylopharyngeus muscle'],
    region: 'Neck',
    location: 'Lateral wall of the pharynx, descending from the skull base.',
    origin: 'Medial surface of the styloid process.',
    insertion: 'Pharyngeal wall and superior border of the thyroid cartilage.',
    actions: ['Elevates the pharynx and larynx during swallowing'],
    innervation: 'Glossopharyngeal nerve (CN IX).',
    ta2Id: 2190,
  },
} as const

const swallowingStructures = (Object.keys(swallowingFacts) as (keyof typeof swallowingFacts)[]).flatMap(group => {
  const fact = swallowingFacts[group]
  return createSourcedMuscles(group, {
    whole: {
      ...fact,
      inheritedFields: [],
      sources: [
        { url: 'https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
        { url: 'https://anatomy.ttuhscep.edu/anatomytables/muscles_head_neck.html', fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
      ],
    },
  }, swallowingManifest as MuscularManifest, undefined, fact.region)
})

const superficialFacts = {
  mentalis: {
    name: 'Mentalis',
    aliases: ['Mentalis muscle'],
    region: 'Head',
    location: 'Deep to the skin of the chin.',
    origin: 'Incisive fossa of the mandible.',
    insertion: 'Skin of the chin.',
    actions: ['Raises and protrudes the lower lip'],
    innervation: 'Facial nerve (CN VII).',
    ta2Id: 2087,
  },
  procerus: {
    name: 'Procerus',
    aliases: ['Procerus muscle'],
    region: 'Head',
    location: 'Over the nasal bridge between the eyebrows.',
    origin: 'Nasal bone and adjacent superficial fascia.',
    insertion: 'Skin between the eyebrows.',
    actions: ['Draws the medial eyebrows downward'],
    innervation: 'Facial nerve (CN VII).',
    ta2Id: 2061,
  },
  platysma: {
    name: 'Platysma',
    aliases: ['Platysma muscle'],
    region: 'Neck',
    location: 'Thin sheet beneath the skin of the front and sides of the neck.',
    origin: 'Fascia over the upper chest and shoulder.',
    insertion: 'Lower border of the mandible and skin of the lower face.',
    actions: ['Tenses the front of the neck and helps lower the mouth corners'],
    innervation: 'Cervical branch of the facial nerve (CN VII).',
    ta2Id: 2147,
  },
} as const

const superficialStructures = (Object.keys(superficialFacts) as (keyof typeof superficialFacts)[]).flatMap(group => {
  const fact = superficialFacts[group]
  return createSourcedMuscles(group, {
    whole: {
      ...fact,
      inheritedFields: [],
      sources: [
        { url: 'https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
        { url: group === 'mentalis'
          ? 'https://www.ncbi.nlm.nih.gov/books/NBK603755/table/article-156219.table1/'
          : 'https://anatomy.ttuhscep.edu/anatomytables/muscles_head_neck.html', fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
      ],
    },
  }, superficialManifest as MuscularManifest, undefined, fact.region)
})

const pharyngealFacts = {
  'digastric': {
    name: 'Digastric',
    aliases: ['Digastric muscle'],
    location: 'From the front of the mandible to the mastoid region via the hyoid.',
    origin: 'Anterior belly from the mandibular digastric fossa. Posterior belly from the mastoid notch.',
    insertion: 'Both bellies join an intermediate tendon tethered to the hyoid.',
    actions: ['Raises the hyoid and helps open the jaw'],
    innervation: 'Anterior belly: nerve to mylohyoid (CN V3). Posterior belly: facial nerve (CN VII).',
    ta2Id: 2160,
  },
  'omohyoid': {
    name: 'Omohyoid',
    aliases: ['Omohyoid muscle'],
    location: 'Oblique strap muscle across the lower lateral neck.',
    origin: 'Superior border of the scapula near its notch.',
    insertion: 'Lower border of the hyoid, via two bellies joined by an intermediate tendon.',
    actions: ['Depresses and steadies the hyoid'],
    innervation: 'Ansa cervicalis.',
    ta2Id: 2169,
  },
  'superior-pharyngeal-constrictor': {
    name: 'Superior pharyngeal constrictor',
    aliases: ['Superior pharyngeal constrictor muscle'],
    location: 'Upper portion of the pharyngeal wall.',
    origin: 'Medial pterygoid plate and hamulus, pterygomandibular raphe, and posterior mylohyoid line.',
    insertion: 'Median pharyngeal raphe and pharyngeal tubercle.',
    actions: ['Constricts the upper pharynx during swallowing'],
    innervation: 'Vagus nerve (CN X) through the pharyngeal plexus.',
    ta2Id: 2179,
  },
  'middle-pharyngeal-constrictor': {
    name: 'Middle pharyngeal constrictor',
    aliases: ['Middle pharyngeal constrictor muscle'],
    location: 'Pharyngeal wall at hyoid level.',
    origin: 'Greater and lesser horns of the hyoid and adjacent stylohyoid ligament.',
    insertion: 'Median pharyngeal raphe.',
    actions: ['Constricts the middle pharynx during swallowing'],
    innervation: 'Vagus nerve (CN X) through the pharyngeal plexus.',
    ta2Id: 2184,
  },
  'inferior-pharyngeal-constrictor': {
    name: 'Inferior pharyngeal constrictor',
    aliases: ['Inferior pharyngeal constrictor muscle'],
    location: 'Lower pharyngeal wall behind and beside the larynx.',
    origin: 'Thyroid and cricoid cartilages.',
    insertion: 'Median pharyngeal raphe, with the lowest fibers encircling the pharyngoesophageal junction.',
    actions: ['Constricts the lower pharynx during swallowing'],
    innervation: 'Vagus nerve (CN X), through the pharyngeal plexus and laryngeal branches.',
    ta2Id: 2187,
  },
} as const

const pharyngealStructures = (Object.keys(pharyngealFacts) as (keyof typeof pharyngealFacts)[]).flatMap(group =>
  createSourcedMuscles(group, {
    whole: {
      ...pharyngealFacts[group],
      inheritedFields: [],
      sources: [
        { url: 'https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
        { url: group.endsWith('constrictor')
          ? 'https://anatomy.ttuhscep.edu/nervous_system/deepneck_tables.html'
          : 'https://anatomy.ttuhscep.edu/nervous_system/antneck_tables.html', fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
      ],
    },
  }, pharyngealManifest as MuscularManifest, undefined, 'Neck'),
)

const suboccipitalGroups = [
  'rectus-capitis-posterior-major',
  'rectus-capitis-posterior-minor',
  'obliquus-capitis-superior',
  'obliquus-capitis-inferior',
] as const
const suboccipitalStructures = suboccipitalGroups.flatMap(group =>
  createSourcedMuscles(group, { whole: suboccipitalAndSemispinalisCapitisFacts[group] },
    suboccipitalManifest as MuscularManifest, undefined, 'Neck'),
)

const prevertebralRectusFacts = {
  'rectus-capitis-anterior': {
    name: 'Rectus capitis anterior',
    location: 'In front of the joint between the atlas and skull.',
    origin: 'Lateral mass of the atlas.',
    insertion: 'Basilar part of the occipital bone.',
    actions: ['Flexes the head'],
    ta2Id: 2150,
  },
  'rectus-capitis-lateralis': {
    name: 'Rectus capitis lateralis',
    location: 'At the side of the joint between the atlas and skull.',
    origin: 'Transverse process of the atlas.',
    insertion: 'Occipital bone beside the foramen magnum.',
    actions: ['Bends the head to the same side'],
    ta2Id: 2151,
  },
} as const

const prevertebralRectusStructures = (Object.keys(prevertebralRectusFacts) as (keyof typeof prevertebralRectusFacts)[]).flatMap(group =>
  createSourcedMuscles(group, {
    whole: {
      ...prevertebralRectusFacts[group],
      aliases: [prevertebralRectusFacts[group].name + ' muscle'],
      innervation: 'Anterior ramus of the C1 spinal nerve.',
      inheritedFields: [],
      sources: [
        { url: 'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
        { url: 'https://anatomy.ttuhscep.edu/anatomytables/muscles_head_neck.html', fields: ['location', 'origin', 'insertion', 'actions', 'innervation'] },
      ],
    },
  }, suboccipitalManifest as MuscularManifest, undefined, 'Neck'),
)

const transverseArytenoidStructures = createSourcedMuscles('transverse-arytenoid', {
  whole: {
    name: 'Transverse arytenoid',
    aliases: ['Transverse interarytenoid', 'Transverse arytenoid muscle'],
    location: 'Across the back of the two arytenoid cartilages, deep to the oblique arytenoids.',
    origin: 'Posterior surface of one arytenoid cartilage.',
    insertion: 'Posterior surface of the opposite arytenoid cartilage.',
    actions: ['Draws the arytenoid cartilages together to close the back of the glottis'],
    innervation: 'Recurrent laryngeal nerve, a branch of the vagus nerve.',
    ta2Id: 2205,
    fmaTermId: 'FMA:46582',
    inheritedFields: [],
    sources: [
      { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
      { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3860318/', fields: ['location', 'origin', 'insertion', 'innervation'] },
      { url: 'https://www.ncbi.nlm.nih.gov/books/NBK545265/', fields: ['actions', 'innervation'] },
    ],
  },
}, transverseArytenoidManifest as MuscularManifest, undefined, 'Neck', ['unpaired'])

export const muscleStructures: readonly AnatomyStructure[] = [
  ...createMuscleStructures(),
  ...suboccipitalStructures,
  ...transverseArytenoidStructures,
  ...prevertebralRectusStructures,
  ...upperArmHeadStructures,
  ...pectoralisPartStructures,
  ...deltoidPartStructures,
  ...trapeziusPartStructures,
  ...gastrocnemiusStructures,
  ...lowerLegStructures,
  ...thighStructures,
  ...footStructures,
  ...hipStructures,
  ...torsoBatchStructures,
  ...masticationStructures,
  ...jawMovementStructures,
  ...facialExpressionStructures,
  ...lowerFaceStructures,
  ...eyelidStructures,
  ...lipClosureStructures,
  ...extraocularStructures,
  ...upperEyelidStructures,
  ...breathingStructures,
  ...chestWallStructures,
  ...deepNeckFlexorStructures,
  ...lateralNeckStructures,
  ...hyoidStructures,
  ...pharyngealStructures,
  ...swallowingStructures,
  ...superficialStructures,
  ...faceNeckStructures,
  ...glutealStructures,
  ...m3HeadNeckStructures,
  ...armFlexorStructures,
  ...anconeusStructures,
  ...pronatorQuadratusStructures,
  ...hypothenarStructures,
  ...palmarisLongusStructures,
  ...flexorCarpiRadialisStructures,
  ...extensorCarpiRadialisLongusStructures,
  ...extensorCarpiRadialisBrevisStructures,
  ...extensorDigitorumStructures,
  ...extensorDigitiMinimiStructures,
  ...extensorCarpiUlnarisStructures,
  ...flexorCarpiUlnarisStructures,
  ...abductorPollicisLongusStructures,
  ...extensorIndicisStructures,
  ...extensorPollicisBrevisStructures,
  ...extensorPollicisLongusStructures,
  ...flexorPollicisLongusStructures,
  ...flexorDigitorumProfundusStructures,
  ...flexorDigitorumSuperficialisStructures,
]

export const muscleStructuresById: ReadonlyMap<AnatomyId, AnatomyStructure> = new Map(
  muscleStructures.map((structure) => [structure.id, structure]),
)

export function getMuscleStructure(id: AnatomyId): AnatomyStructure | undefined {
  return muscleStructuresById.get(id)
}

export function getMuscleId(groupSlug: MuscleGroupSlug, side: MuscleSide): AnatomyId {
  const id = createAnatomyId(createMuscleId(groupSlug, side))
  if (!muscleStructuresById.has(id)) throw new Error(`Unregistered muscle ID "${id}".`)
  return id
}

export function getMuscleProfileId(groupSlug: MuscleGroupSlug, side: MuscleSide): string {
  const structure = getMuscleStructure(getMuscleId(groupSlug, side))
  if (!structure?.visualProfileId) throw new Error(`Missing visual profile for "${groupSlug}:${side}".`)
  return structure.visualProfileId
}

export const MUSCLE_SOURCE_IDS: readonly SourceKey[] = Object.keys(SOURCES) as SourceKey[]
export { SOURCES as MUSCLE_SOURCES }
