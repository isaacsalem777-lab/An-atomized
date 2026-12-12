import type { AnatomyStructure } from '../data/anatomy'
import { HEAD_NECK_LESSON_ID } from '../data/headNeckCurriculum'
import { normalizeAnatomyAnswer } from '../challengeEngine'
import { muscleStructuresById } from '../data/muscleAnatomy'
import { createMuscleId } from '../data/muscleIds'
import type { MuscleFactField } from '../data/muscularFacts'
import { muscularCurriculum } from './muscularCurriculumSource'

export const muscularAtlasRegions = ['Head and Neck', 'Arm', 'Torso', 'Leg', 'Hands', 'Feet'] as const
export type MuscularAtlasRegion = typeof muscularAtlasRegions[number]
type Source = { title: string; url: string }
type AtlasFacts = Record<MuscleFactField, string>

type Entry = {
  id: string
  name: string
  region: MuscularAtlasRegion
}

type ModelEntry = Entry & { kind: 'model'; structure: AnatomyStructure }
type ReferenceEntry = Entry & {
  kind: 'reference'
  identityIds: readonly string[]
  facts: AtlasFacts
  sources: readonly Source[]
  variation?: string
}

export type MuscularAtlasEntry = ModelEntry | ReferenceEntry

const regionByLesson = new Map<string, MuscularAtlasRegion>([
  [HEAD_NECK_LESSON_ID, 'Head and Neck'],
  ['arm', 'Arm'],
  ['torso', 'Torso'],
  ['leg', 'Leg'],
  ['hands', 'Hands'],
  ['feet', 'Feet'],
])

const classification = (id: number): Source => ({
  title: 'FIPAT Terminologia Anatomica · ' + id,
  url: 'https://ta2viewer.openanatomy.org/?id=' + id,
})

