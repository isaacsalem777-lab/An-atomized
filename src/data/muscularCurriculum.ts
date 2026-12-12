import { createAnatomyId, type AnatomyId } from './anatomy'

/**
 * Bot3 M2 muscular curriculum (dependency 3: Bot1 -> Bot2 -> Bot3).
 *
 * Frozen public shapes from M2-CONTRACTS.md §3.1 are implemented verbatim below.
 * All anatomical facts are drawn from M2-ANATOMY-VERIFICATION.md (S1-S13) or the
 * reviewed general-muscle provenance register in the read-only Bot7 staged
 * curriculum-asset manifest. Source IDs are namespaced because both registers use
 * bare `S<n>` IDs for different sources.
 *
 * Convention: every `body` string in a MuscularConceptSection or SourcedFact is one
 * atomic textbook fact, and that entry's `sourceIds` apply to it. Objectives,
 * prompts, and identification cues are app guidance, never fallback anatomy facts.
 */

export type MuscularConceptSection = {
  readonly id: string
  readonly title: string
  readonly body: readonly string[]
  readonly sourceIds: readonly string[]
}

export type MuscularLessonContent = {
  readonly lessonId: string
  readonly chapterId: 2
  readonly objectives: readonly string[]
  readonly conceptSections: readonly MuscularConceptSection[]
  readonly structureIds: readonly AnatomyId[]
  readonly practicePrompt: string
  readonly challengeType: 'identification'
}

// Additive Bot3 extensions. The frozen interfaces above are unchanged.
export type MuscularSourceRegister = 'M2-ANATOMY-VERIFICATION' | 'BOT7-STAGED-MANIFEST'

export type MuscularSource = {
  readonly id: string
  readonly nativeId: string
  readonly register: MuscularSourceRegister
  readonly title: string
  readonly url: string
  readonly publisher: string
}

export type SourcedFact = {
  readonly id: string
  readonly title: string
  readonly body: string
  readonly sourceIds: readonly string[]
}

export type MuscularStructureContent = {
  readonly anatomyId: AnatomyId
  readonly groupId: string
  readonly displayName: string
  readonly laterality: 'left' | 'right'
  readonly fmaId: string
  readonly facts: readonly SourcedFact[]
}

export type MuscularLessonWithDiagrams = MuscularLessonContent & {
  /** Exact `diagrams[].file` values from the read-only Bot7 staged manifest. */
  readonly diagramRefs: readonly string[]
}

export type MuscularAppGuidance = {
  readonly lessonId: string
  readonly objectives: readonly string[]
  readonly practicePrompt: string
  readonly completionPrompt: string
}

type Side = 'left' | 'right'

type FactTemplate = {
  readonly id: string
  readonly title: string
  readonly body: string
  readonly sourceIds: readonly string[]
}

type MuscleGroup = {
  readonly slug: string
  readonly displayName: string
  readonly leftFma: string
  readonly rightFma: string
  readonly sourceIds: readonly string[]
  readonly facts: readonly FactTemplate[]
}

const anatomySource = (nativeId: string, title: string, url: string): MuscularSource => ({
  id: `ANATOMY-${nativeId}`,
  nativeId,
  register: 'M2-ANATOMY-VERIFICATION',
  title,
  url,
  publisher: 'M2 anatomical verification report / reviewed primary references',
})

const graphicsSource = (nativeId: string, title: string, url: string): MuscularSource => ({
  id: `GRAPHICS-${nativeId}`,
  nativeId,
  register: 'BOT7-STAGED-MANIFEST',
  title,
  url,
  publisher: 'Bot7 staged curriculum manifest reviewed source register',
})

