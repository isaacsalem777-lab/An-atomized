import {
  createAnatomyId,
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
  type MuscleGroupSlug,
  type MuscleSide,
} from './muscleIds'
import muscularManifestJson from '../../public/assets/anatomy/muscular/manifest.json' with { type: 'json' }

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
  readonly laterality: MuscleSide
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

function meshAssociationsFor(id: AnatomyId): readonly MeshAssociation[] {
  return muscularManifest.meshes
    .filter((mesh) => mesh.structureId === id)
    .map((mesh) => ({
      id: mesh.assetId,
      source: muscularManifest.dataset,
      sourceMeshId: mesh.sourceMeshId,
      format: mesh.format as MeshAssociation['format'],
      url: mesh.url,
      nodePath: mesh.nodePath,
      sha256: mesh.sha256,
      runtimeSha256: muscularManifest.runtime.sha256,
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

const detailedClaims: Readonly<Record<MuscleGroupSlug, readonly SourceClaim[]>> = {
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

export const MUSCLE_GROUP_FMA_IDS: Readonly<Record<MuscleGroupSlug, string>> = {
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
  readonly slug: MuscleGroupSlug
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
    origin: 'External surfaces of lower seven ribs (5–12).',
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

export const muscleStructures: readonly AnatomyStructure[] = createMuscleStructures()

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
