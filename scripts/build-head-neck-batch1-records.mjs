// Build integration-ready anatomical records for the validated Bot2 Batch 1
// head/neck geometry. Every fact field is tied to a reviewed HTTPS source that
// explicitly supports that field. Geometry provenance comes from the manifest.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular', 'm3-head-neck-batch1.manifest.json'), 'utf8'))
const index = JSON.parse(readFileSync(path.join(repoRoot, 'docs', 'm3', 'head-neck-geometry-index.json'), 'utf8'))
const indexById = new Map(index.records.map(record => [record.id, record]))

const ref = (id, title, publisher, url, supports) => ({ id, title, publisher, url, supports, reviewStatus: 'reviewed' })

const R = {
  T2273: ref('ta2-2273', 'TA2: musculus splenius capitis', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2273', ['location', 'relationship']),
  T2274: ref('ta2-2274', 'TA2: musculus splenius colli', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2274', ['location', 'relationship']),
  T2065: ref('ta2-2065', 'TA2: musculus depressor septi nasi', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2065', ['location', 'relationship']),
  T2132: ref('ta2-2132', 'TA2: musculus palatopharyngeus', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2132', ['location', 'relationship']),
  T2196: ref('ta2-2196', 'TA2: musculus cricoarytenoideus posterior', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2196', ['location', 'relationship']),
  T2198: ref('ta2-2198', 'TA2: musculus cricoarytenoideus lateralis', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2198', ['location', 'relationship']),
  T2261: ref('ta2-2261', 'TA2: musculus iliocostalis colli', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2261', ['location', 'relationship']),
  T2265: ref('ta2-2265', 'TA2: musculus longissimus colli', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2265', ['location', 'relationship']),
  T2270: ref('ta2-2270', 'TA2: musculus spinalis capitis', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2270', ['location', 'relationship']),
  T2269: ref('ta2-2269', 'TA2: musculus spinalis colli', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2269', ['location', 'relationship']),
  T2282: ref('ta2-2282', 'TA2: musculus semispinalis colli', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2282', ['location', 'relationship']),
  I_SC: ref('imaios-splenius-capitis', 'Splenius capitis muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/splenius-capitis-muscle-1541082700', ['location', 'origin', 'insertion', 'action', 'innervation']),
  I_SCerv: ref('imaios-splenius-colli', 'Splenius colli muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/splenius-colli-muscle-1541082724', ['location', 'origin', 'insertion', 'innervation']),
  I_Dep: ref('imaios-depressor-septi-nasi', 'Depressor septi nasi', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/depressor-septi-nasi-1541081624', ['location', 'origin', 'insertion', 'action', 'innervation']),
  I_Pal: ref('imaios-palatopharyngeus', 'Palatopharyngeus muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/palatopharyngeus-muscle-1541082768', ['location', 'origin', 'insertion', 'action', 'innervation']),
  I_PCA: ref('imaios-posterior-cricoarytenoid', 'Posterior cricoarytenoid muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/posterior-cricoarytentoid-muscle-1541081808', ['location', 'origin', 'insertion', 'action', 'innervation']),
  I_LCA: ref('imaios-lateral-cricoarytenoid', 'Lateral cricoarytenoid muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/lateral-cricoarytenoid-muscle-1541081840', ['location', 'origin', 'insertion', 'action', 'innervation']),
  I_Ilio: ref('imaios-iliocostalis-colli', 'Iliocostalis colli muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/iliocostalis-colli-muscle-1541082840', ['location', 'origin', 'insertion']),
  I_Long: ref('imaios-longissimus-colli', 'Longissimus colli muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/longissimus-colli-muscle-1541082968', ['location', 'origin', 'insertion', 'innervation']),
  I_SpCap: ref('imaios-spinalis-capitis', 'Spinalis capitis muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/spinalis-capitis-muscle-1541083120', ['location']),
  I_SpCerv: ref('imaios-spinalis-colli', 'Spinalis colli muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/spinalis-colli-muscle-1541083096', ['location', 'origin', 'insertion']),
  I_Semi: ref('imaios-semispinalis-colli', 'Semispinalis colli muscle', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/semispinalis-colli-muscle-1541082980', ['location', 'origin', 'insertion']),
  I_SpleniusGroup: ref('imaios-splenius-muscles', 'Splenius muscles', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/splenius-muscles-1541082692', ['location']),
  I_Erect: ref('imaios-erector-spinae', 'Erector spinae', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/erector-spinae-1541083104', ['location', 'origin', 'insertion', 'action', 'innervation']),
  I_IlioGroup: ref('imaios-iliocostalis-muscles', 'Iliocostalis muscles', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/iliocostalis-muscles-1541082712', ['location', 'action', 'innervation']),
  I_LongGroup: ref('imaios-longissimus-muscles', 'Longissimus muscles', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/longissimus-muscles-1541082864', ['location', 'origin', 'insertion', 'action', 'innervation']),
  I_SpinalisGroup: ref('imaios-spinalis-muscles', 'Spinalis muscles', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/spinalis-muscles-1541083000', ['location', 'innervation']),
  I_TransGroup: ref('imaios-transversospinal-muscles', 'Transversospinal muscles', 'IMAIOS e-Anatomy', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/transversospinal-muscles-1541082732', ['location', 'action']),
  K_SC: ref('kenhub-splenius-capitis', 'Splenius capitis muscle', 'Kenhub', 'https://www.kenhub.com/en/library/anatomy/splenius-capitis-muscle', ['location', 'origin', 'insertion', 'action', 'innervation']),
  K_SCerv: ref('kenhub-splenius-cervicis', 'Splenius cervicis muscle', 'Kenhub', 'https://www.kenhub.com/en/library/anatomy/splenius-cervicis-muscle', ['location', 'origin', 'insertion', 'action', 'innervation']),
  K_Semi: ref('kenhub-semispinalis-cervicis', 'Semispinalis cervicis muscle', 'Kenhub', 'https://www.kenhub.com/en/library/anatomy/semispinalis-cervicis-muscle', ['location', 'origin', 'insertion', 'action', 'innervation']),
  P_Pal: ref('pubmed-32491749', 'Palatopharyngeus action abstract', 'StatPearls / PubMed', 'https://pubmed.ncbi.nlm.nih.gov/32491749/', ['action']),
  P_SpCap: ref('pubmed-7559114', 'Accessory splenius capitis case report', 'PubMed', 'https://pubmed.ncbi.nlm.nih.gov/7559114/', ['relationship']),
}

const muscleDefinitions = {
  'splenius-capitis': {
    name: 'Splenius capitis',
    ta2: '2273', fma: '22653', ta98: 'A04.3.02.103',
    aliases: ['splenius capitis muscle', 'musculus splenius capitis'],
    location: { values: ['Posterior neck; dorsal spinotransverse/splenius muscle, deep to sternocleidomastoid.'], references: [R.T2273, R.I_SC, R.I_SpleniusGroup, R.K_SC] },
    origin: { values: ['Lower nuchal ligament and upper thoracic/cervicothoracic spinous processes; sources differ: C7–T6 (IMAIOS) vs C7–T3 (Kenhub).'], references: [R.I_SC, R.K_SC] },
    insertion: { values: ['Mastoid process and occipital bone just below the lateral third of the superior nuchal line.'], references: [R.I_SC, R.K_SC] },
    action: { values: ['Bilateral: extends head/neck', 'Unilateral: ipsilateral lateral flexion and rotation of head/neck'], references: [R.I_SC, R.K_SC] },
    innervation: { values: ['Upper cervical posterior rami; reported as C3–C4 by IMAIOS and C2–C3 by Kenhub.'], references: [R.I_SC, R.K_SC] },
    notes: ['Source segmental levels and upper cervical rami differ between IMAIOS and Kenhub; both are retained rather than silently normalized.'],
  },
  'splenius-cervicis': {
    name: 'Splenius cervicis',
    ta2: '2274', fma: '22681', ta98: 'A04.3.02.104',
    aliases: ['splenius colli muscle', 'musculus splenius colli', 'splenius cervicis'],
    location: { values: ['Posterolateral neck; splenius group of dorsal/epaxial muscles.'], references: [R.T2274, R.I_SCerv, R.I_SpleniusGroup, R.K_SCerv] },
    origin: { values: ['Spinous processes of T3–T6.'], references: [R.I_SCerv, R.K_SCerv] },
    insertion: { values: ['Posterior tubercles of transverse processes of C1–C3.'], references: [R.I_SCerv, R.K_SCerv] },
    action: { values: ['Unilateral: ipsilateral lateral flexion and rotation of neck', 'Bilateral: extension of neck'], references: [R.K_SCerv] },
    innervation: { values: ['Lower cervical posterior rami; IMAIOS gives C5–C6, Kenhub gives lateral branches of posterior rami of lower cervical spinal nerves.'], references: [R.I_SCerv, R.K_SCerv] },
    notes: ['TA2 uses splenius colli; cervicis is the accepted English equivalent. Source nodes use Splenius_colli_muscle.'],
  },
  'depressor-septi-nasi': {
    name: 'Depressor septi nasi',
    ta2: '2065', fma: '46777', ta98: 'A04.1.03.017',
    aliases: ['depressor septi nasi', 'depressor septi nasi muscle', 'musculus depressor septi nasi'],
    location: { values: ['Paired facial expression muscle of the nasal region.'], references: [R.T2065, R.I_Dep] },
    origin: { values: ['Incisive fossa of the maxilla.'], references: [R.I_Dep] },
    insertion: { values: ['Lower part of nasal septum and ala; lower nasal septal cartilage.'], references: [R.I_Dep] },
    action: { values: ['Depresses nasal septum/tip of nose', 'Opens or widens nostrils'], references: [R.I_Dep] },
    innervation: { values: ['Buccal branch of the facial nerve (CN VII).'], references: [R.I_Dep] },
    notes: ['TA2 lists origo nasalis musculi orbicularis oris as a related term, not a safe alias.'],
  },
  palatopharyngeus: {
    name: 'Palatopharyngeus',
    ta2: '2132', fma: '46666', ta98: 'A05.3.01.108',
    aliases: ['palatopharyngeus muscle', 'musculus palatopharyngeus', 'musculus pharyngopalatinus'],
    location: { values: ['Soft-palate/pharyngeal muscle; posterior pillar of fauces (palatopharyngeal arch).'], references: [R.T2132, R.I_Pal] },
    origin: { values: ['Superior surface of palatine aponeurosis and posterior margin of hard palate.'], references: [R.I_Pal] },
    insertion: { values: ['Posterior border of thyroid cartilage and pharyngeal wall; blends with salpingopharyngeus and stylopharyngeus.'], references: [R.I_Pal] },
    action: { values: ['Elevates pharynx and larynx', 'Depresses soft palate / narrows oropharyngeal isthmus', 'StatPearls abstract: tenses the soft palate and draws the pharynx anteriorly'], references: [R.I_Pal, R.P_Pal] },
    innervation: { values: ['Pharyngeal branch of vagus nerve (CN X) via pharyngeal plexus; cranial accessory contribution noted.'], references: [R.I_Pal] },
    notes: ['Action emphasis differs between IMAIOS and the StatPearls abstract; both are retained.'],
  },
  'posterior-cricoarytenoid': {
    name: 'Posterior cricoarytenoid',
    ta2: '2196', fma: '46576', ta98: 'A06.2.08.007',
    aliases: ['posterior cricoarytenoid muscle', 'musculus cricoarytenoideus posterior', 'musculus cricoarytaenoideus dorsalis', 'posterior crico-arytenoid muscle'],
    location: { values: ['Intrinsic laryngeal muscle on the posterior cricoid–arytenoid complex.'], references: [R.T2196, R.I_PCA] },
    origin: { values: ['Posterior surface/lamina of cricoid cartilage.'], references: [R.I_PCA] },
    insertion: { values: ['Muscular process of arytenoid cartilage.'], references: [R.I_PCA] },
    action: { values: ['Abducts vocal folds', 'Laterally rotates arytenoid cartilages', 'Opens rima glottidis'], references: [R.I_PCA] },
    innervation: { values: ['Recurrent laryngeal nerve/branch of vagus nerve (CN X).'], references: [R.I_PCA] },
    notes: ['TA2 en_US string contains the typo "posterior cricoarytentoid muscle"; the typo is not used as a display name.'],
  },
  'lateral-cricoarytenoid': {
    name: 'Lateral cricoarytenoid',
    ta2: '2198', fma: '46579', ta98: 'A06.2.08.008',
    aliases: ['lateral cricoarytenoid muscle', 'musculus cricoarytaenoideus lateralis', 'lateral crico-arytenoid muscle'],
    location: { values: ['Intrinsic laryngeal muscle on lateral cricoid arch–arytenoid complex.'], references: [R.T2198, R.I_LCA] },
    origin: { values: ['Lateral part / upper border of the arch of cricoid cartilage.'], references: [R.I_LCA] },
    insertion: { values: ['Muscular process of arytenoid cartilage.'], references: [R.I_LCA] },
    action: { values: ['Adducts vocal folds', 'Medially rotates arytenoid cartilages', 'Closes rima glottidis'], references: [R.I_LCA] },
    innervation: { values: ['Recurrent laryngeal nerve/branch of vagus nerve (CN X).'], references: [R.I_LCA] },
    notes: ['TA2 Latin string contains a spelling error; the reviewed alias above is used instead.'],
  },
  'iliocostalis-cervicis': {
    name: 'Iliocostalis cervicis',
    ta2: '2261', fma: '22704', ta98: 'A04.3.02.112',
    aliases: ['iliocostalis colli muscle', 'cervicalis ascendens'],
    location: { values: ['Most lateral erector-spinae column; cervical part in upper thoracic/cervical region.'], references: [R.T2261, R.I_Ilio, R.I_Erect, R.I_IlioGroup] },
    origin: { values: ['Angles of ribs 3–6.'], references: [R.I_Ilio] },
    insertion: { values: ['Posterior tubercles of transverse processes of C4–C6.'], references: [R.I_Ilio] },
    action: { values: ['Extends cervical spine', 'Laterally flexes cervical spine'], references: [R.I_IlioGroup] },
    innervation: { values: ['Segmental dorsal rami of spinal nerves at corresponding levels.'], references: [R.I_IlioGroup] },
    notes: ['TA2 uses iliocostalis colli. The unsuffixed left source node Iliocostalis_colli_muscle is spatially verified as left; the r node is right.'],
  },
  'longissimus-cervicis': {
    name: 'Longissimus cervicis',
    ta2: '2265', fma: '22711', ta98: 'A04.3.02.113',
    aliases: ['longissimus colli muscle', 'longissimus cervicis', 'transversalis cervicis'],
    location: { values: ['Intermediate erector-spinae column; thoracic-to-cervical part, medial to longissimus thoracis.'], references: [R.T2265, R.I_Long, R.I_LongGroup, R.I_Erect] },
    origin: { values: ['Upper thoracic transverse processes; sources list T6–T1 (individual page) or T1–T5 (group page).'], references: [R.I_Long, R.I_LongGroup] },
    insertion: { values: ['Posterior tubercles of cervical transverse processes, mainly C2–C6; one summary also lists C7–C2.'], references: [R.I_Long, R.I_LongGroup] },
    action: { values: ['Extension of spine', 'Lateral flexion of spine'], references: [R.I_LongGroup, R.I_Erect] },
    innervation: { values: ['Posterior branches/rami of spinal nerves.'], references: [R.I_Long, R.I_LongGroup] },
    notes: ['TA2 uses longissimus colli; segmental ranges differ between IMAIOS pages.'],
  },
  'spinalis-capitis': {
    name: 'Spinalis capitis',
    ta2: '2270', fma: '22775', ta98: null,
    aliases: ['spinalis capitis muscle', 'musculus spinalis capitis', 'biventer cervicis', 'musculus transversooccipitalis'],
    location: { values: ['Medial erector-spinae/upper cervical–occipital region; often inseparable from semispinalis capitis.'], references: [R.T2270, R.I_SpCap, R.I_Erect] },
    origin: { values: ['Cervical vertebrae at group level; no separate origin given on the cited individual entry.'], references: [R.I_Erect] },
    insertion: { values: ['Occipital bone at group level; no separate insertion given on the cited individual entry.'], references: [R.I_Erect] },
    action: { values: ['No separately documented action; erector-spinae group extends vertebral column'], references: [R.I_Erect] },
    innervation: { values: ['No separate nerve documented; spinalis group is listed as posterior branch of spinal nerve.'], references: [R.I_SpinalisGroup] },
    notes: ['LOW CONFIDENCE: TA2 says it is generally the most medial part of semispinalis capitis and may be a separate entity; IMAIOS says usually inseparably connected; a peer-reviewed case report describes an accessory variant. Do not present as an unambiguous separate muscle.', 'This ID is also present in Kilo\'s delivered suboccipital/posterior-neck bundle; do not extract again.'],
  },
  'spinalis-cervicis': {
    name: 'Spinalis cervicis',
    ta2: '2269', fma: null, ta98: null,
    aliases: ['spinalis colli muscle', 'musculus spinalis colli', 'spinalis cervicis'],
    location: { values: ['Medial erector-spinae cervical/upper thoracic region; described as inconstant by IMAIOS.'], references: [R.T2269, R.I_SpCerv, R.I_Erect] },
    origin: { values: ['Lower ligamentum nuchae, C7 spinous process, sometimes T1–T2 spinous processes.'], references: [R.I_SpCerv] },
    insertion: { values: ['Spinous process of axis (C2), occasionally the two vertebrae below (C3–C4).'], references: [R.I_SpCerv] },
    action: { values: ['No separately documented action; erector-spinae group extends vertebral column'], references: [R.I_Erect] },
    innervation: { values: ['No separate nerve documented; spinalis group is listed as posterior branch of spinal nerve.'], references: [R.I_SpinalisGroup] },
    notes: ['LOW CONFIDENCE: IMAIOS calls spinalis colli an inconstant muscle while TA2 lists it as accepted. No side-specific FMA ID verified.'],
  },
  'semispinalis-cervicis': {
    name: 'Semispinalis cervicis',
    ta2: '2282', fma: '22829', ta98: 'A04.3.02.207',
    aliases: ['semispinalis colli muscle', 'musculus semispinalis colli', 'semispinalis cervicis'],
    location: { values: ['Transversospinalis muscle of upper thoracic/cervical back, deep to semispinalis capitis.'], references: [R.T2282, R.I_Semi, R.I_TransGroup, R.K_Semi] },
    origin: { values: ['Transverse processes of upper five or six thoracic vertebrae; Kenhub specifies T1–T6.'], references: [R.I_Semi, R.K_Semi] },
    insertion: { values: ['Cervical spinous processes from axis (C2) to C5.'], references: [R.I_Semi, R.K_Semi] },
    action: { values: ['Bilateral: extends head, cervical spine and thoracic spine', 'Unilateral: ipsilateral lateral flexion and contralateral rotation'], references: [R.K_Semi, R.I_TransGroup] },
    innervation: { values: ['Medial branches of posterior rami of spinal nerves.'], references: [R.K_Semi] },
    notes: ['TA2 uses semispinalis colli; no side-specific FMA instance IDs were verified.'],
  },
}

const records = []
for (const mesh of manifest.meshes) {
  const slug = mesh.structureId.replace(/^anatomy:muscle:/, '').replace(/:(left|right)$/, '')
  const definition = muscleDefinitions[slug]
  if (!definition) throw new Error(`No anatomy definition for ${mesh.structureId}`)
  const indexRecord = indexById.get(mesh.structureId)
  records.push({
    id: mesh.structureId,
    name: `${definition.name} ${mesh.laterality}`,
    laterality: mesh.laterality,
    designation: 'required',
    classification: mesh.classification,
    identifiers: {
      ta2: definition.ta2,
      fma: definition.fma,
      ta98: definition.ta98,
      aliases: definition.aliases,
      sideSpecificFma: null,
    },
    facts: {
      location: definition.location,
      origin: definition.origin,
      insertion: definition.insertion,
      action: definition.action,
      innervation: definition.innervation,
    },
    sourceNode: {
      name: mesh.sourceNodeName,
      path: mesh.sourceNodePath,
      note: indexRecord?.note ?? null,
      confidence: indexRecord?.confidence ?? null,
    },
    geometry: [{
      url: manifest.runtime.url,
      node: mesh.nodeName,
      sha256: manifest.runtime.sha256,
      laterality: mesh.laterality,
      triangles: mesh.triangles,
    }],
    notes: definition.notes,
    license: {
      id: manifest.licenseId,
      url: manifest.licenseUrl,
      credit: manifest.credit,
    },
    integration: {
      lesson: 'head',
      status: 'geometry-ready-pending-owner-review',
      note: 'Bot10 owns runtime integration. This record is evidence and an extraction-ready mapping, not a coverage claim.',
    },
  })
}

const report = {
  bundle: manifest.assetId,
  generatedBy: 'scripts/build-head-neck-batch1-records.mjs',
  count: records.length,
  geometrySha256: manifest.runtime.sha256,
  sourceReferenceCount: Object.keys(R).length,
  records,
}
writeFileSync(path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-batch1-records.json'), `${JSON.stringify(report, null, 2)}\n`)
console.log(`Wrote ${records.length} Batch 1 anatomical records with ${Object.keys(R).length} reviewed sources`)