export const MUSCULAR_SOURCES: readonly MuscularSource[] = [
  anatomySource('S1', 'OpenStax Anatomy and Physiology 2e, 11.4 Axial Muscles of the Abdominal Wall and Thorax', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax'),
  anatomySource('S2', 'OpenStax Anatomy and Physiology 2e, 11.5 Muscles of the Pectoral Girdle and Upper Limbs', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs'),
  anatomySource('S3', 'StatPearls, Anatomy, Thorax, Pectoralis Major', 'https://www.ncbi.nlm.nih.gov/books/NBK525991/'),
  anatomySource('S4', 'StatPearls, Anatomy, Back, Latissimus Dorsi', 'https://www.ncbi.nlm.nih.gov/books/NBK448120/'),
  anatomySource('S5', 'StatPearls, Anatomy, Shoulder and Upper Limb, Deltoid Muscle', 'https://www.ncbi.nlm.nih.gov/books/NBK537056/'),
  anatomySource('S6', 'StatPearls, Anatomy, Back, Trapezius', 'https://www.ncbi.nlm.nih.gov/books/NBK518994/'),
  anatomySource('S7', 'StatPearls, Anatomy, Rotator Cuff', 'https://www.ncbi.nlm.nih.gov/books/NBK441844/'),
  anatomySource('S8', 'StatPearls, Anatomy, Thorax, Serratus Anterior Muscles', 'https://www.ncbi.nlm.nih.gov/books/NBK531457/'),
  anatomySource('S9', 'StatPearls, Anatomy, Shoulder and Upper Limb, Biceps Muscle', 'https://www.ncbi.nlm.nih.gov/books/NBK519538/'),
  anatomySource('S10', 'StatPearls, Anatomy, Shoulder and Upper Limb, Triceps Muscle', 'https://www.ncbi.nlm.nih.gov/books/NBK536996/'),
  anatomySource('S11', 'StatPearls, Anatomy, Abdomen and Pelvis, Rectus Sheath', 'https://www.ncbi.nlm.nih.gov/books/NBK537153/'),
  anatomySource('S12', 'StatPearls, Anatomy, Abdomen and Pelvis: Anterolateral Abdominal Wall', 'https://www.ncbi.nlm.nih.gov/books/NBK525975/'),
  anatomySource('S13', 'FMA via EBI OLS4 API', 'https://www.ebi.ac.uk/ols4/api/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma9627'),
  graphicsSource('S1', 'OpenStax Anatomy and Physiology, 10.2 Skeletal Muscle', 'https://openstax.org/books/anatomy-and-physiology/pages/10-2-skeletal-muscle'),
  graphicsSource('S2', 'OpenStax Anatomy and Physiology, 11.1 Interactions of Skeletal Muscles', 'https://openstax.org/books/anatomy-and-physiology/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems'),
  graphicsSource('S3', 'OpenStax Anatomy and Physiology, 10.3 Muscle Fiber Contraction and Relaxation', 'https://openstax.org/books/anatomy-and-physiology/pages/10-3-muscle-fiber-contraction-and-relaxation'),
  graphicsSource('S5', 'Kenhub, Sarcomere', 'https://www.kenhub.com/en/library/anatomy/sarcomere'),
  graphicsSource('S6', 'Kenhub, H zone', 'https://www.kenhub.com/en/library/anatomy/h-zone'),
  graphicsSource('S7', 'Kenhub, Skeletal muscle tissue: Histology', 'https://www.kenhub.com/en/library/anatomy/histology-of-skeletal-muscle'),
  graphicsSource('S8', 'Kenhub, Neuromuscular junction', 'https://www.kenhub.com/en/library/anatomy/the-neuromuscular-junction-structure-and-function'),
  graphicsSource('S10', 'Vitriol et al., G-actin in cytoskeletal regulation', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5818056/'),
  graphicsSource('S11', 'Cytochalasans and actin filament remodeling', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10452583/'),
  graphicsSource('S12', 'Pertici et al., myosin II nanomachine, Nature Communications', 'https://pubmed.ncbi.nlm.nih.gov/30166542/'),
  graphicsSource('S13', 'Albuquerque et al., Mammalian Nicotinic Acetylcholine Receptors', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2713585/'),
  graphicsSource('S22', 'Kenhub, Tendon', 'https://www.kenhub.com/en/library/anatomy/tendon'),
  graphicsSource('S27', 'Excitation-contraction coupling in skeletal muscle: recent progress and unanswered questions', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7040155/'),
  graphicsSource('S28', 'Voltage sensing mechanism in skeletal muscle excitation-contraction coupling', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6053751/'),
  graphicsSource('S29', 'Role of SERCA Pump in Muscle Thermogenesis and Metabolism', 'https://pubmed.ncbi.nlm.nih.gov/28640447/'),
  graphicsSource('S30', 'Enoka and Duchateau, Rate Coding and the Control of Muscle Force', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5629984/'),
  graphicsSource('S31', 'A geometric approach to quantifying individual motor unit discharge patterns', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9885522/'),
]

const INTRO_CONCEPT_SECTIONS: readonly MuscularConceptSection[] = [
  {
    id: 'skeletal-muscle-organization',
    title: 'Skeletal muscle organization',
    body: [
      'A whole skeletal muscle is wrapped by epimysium, its fascicles are wrapped by perimysium, and its individual muscle fibers are wrapped by endomysium.',
    ],
    sourceIds: ['GRAPHICS-S1', 'GRAPHICS-S7', 'GRAPHICS-S22'],
  },
  {
    id: 'fascicle-fiber-myofibril-sarcomere',
    title: 'Fascicle → fiber → myofibril → sarcomere',
    body: [
      'The reviewed hierarchy runs from whole muscle to fascicle to muscle fiber to myofibril to repeating sarcomeres.',
    ],
    sourceIds: ['GRAPHICS-S1', 'GRAPHICS-S2', 'GRAPHICS-S7'],
  },
  {
    id: 'actin-myosin',
    title: 'Actin and myosin',
    body: [
      'Thin filaments are built principally from actin and thick filaments from myosin II, and their regulated interaction generates force.',
    ],
    sourceIds: ['GRAPHICS-S1', 'GRAPHICS-S3', 'GRAPHICS-S10', 'GRAPHICS-S11', 'GRAPHICS-S12'],
  },
  {
    id: 'atp-and-contraction',
    title: 'ATP and contraction',
    body: [
      'ATP binding detaches myosin from actin, ATP hydrolysis re-cocks the myosin head, and ATP also powers SERCA-mediated calcium reuptake during relaxation.',
    ],
    sourceIds: ['GRAPHICS-S3', 'GRAPHICS-S12', 'GRAPHICS-S29'],
  },
  {
    id: 'neuromuscular-activation',
    title: 'Neuromuscular activation',
    body: [
      'At the neuromuscular junction a motor neuron releases acetylcholine that activates muscle-type nicotinic receptors on the motor end plate.',
      'The end-plate signal spreads along the sarcolemma and T-tubules, where the skeletal-muscle voltage sensor is mechanically coupled to RyR1 to release calcium from the sarcoplasmic reticulum.',
    ],
    sourceIds: ['GRAPHICS-S3', 'GRAPHICS-S8', 'GRAPHICS-S13', 'GRAPHICS-S27', 'GRAPHICS-S28'],
  },
  {
    id: 'motor-units',
    title: 'Motor units',
    body: [
      'A motor unit is one motor neuron and the muscle fibers it innervates, and force is graded by recruiting units and by changing their discharge rate.',
    ],
    sourceIds: ['GRAPHICS-S1', 'GRAPHICS-S30', 'GRAPHICS-S31'],
  },
  {
    id: 'origins-insertions-actions',
    title: 'Origins, insertions, and actions',
    body: [
      'Origin and insertion describe a muscle’s attachment relationships, while an action names the movement produced when that muscle contracts.',
    ],
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S13', 'GRAPHICS-S22'],
  },
]

const MUSCLE_GROUPS: readonly MuscleGroup[] = [
  {
    slug: 'pectoralis-major',
    displayName: 'Pectoralis major',
    leftFma: 'fma13374',
    rightFma: 'fma13373',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S3', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} pectoralis major is FMA {{fma}}.', sourceIds: ['ANATOMY-S13'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} pectoralis major is a thick fan-shaped muscle of the superior anterior thorax and anterior axillary wall.', sourceIds: ['ANATOMY-S3', 'ANATOMY-S13'] },
      { id: 'origin', title: 'Origin', body: 'The verified origin is the medial half of the clavicle, sternum, upper costal cartilages 1–7 (OpenStax also allows 1–6), and external oblique aponeurosis.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S3'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the lateral lip of the intertubercular sulcus of the humerus.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S3'] },
      { id: 'actions', title: 'Actions', body: 'Its primary actions are flexion, adduction, and medial rotation of the arm; the clavicular head flexes an extended arm and the sternocostal portion extends a flexed arm.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S3'] },
      { id: 'innervation', title: 'Innervation', body: 'The lateral pectoral nerve supplies the clavicular head and the medial pectoral nerve supplies the sternocostal head.', sourceIds: ['ANATOMY-S3'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'The sternocostal “segments” and the variable abdominal part are descriptive, not separately selectable muscles.', sourceIds: ['ANATOMY-S3', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'latissimus-dorsi',
    displayName: 'Latissimus dorsi',
    leftFma: 'fma13359',
    rightFma: 'fma13358',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S4', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} latissimus dorsi is FMA {{fma}}.', sourceIds: ['ANATOMY-S13'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} latissimus dorsi is a broad triangular superficial muscle of the inferior and middle back that helps form the posterior axillary fold.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S4'] },
      { id: 'origin', title: 'Origin', body: 'Its origin is variable and includes spinous processes T7–T12, thoracolumbar fascia to lower thoracic, lumbar, and sacral spinous processes and the supraspinous ligament, posterior iliac crest, lower three or four ribs, and a variable inferior angle of the scapula.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S4'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the floor of the intertubercular sulcus of the humerus.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S4'] },
      { id: 'actions', title: 'Actions', body: 'It extends, adducts, and medially rotates the humerus, elevates the trunk in climbing, and assists forced expiration.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S4'] },
      { id: 'innervation', title: 'Innervation', body: 'The thoracodorsal nerve arises from the posterior cord (C6–C8, with C7 predominant).', sourceIds: ['ANATOMY-S4'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'Costal, vertebral, and scapular attachments and fiber-orientation descriptions are regions of one muscle, not separate muscles.', sourceIds: ['ANATOMY-S4', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'deltoid',
    displayName: 'Deltoid',
    leftFma: 'fma32543',
    rightFma: 'fma32542',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S5', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} deltoid is FMA {{fma}}.', sourceIds: ['ANATOMY-S13'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} deltoid is a thick triangular cap over the shoulder, superficial to the glenohumeral joint.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S5'] },
      { id: 'origin', title: 'Origin', body: 'It originates from the lateral third of the clavicle, the superior acromion, and the spine of the scapula.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S5'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the deltoid tuberosity of the humerus.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S5'] },
      { id: 'actions', title: 'Actions', body: 'The whole muscle abducts after about 15 degrees; the anterior part flexes and medially rotates, the middle part abducts, and the posterior part extends and laterally rotates while stabilizing the glenohumeral joint.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S5'] },
      { id: 'innervation', title: 'Innervation', body: 'The axillary nerve supplies anterior and posterior branches (C5–C6).', sourceIds: ['ANATOMY-S5'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'The deltoid is not a rotator cuff muscle, and its three parts are descriptive regions at this slice.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S5', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'trapezius',
    displayName: 'Trapezius',
    leftFma: 'fma13420',
    rightFma: 'fma13419',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S6', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} trapezius is FMA {{fma}}.', sourceIds: ['ANATOMY-S13'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} trapezius is a broad superficial triangular muscle of the upper back and neck extending from the occiput and nuchal ligament to the scapula and clavicle.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S6'] },
      { id: 'origin', title: 'Origin', body: 'It originates from the external occipital protuberance, superior nuchal line, ligamentum nuchae, and spinous processes C7–T12.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S6'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the lateral third of the clavicle, the acromion, and the spine of the scapula.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S6'] },
      { id: 'actions', title: 'Actions', body: 'It elevates, retracts, depresses, and upwardly rotates the scapula; upper fibers extend the neck and the muscle stabilizes the scapula.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S6'] },
      { id: 'innervation', title: 'Innervation', body: 'Motor supply is from the spinal accessory nerve (CN XI), while C3–C4 ventral rami provide sensory and proprioceptive fibers.', sourceIds: ['ANATOMY-S6'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'The trapezius acts on the clavicle and scapula rather than the humerus, and its three parts are descriptive fiber regions at this slice.', sourceIds: ['ANATOMY-S6', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'supraspinatus',
    displayName: 'Supraspinatus',
    leftFma: 'fma32545',
    rightFma: 'fma32544',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S7', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} supraspinatus is FMA {{fma}} and is a rotator cuff muscle.', sourceIds: ['ANATOMY-S13', 'ANATOMY-S7'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} supraspinatus lies in the supraspinous fossa superior to the scapular spine, deep to the trapezius.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'origin', title: 'Origin', body: 'It originates from the supraspinous fossa.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the superior facet of the greater tubercle of the humerus.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'actions', title: 'Actions', body: 'It initiates abduction from 0 to 15 degrees, assists the deltoid, and compresses and stabilizes the humeral head.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'innervation', title: 'Innervation', body: 'The suprascapular nerve supplies it (C5–C6).', sourceIds: ['ANATOMY-S7'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'Rotator cuff membership is limited to supraspinatus, infraspinatus, teres minor, and subscapularis.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'infraspinatus',
    displayName: 'Infraspinatus',
    leftFma: 'fma32548',
    rightFma: 'fma32547',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S7', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} infraspinatus is FMA {{fma}} and is a rotator cuff muscle.', sourceIds: ['ANATOMY-S13', 'ANATOMY-S7'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} infraspinatus lies in the infraspinous fossa inferior to the scapular spine.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'origin', title: 'Origin', body: 'It originates from the infraspinous fossa.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the greater tubercle of the humerus inferior to the supraspinatus insertion.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'actions', title: 'Actions', body: 'It is a primary lateral (external) rotator and stabilizes the glenohumeral joint.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'innervation', title: 'Innervation', body: 'The suprascapular nerve supplies it (C5–C6).', sourceIds: ['ANATOMY-S7'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'Teres major is not a rotator cuff muscle; infraspinatus is the external rotator in the infraspinous fossa.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'teres-minor',
    displayName: 'Teres minor',
    leftFma: 'fma32554',
    rightFma: 'fma32553',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S7', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} teres minor is FMA {{fma}} and is a rotator cuff muscle.', sourceIds: ['ANATOMY-S13', 'ANATOMY-S7'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} teres minor is a narrow muscle on the lateral border of the posterior scapula, deep to the deltoid.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'origin', title: 'Origin', body: 'It originates from the lateral border of the scapula inferior to the infraglenoid tubercle.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the greater tubercle of the humerus inferior to infraspinatus.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'actions', title: 'Actions', body: 'It laterally rotates the humerus, weakly extends it, and stabilizes the glenohumeral joint.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'innervation', title: 'Innervation', body: 'The axillary nerve supplies it (C5–C6).', sourceIds: ['ANATOMY-S7'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'Teres major is not a rotator cuff muscle; teres minor is.', sourceIds: ['ANATOMY-S7', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'subscapularis',
    displayName: 'Subscapularis',
    leftFma: 'fma13415',
    rightFma: 'fma13414',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S7', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} subscapularis is FMA {{fma}} and is a rotator cuff muscle.', sourceIds: ['ANATOMY-S13', 'ANATOMY-S7'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} subscapularis occupies the anterior scapular surface in the subscapular fossa, forms part of the posterior wall of the axilla, and is the deepest rotator cuff muscle.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'origin', title: 'Origin', body: 'It originates from the subscapular fossa.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the lesser tubercle of the humerus.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'actions', title: 'Actions', body: 'It is a primary medial (internal) rotator that stabilizes the humeral head and resists anterior dislocation.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S7'] },
      { id: 'innervation', title: 'Innervation', body: 'The upper and lower subscapular nerves supply it from the posterior cord (C5–C7).', sourceIds: ['ANATOMY-S7'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'Upper and lower fiber descriptions are regional, not separately selectable muscles.', sourceIds: ['ANATOMY-S7', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'serratus-anterior',
    displayName: 'Serratus anterior',
    leftFma: 'fma13399',
    rightFma: 'fma13398',
    sourceIds: ['ANATOMY-S1', 'ANATOMY-S2', 'ANATOMY-S8', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} serratus anterior is FMA {{fma}}.', sourceIds: ['ANATOMY-S13'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} serratus anterior lies on the lateral thoracic wall, deep to the scapula and subscapularis and superficial to the ribs, with a digitated appearance.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S2', 'ANATOMY-S8'] },
      { id: 'origin', title: 'Origin', body: 'Muscle slips arise from ribs 1–8 or 1–9; superior, intermediate, and inferior parts are described clinically.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S8'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the anterior and costal surface of the medial (vertebral) border of the scapula, especially the inferior angle.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S8'] },
      { id: 'actions', title: 'Actions', body: 'It protracts and upwardly rotates the scapula, holds the scapula to the thoracic wall, and can elevate ribs and assist inspiration when the shoulder girdle is fixed.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S2', 'ANATOMY-S8'] },
      { id: 'innervation', title: 'Innervation', body: 'The long thoracic nerve supplies it (C5–C7).', sourceIds: ['ANATOMY-S8'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'Individual rib digitations and superior, intermediate, or inferior fiber regions are not separate muscles.', sourceIds: ['ANATOMY-S8', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'biceps-brachii',
    displayName: 'Biceps brachii',
    leftFma: 'fma37672',
    rightFma: 'fma37671',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S9', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} biceps brachii is FMA {{fma}}.', sourceIds: ['ANATOMY-S13'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} biceps brachii lies in the anterior flexor compartment of the arm, crosses the shoulder and elbow, and has two proximal tendons.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S9'] },
      { id: 'origin', title: 'Origin', body: 'The long head originates from the supraglenoid tubercle and superior glenoid labrum; the short head originates from the coracoid process.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S9'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the radial tuberosity and through the bicipital aponeurosis into the medial forearm fascia.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S9'] },
      { id: 'actions', title: 'Actions', body: 'It strongly supinates the forearm and flexes the elbow, weakly flexes the shoulder, and a long-head shoulder-stabilizing role remains disputed.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S9'] },
      { id: 'innervation', title: 'Innervation', body: 'The musculocutaneous nerve supplies it from the lateral cord (C5–C6).', sourceIds: ['ANATOMY-S9'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'The two heads and the described distinct distal tendons are parts of one muscle, not separate selectable muscles.', sourceIds: ['ANATOMY-S9', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'triceps-brachii',
    displayName: 'Triceps brachii',
    leftFma: 'fma37690',
    rightFma: 'fma37689',
    sourceIds: ['ANATOMY-S2', 'ANATOMY-S10', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} triceps brachii is FMA {{fma}}.', sourceIds: ['ANATOMY-S13'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} triceps brachii lies in the posterior extensor compartment of the arm, with the radial groove between its lateral and medial heads.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S10'] },
      { id: 'origin', title: 'Origin', body: 'The long head originates from the infraglenoid tubercle, the lateral head from the posterior humerus superior to the radial groove, and the medial head from the posterior humerus inferior to the radial groove and the intermuscular septum.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S10'] },
      { id: 'insertion', title: 'Insertion', body: 'All heads converge on the olecranon of the ulna.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S10'] },
      { id: 'actions', title: 'Actions', body: 'It extends the forearm at the elbow; the long head also assists shoulder extension and adduction and stabilizes the humeral head.', sourceIds: ['ANATOMY-S2', 'ANATOMY-S10'] },
      { id: 'innervation', title: 'Innervation', body: 'The radial nerve supplies it (C6–C8); rare partial ulnar or axillary contributions are reported variants.', sourceIds: ['ANATOMY-S10'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'The three heads are parts of one muscle and are descriptive regions at this slice.', sourceIds: ['ANATOMY-S10', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'rectus-abdominis',
    displayName: 'Rectus abdominis',
    leftFma: 'fma13378',
    rightFma: 'fma13377',
    sourceIds: ['ANATOMY-S1', 'ANATOMY-S11', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} rectus abdominis is FMA {{fma}}.', sourceIds: ['ANATOMY-S13'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} rectus abdominis is one of the paired vertical muscles of the anterior abdominal wall, lying within the rectus sheath beside the linea alba.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S11'] },
      { id: 'origin', title: 'Origin', body: 'It originates from the pubic crest and pubic symphysis.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S11'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the xiphoid process and sternum and on costal cartilages 5–7.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S11'] },
      { id: 'actions', title: 'Actions', body: 'It flexes the trunk and lumbar spine, compresses the abdomen, increases intra-abdominal pressure, and stabilizes the pelvis.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S11'] },
      { id: 'innervation', title: 'Innervation', body: 'Thoracoabdominal nerves T7–T11 and the subcostal nerve T12 supply it.', sourceIds: ['ANATOMY-S11'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'Tendinous intersections produce the “six-pack” segmentation and are not separate muscles or heads.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S11', 'ANATOMY-S13'] },
    ],
  },
  {
    slug: 'external-oblique',
    displayName: 'External oblique',
    leftFma: 'fma13337',
    rightFma: 'fma13336',
    sourceIds: ['ANATOMY-S1', 'ANATOMY-S12', 'ANATOMY-S13'],
    facts: [
      { id: 'identity', title: 'Identity', body: '{{sideLabel}} external oblique is FMA {{fma}}.', sourceIds: ['ANATOMY-S13'] },
      { id: 'location', title: 'Location', body: '{{sideLabel}} external oblique is the most superficial and largest anterolateral abdominal wall muscle, with inferomedial “hands in pockets” fibers.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S12'] },
      { id: 'origin', title: 'Origin', body: 'It originates from the external surfaces of the lower seven ribs (ribs 5–12).', sourceIds: ['ANATOMY-S1', 'ANATOMY-S12'] },
      { id: 'insertion', title: 'Insertion', body: 'It inserts on the anterior half of the iliac crest, and its aponeurosis contributes to the linea alba, anterior rectus sheath, and inguinal ligament near the pubic tubercle.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S12'] },
      { id: 'actions', title: 'Actions', body: 'Bilaterally it flexes the trunk and compresses the abdomen; unilaterally it produces ipsilateral lateral flexion and contralateral trunk rotation.', sourceIds: ['ANATOMY-S1', 'ANATOMY-S12'] },
      { id: 'innervation', title: 'Innervation', body: 'Anterior rami T7–T12 supply it, with iliohypogastric and ilioinguinal contributions from T12–L1 to the lower wall.', sourceIds: ['ANATOMY-S12'] },
      { id: 'common-confusion', title: 'Common confusion', body: 'Its aponeurosis and the inguinal ligament are derived structures, not separate muscles.', sourceIds: ['ANATOMY-S12', 'ANATOMY-S13'] },
    ],
  },
]

function renderFact(template: string, side: Side, fmaId: string): string {
  return template
    .replace(/{{sideLabel}}/g, side === 'left' ? 'Left' : 'Right')
    .replace(/{{side}}/g, side)
    .replace(/{{fma}}/g, fmaId)
}

function buildStructure(group: MuscleGroup, side: Side): MuscularStructureContent {
  const fmaId = side === 'left' ? group.leftFma : group.rightFma
  return {
    anatomyId: createAnatomyId(`anatomy:muscle:${group.slug}:${side}`),
    groupId: group.slug,
    displayName: `${side === 'left' ? 'Left' : 'Right'} ${group.displayName}`,
    laterality: side,
    fmaId,
    facts: group.facts.map(fact => ({
      id: `${group.slug}:${side}:${fact.id}`,
      title: fact.title,
      body: renderFact(fact.body, side, fmaId),
      sourceIds: fact.sourceIds,
    })),
  }
}

export const MUSCULAR_STRUCTURES: readonly MuscularStructureContent[] =
  MUSCLE_GROUPS.flatMap(group => [buildStructure(group, 'left'), buildStructure(group, 'right')])

function idsForGroups(groups: readonly string[]): readonly AnatomyId[] {
  return MUSCULAR_STRUCTURES
    .filter(structure => groups.includes(structure.groupId))
    .map(structure => structure.anatomyId)
}

/**
 * Exact `diagrams[].file` values copied from the read-only Bot7 staged manifest at
 * `curriculum-assets-codex-align/public/assets/curriculum/muscular-asset-manifest.json`.
 * They are references only; no Bot7 asset is modified or copied into this patch.
 */
export const MUSCULAR_DIAGRAM_REFS: readonly string[] = [
  'muscular/muscle-hierarchy.svg',
  'muscular/sarcomere-organization.svg',
  'muscular/actin-myosin.svg',
  'muscular/crossbridge-cycle.svg',
  'muscular/atp-in-contraction.svg',
  'muscular/neuromuscular-junction.svg',
  'muscular/excitation-contraction-coupling.svg',
  'muscular/motor-unit-organization.svg',
  'muscular/muscle-contraction.svg',
  'muscular/attachment-diagram.svg',
  'muscular/origins-insertions.svg',
  'muscular/joint-actions.svg',
  'muscular/shoulder-anterior.svg',
  'muscular/shoulder-posterior.svg',
  'muscular/movement-diagram.svg',
  'muscular/rotator-cuff-anatomy.svg',
]

type LessonPlan = {
  readonly lessonId: string
  readonly groups: readonly string[]
  readonly concepts: readonly MuscularConceptSection[]
  readonly diagramRefs: readonly string[]
  readonly guidance: MuscularAppGuidance
}

function scopeSection(lessonId: string, groups: readonly string[]): MuscularConceptSection {
  const names = MUSCLE_GROUPS.filter(group => groups.includes(group.slug)).map(group => group.displayName)
  return {
    id: `${lessonId}:scope`,
    title: 'Reviewed structure scope',
    body: [`This lesson's selectable scope is ${names.join(', ')}, with left and right identities from the Bot1 registry.`],
    sourceIds: ['ANATOMY-S13'],
  }
}

const LESSON_PLANS: readonly LessonPlan[] = [
  {
    lessonId: 'muscular-intro',
    groups: [],
    concepts: INTRO_CONCEPT_SECTIONS,
    diagramRefs: [
      'muscular/muscle-hierarchy.svg',
      'muscular/sarcomere-organization.svg',
      'muscular/actin-myosin.svg',
      'muscular/crossbridge-cycle.svg',
      'muscular/atp-in-contraction.svg',
      'muscular/muscle-contraction.svg',
      'muscular/neuromuscular-junction.svg',
      'muscular/excitation-contraction-coupling.svg',
      'muscular/motor-unit-organization.svg',
      'muscular/attachment-diagram.svg',
      'muscular/origins-insertions.svg',
      'muscular/joint-actions.svg',
    ],
    guidance: {
      lessonId: 'muscular-intro',
      objectives: [
        'Describe skeletal muscle organization from whole muscle through fascicles, fibers, myofibrils, and sarcomeres.',
        'Explain actin, myosin, ATP, neuromuscular activation, and motor units as the basis for graded movement.',
        'Use origin, insertion, and action language when reading the reviewed muscle facts.',
      ],
      practicePrompt: 'Match each reviewed concept statement to its diagram before moving to muscle identification.',
      completionPrompt: 'You have reviewed the sourced foundations for chapter 2 identification.',
    },
  },
  {
    lessonId: 'muscular-upper-torso',
    groups: ['pectoralis-major', 'latissimus-dorsi', 'deltoid', 'trapezius'],
    concepts: [INTRO_CONCEPT_SECTIONS[6]],
    diagramRefs: [
      'muscular/shoulder-anterior.svg',
      'muscular/shoulder-posterior.svg',
      'muscular/origins-insertions.svg',
      'muscular/joint-actions.svg',
    ],
    guidance: {
      lessonId: 'muscular-upper-torso',
      objectives: [
        'Identify pectoralis major, latissimus dorsi, deltoid, and trapezius with left/right identity distinct.',
        'Relate each sourced attachment and action fact to the identification cue.',
      ],
      practicePrompt: 'Identify the highlighted upper-torso muscle, then choose the sourced origin, insertion, and action facts that explain it.',
      completionPrompt: 'Upper-torso identification practice is complete.',
    },
  },
  {
    lessonId: 'muscular-rotator-cuff',
    groups: ['supraspinatus', 'infraspinatus', 'teres-minor', 'subscapularis'],
    concepts: [INTRO_CONCEPT_SECTIONS[6]],
    diagramRefs: [
      'muscular/rotator-cuff-anatomy.svg',
      'muscular/shoulder-posterior.svg',
      'muscular/movement-diagram.svg',
    ],
    guidance: {
      lessonId: 'muscular-rotator-cuff',
      objectives: [
        'Identify the four rotator cuff muscles with left/right identity distinct.',
        'Recall the sourced primary action and stabilization fact for each cuff muscle.',
      ],
      practicePrompt: 'Identify the highlighted cuff muscle, then check whether its action is lateral rotation, medial rotation, or abduction initiation.',
      completionPrompt: 'Rotator cuff identification practice is complete.',
    },
  },
  {
    lessonId: 'muscular-arm',
    groups: ['serratus-anterior', 'biceps-brachii', 'triceps-brachii'],
    concepts: [INTRO_CONCEPT_SECTIONS[6]],
    diagramRefs: [
      'muscular/shoulder-anterior.svg',
      'muscular/attachment-diagram.svg',
      'muscular/joint-actions.svg',
      'muscular/movement-diagram.svg',
    ],
    guidance: {
      lessonId: 'muscular-arm',
      objectives: [
        'Identify serratus anterior, biceps brachii, and triceps brachii with left/right identity distinct.',
        'Distinguish scapular, elbow, and forearm actions using sourced facts.',
      ],
      practicePrompt: 'Identify the highlighted arm or scapular muscle and select the sourced action fact that distinguishes it from its neighbor.',
      completionPrompt: 'Arm and scapular identification practice is complete.',
    },
  },
  {
    lessonId: 'muscular-abdominal-wall',
    groups: ['rectus-abdominis', 'external-oblique'],
    concepts: [INTRO_CONCEPT_SECTIONS[6]],
    // The staged Bot7 set has no abdomen-specific diagram; no path is invented.
    diagramRefs: [],
    guidance: {
      lessonId: 'muscular-abdominal-wall',
      objectives: [
        'Identify rectus abdominis and external oblique with left/right identity distinct.',
        'Explain bilateral and unilateral trunk actions using sourced facts.',
      ],
      practicePrompt: 'Identify the highlighted abdominal wall muscle and distinguish trunk flexion from rotation using the sourced action facts.',
      completionPrompt: 'Abdominal wall identification practice is complete.',
    },
  },
]

export const MUSCULAR_APP_GUIDANCE: readonly MuscularAppGuidance[] = LESSON_PLANS.map(plan => plan.guidance)

export const MUSCULAR_LESSONS: readonly MuscularLessonWithDiagrams[] = LESSON_PLANS.map(plan => ({
  lessonId: plan.lessonId,
  chapterId: 2,
  objectives: plan.guidance.objectives,
  conceptSections: plan.groups.length === 0
    ? plan.concepts
    : [...plan.concepts, scopeSection(plan.lessonId, plan.groups)],
  structureIds: idsForGroups(plan.groups),
  practicePrompt: plan.guidance.practicePrompt,
  challengeType: 'identification',
  diagramRefs: plan.diagramRefs,
}))

export const MUSCULAR_LESSONS_BY_ID: Readonly<Record<string, MuscularLessonWithDiagrams>> =
  Object.fromEntries(MUSCULAR_LESSONS.map(lesson => [lesson.lessonId, lesson]))

export function getMuscularLessonContent(lessonId: string): MuscularLessonWithDiagrams | undefined {
  return MUSCULAR_LESSONS_BY_ID[lessonId]
}

export function getMuscularStructureContent(anatomyId: string): MuscularStructureContent | undefined {
  return MUSCULAR_STRUCTURES.find(structure => structure.anatomyId === anatomyId)
}

export function getAllMuscularStructureIds(): readonly AnatomyId[] {
  return MUSCULAR_STRUCTURES.map(structure => structure.anatomyId)
}

export function getMuscularSource(id: string): MuscularSource | undefined {
  return MUSCULAR_SOURCES.find(source => source.id === id)
}