const tongueSources = [
  { title: 'Fenech et al. · Tongue muscle attachments and actions', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12661075/' },
  { title: 'StatPearls · Tongue', url: 'https://www.ncbi.nlm.nih.gov/books/NBK507782/' },
  { title: 'Sakamoto · Intrinsic muscle arrangement', url: 'https://pubmed.ncbi.nlm.nih.gov/29470649/' },
]
const abdominalSource = {
  title: 'University of Arkansas for Medical Sciences · Abdominal muscle table',
  url: 'https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-abdominal-region/',
}
const backSource = {
  title: 'University of Utah · Deep Back and Suboccipital Region',
  url: 'https://anatomy.med.utah.edu/diganat/PT/2014_lecture/L08_deep_back_suboccipital.pdf#page=3',
}
const hypoglossalNerve = 'Hypoglossal nerve (cranial nerve XII).'
const auricleSources = [
  { title: 'StatPearls · External Ear Anatomy', url: 'https://www.ncbi.nlm.nih.gov/books/NBK470359/' },
  { title: 'Anatomy for Plastic Surgery · Auricle', url: 'https://www.asau.ru/files/pdf/1246630.pdf#page=182' },
  { title: 'Gray’s Anatomy · Auricular muscles', url: 'https://www.minams.edu.pk/cPanel/ebooks/a%20and%20p/Grays%20Anatomy-16g.pdb%20%28%20PDFDrive%20%29.pdf#page=650' },
]
const lateralEarNerve = 'Temporal branch of the facial nerve (cranial nerve VII).'
const medialEarNerve = 'Posterior auricular branch of the facial nerve (cranial nerve VII).'


function pairedReference(
  id: string,
  name: string,
  region: MuscularAtlasRegion,
  ta2Id: number,
  facts: AtlasFacts,
  sources: readonly Source[],
  variation?: string,
): ReferenceEntry {
  return {
    kind: 'reference', id, name, region, facts, variation,
    identityIds: [createMuscleId(id, 'left'), createMuscleId(id, 'right')],
    sources: [classification(ta2Id), ...sources],
  }
}

const studyReferences = [
  pairedReference('superior-longitudinal-muscle-of-tongue', 'Superior longitudinal lingual muscle', 'Head and Neck', 2122, {
    location: 'Just under the mucosa on top of the tongue, above the transverse and vertical fibers.',
    origin: 'Connective tissue beneath the mucosa of the posterior tongue and the lingual septum.',
    insertion: 'Connective tissue along the front and sides of the tongue.',
    action: 'Shortens the tongue and curls its tip upward.',
    innervation: hypoglossalNerve,
  }, tongueSources),
  pairedReference('inferior-longitudinal-muscle-of-tongue', 'Inferior longitudinal lingual muscle', 'Head and Neck', 2123, {
    location: 'A lower band on each side of the tongue, separated from the adjacent genioglossus by the paramedian septum.',
    origin: 'Root of the tongue. Some descriptions also report fibers from the body of the hyoid.',
    insertion: 'Underside of the tongue tip, blending with nearby extrinsic muscle fibers.',
    action: 'Shortens and thickens the tongue and curls its tip downward.',
    innervation: hypoglossalNerve,
  }, tongueSources),
  pairedReference('transverse-muscle-of-tongue', 'Transverse muscle of tongue', 'Head and Neck', 2124, {
    location: 'Inside the tongue, where fibers fan sideways and interlace with vertical fibers.',
    origin: 'Midline lingual septum.',
    insertion: 'Connective tissue at the sides of the tongue.',
    action: 'Narrows and lengthens the tongue.',
    innervation: hypoglossalNerve,
  }, tongueSources),
  pairedReference('vertical-muscle-of-tongue', 'Vertical muscle of tongue', 'Head and Neck', 2125, {
    location: 'Fibers run between deep and superficial regions of the tongue and interlace with transverse fibers.',
    origin: 'Deep tissue of the tongue, including fibers interwoven with genioglossus.',
    insertion: 'Lingual aponeurosis beneath the mucosa of the tongue.',
    action: 'Flattens and broadens the tongue.',
    innervation: hypoglossalNerve,
  }, tongueSources),
  pairedReference('helicis-major', 'Helicis major', 'Head and Neck', 2093, {
    location: 'A narrow band along the front rim of the external ear.',
    origin: 'Spine of the helix in the description used by Gray.',
    insertion: 'Front margin of the helix near its backward curve.',
    action: 'Applies subtle tension to the front rim of the helix.',
    innervation: lateralEarNerve,
  }, auricleSources, 'Published accounts use opposite origin and insertion labels for the same two attachment sites.'),
  pairedReference('helicis-minor', 'Helicis minor', 'Head and Neck', 2094, {
    location: 'An oblique band over the crus, the fold where the helix continues into the bowl of the ear.',
    origin: 'Spine of the helix.',
    insertion: 'Crus of the helix.',
    action: 'Applies subtle tension to the root of the helix.',
    innervation: lateralEarNerve,
  }, auricleSources),
  pairedReference('tragicus', 'Tragicus', 'Head and Neck', 2095, {
    location: 'A small vertical band over the outer surface of the tragus, in front of the ear canal.',
    origin: 'Cartilage of the tragus.',
    insertion: 'Another part of the same tragal cartilage.',
    action: 'Tenses the tragus.',
    innervation: lateralEarNerve,
  }, auricleSources),
  pairedReference('antitragicus', 'Antitragicus', 'Head and Neck', 2098, {
    location: 'Over the antitragus, the small prominence opposite the tragus.',
    origin: 'Outer portion of the antitragus.',
    insertion: 'Described by Gray as reaching the tail of the helix and the antihelix.',
    action: 'Tenses the antitragal region of the external ear.',
    innervation: lateralEarNerve,
  }, auricleSources, 'Another dissection reference lists both attachment ends at the antitragus.'),
  pairedReference('transverse-muscle-of-auricle', 'Transverse muscle of auricle', 'Head and Neck', 2099, {
    location: 'On the cranial surface of the external ear, facing the head.',
    origin: 'Convexity behind the concha, the ear bowl.',
    insertion: 'Convexity behind the groove between the helix and antihelix.',
    action: 'Tenses the cartilage between these areas, contributing to the back surface contour.',
    innervation: medialEarNerve,
  }, auricleSources),
  pairedReference('oblique-muscle-of-auricle', 'Oblique muscle of auricle', 'Head and Neck', 2100, {
    location: 'Short fibers on the cranial surface above the conchal region.',
    origin: 'Upper rear region of the conchal eminence in the description used by Gray.',
    insertion: 'The adjacent prominence above the concha.',
    action: 'Tenses a small area of cartilage on the back of the ear.',
    innervation: medialEarNerve,
  }, auricleSources, 'A surgical anatomy table reverses the origin and insertion labels for this band.'),
  pairedReference('internal-oblique', 'Internal abdominal oblique', 'Torso', 2373, {
    location: 'Middle muscle layer of the anterolateral abdominal wall, deep to external oblique.',
    origin: 'Thoracolumbar fascia, anterior iliac crest, and lateral inguinal ligament.',
    insertion: 'Lower ribs, linea alba, and pubic crest through its aponeurosis.',
    action: 'Compresses the abdomen and aids trunk flexion, side bending, and rotation toward the same side.',
    innervation: 'Lower thoracoabdominal and subcostal nerves, with iliohypogastric and ilioinguinal contributions.',
  }, [abdominalSource, {
    title: 'StatPearls · Anterolateral Abdominal Wall',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK525975/',
  }]),
  pairedReference('transversus-abdominis', 'Transversus abdominis', 'Torso', 2375, {
    location: 'Deepest of the three flat abdominal muscle layers, under internal oblique.',
    origin: 'Inner surfaces of the lower six costal cartilages, thoracolumbar fascia, iliac crest, and lateral inguinal ligament.',
    insertion: 'Linea alba, pubic crest, and pecten pubis.',
    action: 'Compresses the abdominal contents and helps regulate abdominal pressure.',
    innervation: 'Lower thoracoabdominal and subcostal nerves, with iliohypogastric and ilioinguinal contributions.',
  }, [abdominalSource]),
  pairedReference('longissimus-thoracis', 'Longissimus thoracis', 'Torso', 2263, {
    location: 'Thoracic and lumbar portion of the middle erector spinae column, medial to iliocostalis.',
    origin: 'Lumbar transverse processes and the adjacent erector spinae attachment, where it blends with iliocostalis.',
    insertion: 'Thoracic transverse processes and lower ribs.',
    action: 'Extends the spine when both sides act and bends it to the same side when one side acts.',
    innervation: 'Segmental dorsal rami of spinal nerves.',
  }, [backSource]),
  pairedReference('iliocostalis-lumborum', 'Iliocostalis lumborum', 'Torso', 2258, {
    location: 'Lower part of the outermost erector spinae column, lateral to longissimus.',
    origin: 'Iliac crest and the common lower erector spinae aponeurosis.',
    insertion: 'Lower ribs and thoracolumbar fascia in the regional teaching description.',
    action: 'Extends the spine when both sides act and bends it to the same side when one side acts.',
    innervation: 'Segmental dorsal rami of spinal nerves.',
  }, [backSource]),
  pairedReference('plantaris', 'Plantaris', 'Leg', 2663, {
    location: 'Superficial posterior leg. Its thin tendon descends between gastrocnemius and soleus.',
    origin: 'Femur just above the lateral condyle, near the posterior knee capsule.',
    insertion: 'Often attaches to the medial calcaneus near the calcaneal tendon.',
    action: 'Weakly assists ankle plantarflexion and knee flexion.',
    innervation: 'Tibial nerve.',
  }, [
    { title: 'Nayak et al. · Anatomical variation in plantaris', url: 'https://pubmed.ncbi.nlm.nih.gov/20589356/' },
    { title: 'Park et al. · Cadaveric study of plantaris tendon insertions', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9140714/' },
    { title: 'Nayak et al. · Additional tendinous origin of plantaris', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2671970/' },
  ], 'Plantaris may be absent. Its tendon can attach ahead of or blend with the calcaneal tendon or end in deep fascia.'),
]

const registeredModels = new Map<string, ModelEntry>()
for (const lesson of muscularCurriculum.MUSCULAR_LESSONS ?? []) {
  const region = regionByLesson.get(lesson.lessonId)
  if (!region) continue
  for (const id of lesson.structureIds) {
    const structure = muscleStructuresById.get(id)
    if (!structure?.selectable || !structure.meshAssociations.length) continue
    const side = structure.laterality
    const name = side === 'left' || side === 'right' ? structure.name + ' (' + side + ')' : structure.name
    registeredModels.set(id, { kind: 'model', id, name, region, structure })
  }
}

export const muscularAtlasEntries: readonly MuscularAtlasEntry[] = [
  ...registeredModels.values(),
  ...studyReferences.filter(entry => entry.identityIds.some(id => !registeredModels.has(id))),
].sort((left, right) => left.name.localeCompare(right.name, 'en'))

export function matchesMuscularAtlasQuery(entry: MuscularAtlasEntry, query: string): boolean {
  const terms = normalizeAnatomyAnswer(query).split(' ').filter(Boolean)
  const searchable = normalizeAnatomyAnswer([
    entry.name, entry.region, entry.id.replace(/-/g, ' '), ...(entry.kind === 'model' ? entry.structure.aliases ?? [] : []),
  ].join(' '))
  return terms.every(term => searchable.includes(term))
}
