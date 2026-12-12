import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const ACK = 'ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.'
const OUT = path.resolve('docs/curriculum/muscular')
const BOT1_EVIDENCE = 'research-inputs/worktrees/m3-hn-bot1-facial/docs/m3/inventory/LIMB-HAND-FOOT-TORSO-GEOMETRY-EVIDENCE.json'
const BOT1_RAW = fs.readFileSync(BOT1_EVIDENCE, 'utf8')
const bot1 = JSON.parse(BOT1_RAW)
const bot1Sha = crypto.createHash('sha256').update(BOT1_RAW).digest('hex')

const sources = {
  'ANATOMY-S1': { id: 'ANATOMY-S1', title: 'OpenStax Anatomy and Physiology 2e, 11.4 Axial Muscles of the Abdominal Wall and Thorax', publisher: 'OpenStax, Rice University', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax' },
  'ANATOMY-S2': { id: 'ANATOMY-S2', title: 'OpenStax Anatomy and Physiology 2e, 11.5 Muscles of the Pectoral Girdle and Upper Limbs', publisher: 'OpenStax, Rice University', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs' },
  'ANATOMY-S3': { id: 'ANATOMY-S3', title: 'StatPearls, Anatomy, Thorax, Pectoralis Major', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK525991/' },
  'ANATOMY-S4': { id: 'ANATOMY-S4', title: 'StatPearls, Anatomy, Back, Latissimus Dorsi', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK448120/' },
  'ANATOMY-S5': { id: 'ANATOMY-S5', title: 'StatPearls, Anatomy, Shoulder and Upper Limb, Deltoid Muscle', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK537056/' },
  'ANATOMY-S6': { id: 'ANATOMY-S6', title: 'StatPearls, Anatomy, Back, Trapezius', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK518994/' },
  'ANATOMY-S7': { id: 'ANATOMY-S7', title: 'StatPearls, Anatomy, Rotator Cuff', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK441844/' },
  'ANATOMY-S8': { id: 'ANATOMY-S8', title: 'StatPearls, Anatomy, Thorax, Serratus Anterior Muscles', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK531457/' },
  'ANATOMY-S9': { id: 'ANATOMY-S9', title: 'StatPearls, Anatomy, Shoulder and Upper Limb, Biceps Muscle', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK519538/' },
  'ANATOMY-S10': { id: 'ANATOMY-S10', title: 'StatPearls, Anatomy, Shoulder and Upper Limb, Triceps Muscle', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK536996/' },
  'ANATOMY-S11': { id: 'ANATOMY-S11', title: 'StatPearls, Anatomy, Abdomen and Pelvis, Rectus Sheath', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK537153/' },
  'ANATOMY-S12': { id: 'ANATOMY-S12', title: 'StatPearls, Anatomy, Abdomen and Pelvis: Anterolateral Abdominal Wall', publisher: 'StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK525975/' },
  'FMA-OLS4': { id: 'FMA-OLS4', title: 'FMA terms via EBI OLS4', publisher: 'FMA via EBI OLS4', url: 'https://www.ebi.ac.uk/ols4/api/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma9627' },
  'FIPAT-TA2-PART2': { id: 'FIPAT-TA2-PART2', title: 'FIPAT Terminologia Anatomica 2, Part 2', publisher: 'FIPAT / Dalhousie University', url: 'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf' },
  'FIPAT-TA2-PART2-CDN': { id: 'FIPAT-TA2-PART2-CDN', title: 'FIPAT TA2 Part 2 PDF (Dalhousie CDN copy)', publisher: 'FIPAT / Dalhousie University', url: 'https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf' },
  'TA2VIEWER': { id: 'TA2VIEWER', title: 'TA2 Viewer', publisher: 'Open Anatomy', url: 'https://ta2viewer.openanatomy.org/' },
  'HEAD-NECK-TABLE': { id: 'HEAD-NECK-TABLE', title: 'Muscles of the Head and Neck anatomy table', publisher: 'Texas Tech University Health Sciences Center El Paso', url: 'https://anatomy.ttuhscep.edu/anatomytables/muscles_head_neck.html' },
  'PMC6466946': { id: 'PMC6466946', title: 'PubMed Central record 6466946', publisher: 'NCBI PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6466946/' },
  'PMC11064717': { id: 'PMC11064717', title: 'PubMed Central record 11064717', publisher: 'NCBI PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11064717/' },
  'PMC7709896': { id: 'PMC7709896', title: 'PubMed Central record 7709896', publisher: 'NCBI PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7709896/' },
  'PMC6136322': { id: 'PMC6136322', title: 'PubMed Central record 6136322', publisher: 'NCBI PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6136322/' },
  'PMC5910694': { id: 'PMC5910694', title: 'PubMed Central record 5910694', publisher: 'NCBI PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5910694/' },
  'PMC4555602': { id: 'PMC4555602', title: 'PubMed Central record 4555602', publisher: 'NCBI PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4555602/' },
  'PMC10378667': { id: 'PMC10378667', title: 'PubMed Central record 10378667', publisher: 'NCBI PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10378667/' },
  'PMC3731110': { id: 'PMC3731110', title: 'PubMed Central record 3731110', publisher: 'NCBI PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3731110/' },
  'PUBMED-18691376': { id: 'PUBMED-18691376', title: 'PubMed record 18691376', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/18691376/' },
  'PUBMED-24902102': { id: 'PUBMED-24902102', title: 'PubMed record 24902102', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/24902102/' },
  'PUBMED-23916077': { id: 'PUBMED-23916077', title: 'PubMed record 23916077', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/23916077/' },
  'PUBMED-26957148': { id: 'PUBMED-26957148', title: 'PubMed record 26957148', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/26957148/' },
  'PUBMED-38876672': { id: 'PUBMED-38876672', title: 'PubMed record 38876672', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/38876672/' },
  'PUBMED-36157089': { id: 'PUBMED-36157089', title: 'PubMed record 36157089', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/36157089/' },
  'PUBMED-35093733': { id: 'PUBMED-35093733', title: 'PubMed record 35093733', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/35093733/' },
  'PUBMED-38446211': { id: 'PUBMED-38446211', title: 'PubMed record 38446211', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/38446211/' },
  'PUBMED-21698491': { id: 'PUBMED-21698491', title: 'PubMed record 21698491', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/21698491/' },
  'PUBMED-15768419': { id: 'PUBMED-15768419', title: 'PubMed record 15768419', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/15768419/' },
  'PUBMED-7983126': { id: 'PUBMED-7983126', title: 'PubMed record 7983126', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/7983126/' },
  'PUBMED-20532007': { id: 'PUBMED-20532007', title: 'PubMed record 20532007', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/20532007/' },
  'PUBMED-31993688': { id: 'PUBMED-31993688', title: 'PubMed record 31993688', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/31993688/' },
  'PUBMED-30483020': { id: 'PUBMED-30483020', title: 'PubMed record 30483020', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/30483020/' },
  'PUBMED-30976729': { id: 'PUBMED-30976729', title: 'PubMed record 30976729', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/30976729/' },
  'PUBMED-29418118': { id: 'PUBMED-29418118', title: 'PubMed record 29418118', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/29418118/' },
  'PUBMED-37846245': { id: 'PUBMED-37846245', title: 'PubMed record 37846245', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/37846245/' },
  'PUBMED-25274919': { id: 'PUBMED-25274919', title: 'PubMed record 25274919', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/25274919/' },
  'PUBMED-39577118': { id: 'PUBMED-39577118', title: 'PubMed record 39577118', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/39577118/' },
  'PUBMED-2292604': { id: 'PUBMED-2292604', title: 'PubMed record 2292604', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/2292604/' },
  'PUBMED-36183935': { id: 'PUBMED-36183935', title: 'PubMed record 36183935', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/36183935/' },
  'PUBMED-30733832': { id: 'PUBMED-30733832', title: 'PubMed record 30733832', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/30733832/' },
  'PUBMED-10521650': { id: 'PUBMED-10521650', title: 'PubMed record 10521650', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/10521650/' },
  'PUBMED-19019375': { id: 'PUBMED-19019375', title: 'PubMed record 19019375', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/19019375/' },
  'PUBMED-27206542': { id: 'PUBMED-27206542', title: 'PubMed record 27206542', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/27206542/' },
  'RSNA-RG-210133': { id: 'RSNA-RG-210133', title: 'Radiographics review, doi 10.1148/rg.210133', publisher: 'RSNA', url: 'https://pubs.rsna.org/radiology/doi/full/10.1148/rg.210133' },
  'ACCESSMEDICINE-GLUTEAL': { id: 'ACCESSMEDICINE-GLUTEAL', title: 'AccessMedicine gluteal region teaching reference', publisher: 'McGraw-Hill AccessMedicine', url: 'https://accessmedicine.mhmedical.com/content.aspx?bookId=2478&sectionId=202021783' },
  'NYCU-GLUTEAL-DISSECTION': { id: 'NYCU-GLUTEAL-DISSECTION', title: 'Gluteal region dissection guide', publisher: 'National Yang Ming Chiao Tung University', url: 'https://cflu.lab.nycu.edu.tw/HumDissection_Class24_CFLu.pdf' },
  'PUBMED-39982928': { id: 'PUBMED-39982928', title: 'PubMed record 39982928', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/39982928/' },
  'PUBMED-35077891': { id: 'PUBMED-35077891', title: 'PubMed record 35077891', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/35077891/' },
  'PUBMED-38597949': { id: 'PUBMED-38597949', title: 'PubMed record 38597949', publisher: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/38597949/' },
  'JSTAGE-OFAJ-48': { id: 'JSTAGE-OFAJ-48', title: 'J-STAGE Okajimas Folia Anatomica Japonica 48(2-3)', publisher: 'J-STAGE', url: 'https://www.jstage.jst.go.jp/article/ofaj1936/48/2-3/48_103/_pdf' },
  'JSTAGE-OFAJ-40': { id: 'JSTAGE-OFAJ-40', title: 'J-STAGE Okajimas Folia Anatomica Japonica 40(3)', publisher: 'J-STAGE', url: 'https://www.jstage.jst.go.jp/article/ofaj1936/40/3/40_195/_pdf' },
}

const A2 = ['ANATOMY-S2']
const A3 = ['ANATOMY-S3']
const A4 = ['ANATOMY-S4']
const A5 = ['ANATOMY-S5']
const A6 = ['ANATOMY-S6']
const A7 = ['ANATOMY-S7']
const A8 = ['ANATOMY-S8']
const A9 = ['ANATOMY-S9']
const A10 = ['ANATOMY-S10']
const A1 = ['ANATOMY-S1']
const A11 = ['ANATOMY-S11']
const A12 = ['ANATOMY-S12']

const base = (key, name, synonyms, fma, ta2Id, fields, sourceMap, region, lessonId, lessonOrder, sideFma) => ({
  key, name, synonyms, fma, ta2Id, fields, sourceMap,
  curriculumRegion: region, lessonId, lessonOrder,
  laterality: key === 'diaphragm' ? 'unpaired' : 'bilateral',
  sideFma, subdivisions: [],
})

const READY = [
  base('pectoralis-major', 'Pectoralis major', ['Pectoralis major muscle', 'Musculus pectoralis major'], 'fma9627', null, {
    location: 'Thick fan-shaped muscle of the superior anterior thorax and anterior axillary wall.',
    origin: 'Medial half of the clavicle, sternum, upper costal cartilages 1–7, and external oblique aponeurosis.',
    insertion: 'Lateral lip of the intertubercular sulcus of the humerus.',
    actions: ['Arm flexion', 'Arm adduction', 'Medial rotation of the arm', 'Clavicular head flexes the extended arm', 'Sternocostal portion extends the flexed arm'],
    innervation: 'Lateral pectoral nerve to the clavicular head; medial pectoral nerve to the sternocostal head.',
  }, { location: [...A2, ...A3], origin: [...A2, ...A3], insertion: [...A2, ...A3], actions: [...A2, ...A3], innervation: A3 }, 'Trunk', 'muscular-upper-torso', 1, { left: 'fma13374', right: 'fma13373' }),
  base('latissimus-dorsi', 'Latissimus dorsi', ['Latissimus dorsi muscle', 'Musculus latissimus dorsi'], 'fma13357', null, {
    location: 'Broad triangular superficial muscle of the inferior and mid back; forms the posterior axillary fold with teres major.',
    origin: 'Spinous processes T7–T12, thoracolumbar fascia to lower thoracic, lumbar, and sacral spinous processes, posterior iliac crest, lower 3–4 ribs, and (variably) the inferior angle of the scapula.',
    insertion: 'Floor of the intertubercular sulcus of the humerus.',
    actions: ['Humeral extension', 'Humeral adduction', 'Medial rotation of the humerus', 'Trunk elevation in climbing', 'Assistance in forced expiration'],
    innervation: 'Thoracodorsal nerve, posterior cord, C6–C8 with C7 predominant.',
  }, { location: [...A2, ...A4], origin: [...A2, ...A4], insertion: [...A2, ...A4], actions: [...A2, ...A4], innervation: A4 }, 'Trunk', 'muscular-upper-torso', 1, { left: 'fma13359', right: 'fma13358' }),
  base('trapezius', 'Trapezius', ['Trapezius muscle', 'Musculus trapezius'], 'fma9626', null, {
    location: 'Broad superficial triangular muscle of the upper back and neck, extending from the occiput and nuchal ligament to the scapula and clavicle.',
    origin: 'External occipital protuberance, superior nuchal line, ligamentum nuchae, and spinous processes C7–T12.',
    insertion: 'Lateral third of the clavicle, acromion, and spine of the scapula.',
    actions: ['Scapular elevation', 'Scapular retraction', 'Scapular depression', 'Upward rotation of the scapula', 'Upper fibers extend the neck', 'Scapular stabilization'],
    innervation: 'Motor: spinal accessory nerve (CN XI). Sensory/proprioception: ventral rami C3–C4.',
  }, { location: [...A2, ...A6], origin: [...A2, ...A6], insertion: [...A2, ...A6], actions: [...A2, ...A6], innervation: A6 }, 'Trunk', 'muscular-upper-torso', 1, { left: 'fma13420', right: 'fma13419' }),
  base('serratus-anterior', 'Serratus anterior', ['Serratus anterior muscle', 'Boxer’s muscle'], 'fma13397', null, {
    location: 'Lateral thoracic wall, deep to the scapula and subscapularis and superficial to the ribs; digitated.',
    origin: 'Muscle slips from ribs 1–8 or 1–9.',
    insertion: 'Anterior and costal surface of the medial (vertebral) border of the scapula, especially the inferior angle.',
    actions: ['Scapular protraction', 'Upward rotation of the scapula', 'Holding the scapula to the thorax', 'Rib elevation and assistance in inspiration when the shoulder girdle is fixed'],
    innervation: 'Long thoracic nerve, C5–C7.',
  }, { location: [...A1, ...A2, ...A8], origin: [...A2, ...A8], insertion: [...A2, ...A8], actions: [...A1, ...A2, ...A8], innervation: A8 }, 'Trunk', 'muscular-upper-torso', 1, { left: 'fma13399', right: 'fma13398' }),
  base('rectus-abdominis', 'Rectus abdominis', ['Rectus abdominis muscle'], 'fma9628', null, {
    location: 'Paired vertical muscles of the anterior abdominal wall within the rectus sheath, on either side of the linea alba; the linea alba itself is not a muscle.',
    origin: 'Pubic crest and pubic symphysis.',
    insertion: 'Xiphoid process/sternum and costal cartilages 5–7.',
    actions: ['Trunk and lumbar flexion', 'Abdominal compression', 'Increased intra-abdominal pressure', 'Pelvic stabilization'],
    innervation: 'Thoracoabdominal nerves T7–T11 and subcostal nerve T12.',
  }, { location: A11, origin: A1, insertion: A1, actions: [...A1, ...A11], innervation: A11 }, 'Trunk', 'muscular-abdominal-wall', 4, { left: 'fma13378', right: 'fma13377' }),
  base('external-oblique', 'External oblique', ['External abdominal oblique muscle', 'obliquus externus abdominis'], 'fma13335', null, {
    location: 'Most superficial and largest anterolateral abdominal wall muscle; fibers run inferomedially.',
    origin: 'External surfaces of ribs 5–12.',
    insertion: 'Anterior half of the iliac crest; aponeurosis to the linea alba and anterior rectus sheath, with inguinal ligament contribution.',
    actions: ['Bilateral trunk flexion', 'Abdominal compression', 'Unilateral ipsilateral lateral flexion', 'Unilateral contralateral trunk rotation'],
    innervation: 'Anterior rami T7–T12; lower wall also via iliohypogastric and ilioinguinal nerves from T12–L1.',
  }, { location: [...A1, ...A12], origin: [...A1, ...A12], insertion: [...A1, ...A12], actions: [...A1, ...A12], innervation: A12 }, 'Trunk', 'muscular-abdominal-wall', 4, { left: 'fma13337', right: 'fma13336' }),
  base('diaphragm', 'Diaphragm', ['Thoracic diaphragm', 'Respiratory diaphragm', 'Thoracoabdominal diaphragm'], 'fma13295', 2327, {
    location: 'Dome-shaped sheet separating the chest and abdominal cavities.',
    origin: 'Xiphoid process, inner surfaces of the lower ribs and their cartilages, and lumbar crura and arcuate ligaments.',
    insertion: 'Central tendon of the diaphragm.',
    actions: ['Contracts and descends to expand the chest cavity during inhalation'],
    innervation: 'Right and left phrenic nerves, typically from spinal levels C3 to C5.',
  }, { location: ['PMC3731110'], origin: ['PMC3731110'], insertion: ['PMC3731110'], actions: ['PUBMED-39982928'], innervation: ['PUBMED-35077891', 'PUBMED-38597949'] }, 'Trunk', 'muscular-upper-torso', 1, null),
  base('transversus-thoracis', 'Transversus thoracis', ['Transverse thoracic muscle', 'Sternocostalis'], null, 2315, {
    location: 'Deep surface of the front chest wall.',
    origin: 'Back of the lower sternum and xiphoid region.',
    insertion: 'Inner surfaces of the upper costal cartilages, typically ribs 2–6.',
    actions: ['Helps depress the costal cartilages'],
    innervation: 'Intercostal nerves.',
  }, { location: ['JSTAGE-OFAJ-48'], origin: ['JSTAGE-OFAJ-48'], insertion: ['JSTAGE-OFAJ-48'], actions: ['JSTAGE-OFAJ-40'], innervation: ['JSTAGE-OFAJ-48'] }, 'Trunk', 'muscular-upper-torso', 1, { left: null, right: null }),
  base('deltoid', 'Deltoid', ['Deltoid muscle', 'Deltoideus', 'Delt'], 'fma32521', null, {
    location: 'Thick triangular cap over the glenohumeral joint, superficial to the joint and mirroring the trapezius distal insertion.',
    origin: 'Lateral third of the clavicle, superior acromion, and spine of the scapula.',
    insertion: 'Deltoid tuberosity of the humerus.',
    actions: ['Abduction of the arm after about 15 degrees', 'Stabilization of the glenohumeral joint', 'Anterior part flexes and medially rotates', 'Middle part abducts', 'Posterior part extends and laterally rotates'],
    innervation: 'Axillary nerve, anterior and posterior branches, C5–C6.',
  }, { location: [...A2, ...A5], origin: [...A2, ...A5], insertion: [...A2, ...A5], actions: [...A2, ...A5], innervation: A5 }, 'Arm', 'muscular-arm', 3, { left: 'fma32543', right: 'fma32542' }),
  base('supraspinatus', 'Supraspinatus', ['Supraspinatus muscle'], 'fma9629', null, {
    location: 'Supraspinous fossa superior to the scapular spine, deep to trapezius; a rotator cuff muscle.',
    origin: 'Supraspinous fossa.',
    insertion: 'Superior facet of the greater tubercle of the humerus.',
    actions: ['Initiates abduction from 0–15 degrees', 'Compresses and stabilizes the humeral head', 'Assists deltoid'],
    innervation: 'Suprascapular nerve, C5–C6.',
  }, { location: [...A2, ...A7], origin: [...A2, ...A7], insertion: [...A2, ...A7], actions: [...A2, ...A7], innervation: A7 }, 'Arm', 'muscular-rotator-cuff', 2, { left: 'fma32545', right: 'fma32544' }),
  base('infraspinatus', 'Infraspinatus', ['Infraspinatus muscle'], 'fma32546', null, {
    location: 'Infraspinous fossa inferior to the scapular spine; a rotator cuff muscle.',
    origin: 'Infraspinous fossa.',
    insertion: 'Greater tubercle of the humerus inferior to supraspinatus.',
    actions: ['Lateral (external) rotation of the humerus', 'Glenohumeral joint stabilization'],
    innervation: 'Suprascapular nerve, C5–C6.',
  }, { location: [...A2, ...A7], origin: [...A2, ...A7], insertion: [...A2, ...A7], actions: [...A2, ...A7], innervation: A7 }, 'Arm', 'muscular-rotator-cuff', 2, { left: 'fma32548', right: 'fma32547' }),
  base('teres-minor', 'Teres minor', ['Teres minor muscle'], 'fma32550', null, {
    location: 'Narrow muscle on the lateral border of the posterior scapula, deep to deltoid; a rotator cuff muscle, distinct from teres major.',
    origin: 'Lateral border of the scapula inferior to the infraglenoid tubercle.',
    insertion: 'Greater tubercle of the humerus inferior to infraspinatus.',
    actions: ['Lateral rotation', 'Weak extension', 'Glenohumeral joint stabilization'],
    innervation: 'Axillary nerve, C5–C6.',
  }, { location: [...A2, ...A7], origin: [...A2, ...A7], insertion: [...A2, ...A7], actions: [...A2, ...A7], innervation: A7 }, 'Arm', 'muscular-rotator-cuff', 2, { left: 'fma32554', right: 'fma32553' }),
  base('subscapularis', 'Subscapularis', ['Subscapularis muscle'], 'fma13413', null, {
    location: 'Anterior scapular surface in the subscapular fossa and posterior wall of the axilla; the deepest rotator cuff muscle.',
    origin: 'Subscapular fossa.',
    insertion: 'Lesser tubercle of the humerus.',
    actions: ['Medial (internal) rotation of the humerus', 'Humeral head stabilization', 'Resistance to anterior dislocation'],
    innervation: 'Upper and lower subscapular nerves, posterior cord, C5–C7.',
  }, { location: [...A2, ...A7], origin: [...A2, ...A7], insertion: [...A2, ...A7], actions: [...A2, ...A7], innervation: A7 }, 'Arm', 'muscular-rotator-cuff', 2, { left: 'fma13415', right: 'fma13414' }),
  base('biceps-brachii', 'Biceps brachii', ['Biceps', 'biceps brachii muscle', 'caput longum/breve'], 'fma37670', null, {
    location: 'Anterior flexor compartment of the arm; crosses the shoulder and elbow with two proximal tendons.',
    origin: 'Long head: supraglenoid tubercle and superior glenoid labrum. Short head: coracoid process.',
    insertion: 'Radial tuberosity and bicipital aponeurosis to the medial forearm fascia.',
    actions: ['Forearm supination', 'Elbow flexion', 'Weak shoulder flexion'],
    innervation: 'Musculocutaneous nerve, lateral cord, C5–C6.',
  }, { location: [...A2, ...A9], origin: [...A2, ...A9], insertion: [...A2, ...A9], actions: [...A2, ...A9], innervation: A9 }, 'Arm', 'muscular-arm', 3, { left: 'fma37672', right: 'fma37671' }),
  base('triceps-brachii', 'Triceps brachii', ['Triceps', 'triceps brachii muscle'], 'fma37688', null, {
    location: 'Posterior extensor compartment of the arm; the radial groove lies between the lateral and medial heads.',
    origin: 'Long head: infraglenoid tubercle. Lateral head: posterior humerus superior to the radial groove. Medial head: posterior humerus inferior to the radial groove and intermuscular septum.',
    insertion: 'Olecranon of the ulna.',
    actions: ['Forearm extension at the elbow', 'Long head assists shoulder extension and adduction and stabilizes the humeral head'],
    innervation: 'Radial nerve, C6–C8.',
  }, { location: [...A2, ...A10], origin: [...A2, ...A10], insertion: [...A2, ...A10], actions: [...A2, ...A10], innervation: A10 }, 'Arm', 'muscular-arm', 3, { left: 'fma37690', right: 'fma37689' }),
  base('gluteus-maximus', 'Gluteus maximus', ['Gluteus maximus muscle'], 'fma22314', 2598, {
    location: 'Superficial muscle of the posterior hip.',
    origin: 'Posterior ilium, dorsal sacrum and coccyx, and sacrotuberous ligament.',
    insertion: 'Iliotibial tract and gluteal tuberosity of the femur.',
    actions: ['Extends the hip', 'Laterally rotates the thigh'],
    innervation: 'Inferior gluteal nerve.',
  }, { location: ['ACCESSMEDICINE-GLUTEAL', 'NYCU-GLUTEAL-DISSECTION'], origin: ['ACCESSMEDICINE-GLUTEAL'], insertion: ['ACCESSMEDICINE-GLUTEAL', 'NYCU-GLUTEAL-DISSECTION'], actions: ['ACCESSMEDICINE-GLUTEAL'], innervation: ['ACCESSMEDICINE-GLUTEAL'] }, 'Leg', 'muscular-leg', 5, { left: null, right: null }),
  base('gluteus-medius', 'Gluteus medius', ['Gluteus medius muscle'], 'fma22315', 2599, {
    location: 'Lateral hip, partly covered by gluteus maximus.',
    origin: 'Outer surface of the ilium between the posterior and anterior gluteal lines.',
    insertion: 'Lateral and superoposterior facets of the greater trochanter.',
    actions: ['Abducts the hip', 'Stabilizes the pelvis when standing on one leg'],
    innervation: 'Superior gluteal nerve.',
  }, { location: ['PMC10378667'], origin: ['ACCESSMEDICINE-GLUTEAL'], insertion: ['PMC4555602'], actions: ['ACCESSMEDICINE-GLUTEAL'], innervation: ['PMC10378667'] }, 'Leg', 'muscular-leg', 5, { left: null, right: null }),
  base('gluteus-minimus', 'Gluteus minimus', ['Gluteus minimus muscle'], 'fma22317', 2600, {
    location: 'Deep lateral hip, beneath gluteus medius.',
    origin: 'Outer surface of the ilium between the anterior and inferior gluteal lines.',
    insertion: 'Anterior facet of the greater trochanter.',
    actions: ['Abducts the hip', 'Assists medial rotation of the thigh', 'Stabilizes the pelvis when standing on one leg'],
    innervation: 'Superior gluteal nerve.',
  }, { location: ['PMC10378667'], origin: ['ACCESSMEDICINE-GLUTEAL'], insertion: ['PMC4555602'], actions: ['ACCESSMEDICINE-GLUTEAL'], innervation: ['PMC10378667'] }, 'Leg', 'muscular-leg', 5, { left: null, right: null }),
  base('gastrocnemius', 'Gastrocnemius', ['Gastrocnemius muscle'], 'fma22541', 2657, {
    location: 'Superficial posterior compartment of the leg. The two usual heads form the superficial calf.',
    origin: 'The medial and lateral heads arise from the medial and lateral femoral condyles, respectively.',
    insertion: 'Calcaneal tuberosity through the calcaneal (Achilles) tendon.',
    actions: ['Plantarflexes the foot at the ankle', 'Assists knee flexion'],
    innervation: 'Tibial nerve.',
  }, { location: ['PUBMED-37846245'], origin: ['PUBMED-37846245'], insertion: ['PUBMED-25274919'], actions: ['PUBMED-39577118', 'PUBMED-2292604'], innervation: ['PUBMED-36183935'] }, 'Leg', 'muscular-leg', 5, { left: 'FMA:22557', right: 'FMA:22556' }),
  base('soleus', 'Soleus', ['Soleus muscle'], 'fma22542', 2660, {
    location: 'Superficial posterior compartment of the leg, deep to the gastrocnemius.',
    origin: 'Proximal posterior fibula, soleal line and medial border of the tibia, and the tendinous arch spanning the proximal attachments.',
    insertion: 'Calcaneal tuberosity via the calcaneal (Achilles) tendon.',
    actions: ['Plantarflexes the foot at the ankle'],
    innervation: 'Tibial nerve.',
  }, { location: ['PMC5910694'], origin: ['PMC5910694', 'RSNA-RG-210133'], insertion: ['PUBMED-25274919'], actions: ['PUBMED-39577118'], innervation: ['PUBMED-36183935'] }, 'Leg', 'muscular-leg', 5, { left: 'FMA:22559', right: 'FMA:22558' }),
  base('tibialis-anterior', 'Tibialis anterior', ['Tibialis anterior muscle', 'Anterior tibial muscle'], 'fma22532', 2644, {
    location: 'Anterior compartment of the leg, alongside the tibia.',
    origin: 'Lateral condyle and upper lateral shaft of the tibia, and the adjacent anterior surface of the interosseous membrane.',
    insertion: 'Typically the medial cuneiform and base of the first metatarsal. The tendon may attach only to the medial cuneiform.',
    actions: ['Dorsiflexes the foot at the ankle', 'Assists inversion of the foot'],
    innervation: 'Deep fibular nerve, also called the deep peroneal nerve.',
  }, { location: ['PUBMED-30733832'], origin: ['PUBMED-30733832'], insertion: ['PUBMED-30733832'], actions: ['PUBMED-10521650', 'PUBMED-19019375'], innervation: ['PUBMED-27206542'] }, 'Leg', 'muscular-leg', 5, { left: 'FMA:22545', right: 'FMA:22544' }),
]

function addSubdivisions(key, entries) {
  const parent = READY.find((item) => item.key === key)
  if (!parent) throw new Error(`Missing parent ${key}`)
  parent.subdivisions = entries
}

addSubdivisions('pectoralis-major', [
  { key: 'clavicular', name: 'Clavicular part of pectoralis major', synonyms: ['Pectoralis major clavicular part', 'Clavicular head of pectoralis major'], ta2Id: 2302, fmaInstanceIds: { left: 'FMA:34691', right: 'FMA:34690' }, subdivisionRole: 'selectable-part', fields: { location: 'Upper anterior chest, immediately below the clavicle.', origin: 'Anterior surface of the medial portion of the clavicle.', insertion: 'Lateral lip of the intertubercular groove of the humerus, through the pectoralis major tendon.', actions: ['Assists shoulder flexion', 'Assists horizontal adduction at the shoulder'], innervation: 'Lateral pectoral nerve.' }, sourceMap: { location: ['PMC6466946'], origin: ['PMC6466946'], insertion: ['PMC6466946', 'PUBMED-36157089'], actions: ['PUBMED-35093733'], innervation: ['PMC6466946'] } },
  { key: 'sternocostal', name: 'Sternocostal part of pectoralis major', synonyms: ['Pectoralis major sternocostal part', 'Sternocostal head of pectoralis major', 'Sternal head of pectoralis major'], ta2Id: 2303, fmaInstanceIds: { left: 'FMA:79980', right: 'FMA:79979' }, subdivisionRole: 'selectable-part', fields: { location: 'Anterior chest, below the clavicular part and in front of the sternum and upper ribs.', origin: 'Front of the sternum and upper costal cartilages. The exact cartilage levels vary.', insertion: 'Lateral lip of the intertubercular groove of the humerus, through the pectoralis major tendon.', actions: ['Assists adduction and horizontal adduction at the shoulder', 'Assists shoulder extension from a flexed position'], innervation: 'Lateral and medial pectoral nerves, with the lateral nerve generally supplying the upper region and the medial nerve the lower region.' }, sourceMap: { location: ['PMC6466946'], origin: ['PMC6466946'], insertion: ['PMC6466946', 'PUBMED-36157089'], actions: ['PUBMED-35093733'], innervation: ['PMC6466946'] } },
])

addSubdivisions('trapezius', [
  { key: 'descending', name: 'Descending part of trapezius', synonyms: ['Upper trapezius', 'Superior trapezius'], ta2Id: 2227, fmaInstanceIds: { left: 'FMA:33587', right: 'FMA:33586' }, subdivisionRole: 'selectable-part', fields: { location: 'Superficial back of the neck and top of the shoulder.', origin: 'Back of the occipital bone and the nuchal ligament.', insertion: 'Lateral third of the clavicle.', actions: ['Raises the lateral clavicle through rotation at the sternoclavicular joint', 'Helps draw the clavicle backward'], innervation: 'Spinal accessory nerve (cranial nerve XI). Cervical plexus motor contributions vary.' }, sourceMap: { location: ['PUBMED-23916077'], origin: ['PUBMED-23916077'], insertion: ['PUBMED-23916077'], actions: ['PUBMED-23916077'], innervation: ['PUBMED-26957148'] } },
  { key: 'transverse', name: 'Transverse part of trapezius', synonyms: ['Middle trapezius'], ta2Id: 2228, fmaInstanceIds: { left: 'FMA:33585', right: 'FMA:33584' }, subdivisionRole: 'selectable-part', fields: { location: 'Superficial upper back, with fibers extending across toward the scapula.', origin: 'Lower cervical and upper thoracic spinous processes, including C7 and T1.', insertion: 'Acromion and the spine of the scapula.', actions: ['Retracts the scapula toward the spine'], innervation: 'Spinal accessory nerve (cranial nerve XI). Cervical plexus motor contributions vary.' }, sourceMap: { location: ['PUBMED-23916077'], origin: ['PUBMED-23916077'], insertion: ['PUBMED-23916077'], actions: ['PUBMED-23916077'], innervation: ['PUBMED-26957148'] } },
  { key: 'ascending', name: 'Ascending part of trapezius', synonyms: ['Lower trapezius', 'Inferior trapezius'], ta2Id: 2229, fmaInstanceIds: { left: 'FMA:33583', right: 'FMA:33581' }, subdivisionRole: 'selectable-part', fields: { location: 'Lower portion of the superficial upper back muscle, with fibers running up toward the scapula.', origin: 'Thoracic spinous processes below the upper thoracic attachment of the transverse part.', insertion: 'Medial end of the scapular spine.', actions: ['Helps stabilize the scapula', 'Assists upward rotation of the scapula during arm elevation'], innervation: 'Spinal accessory nerve (cranial nerve XI). Cervical plexus motor contributions vary.' }, sourceMap: { location: ['PUBMED-23916077'], origin: ['PUBMED-23916077'], insertion: ['PUBMED-23916077'], actions: ['PUBMED-23916077', 'PUBMED-38876672'], innervation: ['PUBMED-26957148'] } },
])

addSubdivisions('deltoid', [
  { key: 'clavicular', name: 'Clavicular part of deltoid', synonyms: ['Anterior deltoid', 'Clavicular deltoid'], ta2Id: 2453, subdivisionRole: 'selectable-part', fields: { location: 'Front of the shoulder, below the lateral clavicle.', origin: 'Lateral third of the clavicle.', insertion: 'Deltoid tuberosity region on the lateral humerus. The exact tendon footprint varies.', actions: ['Assists shoulder flexion', 'Assists shoulder abduction'], innervation: 'Anterior branch of the axillary nerve.' }, sourceMap: { location: ['PMC11064717'], origin: ['PMC11064717'], insertion: ['PMC11064717'], actions: ['PUBMED-18691376'], innervation: ['PUBMED-24902102'] } },
  { key: 'acromial', name: 'Acromial part of deltoid', synonyms: ['Middle deltoid', 'Lateral deltoid', 'Acromial deltoid'], ta2Id: 2454, subdivisionRole: 'selectable-part', fields: { location: 'Lateral shoulder, below the acromion.', origin: 'Lateral aspect of the acromion of the scapula.', insertion: 'Deltoid tuberosity region on the lateral humerus. The exact tendon footprint varies.', actions: ['Abducts the arm at the shoulder'], innervation: 'Anterior branch of the axillary nerve.' }, sourceMap: { location: ['PMC11064717'], origin: ['PMC11064717'], insertion: ['PMC11064717'], actions: ['PUBMED-18691376'], innervation: ['PUBMED-24902102'] } },
  { key: 'scapular-spinal', name: 'Scapular spinal part of deltoid', synonyms: ['Posterior deltoid', 'Spinal part of deltoid', 'Spinal deltoid'], ta2Id: 2455, subdivisionRole: 'selectable-part', fields: { location: 'Back of the shoulder, below the scapular spine.', origin: 'Spine of the scapula.', insertion: 'Deltoid tuberosity region on the lateral humerus. The exact tendon footprint varies.', actions: ['Assists shoulder extension'], innervation: 'Posterior branch of the axillary nerve, sometimes with anterior-branch contributions.' }, sourceMap: { location: ['PMC11064717'], origin: ['PMC11064717'], insertion: ['PMC11064717'], actions: ['PUBMED-18691376'], innervation: ['PUBMED-24902102'] } },
])

addSubdivisions('biceps-brachii', [
  { key: 'long', name: 'Long head of biceps brachii', synonyms: ['Biceps brachii long head', 'Long head of biceps'], ta2Id: 2465, fmaInstanceIds: { left: 'FMA:37687', right: 'FMA:37686' }, subdivisionRole: 'selectable-head', fields: { location: 'Anterior compartment of the upper arm.', origin: 'Supraglenoid tubercle of the scapula and adjacent superior glenoid labrum.', insertion: 'Radial tuberosity.', actions: ['Flexes the elbow', 'Supinates the forearm'], innervation: 'Musculocutaneous nerve.' }, sourceMap: { location: ['PUBMED-38446211'], origin: ['PUBMED-7983126'], insertion: ['PUBMED-21698491'], actions: ['PUBMED-38446211'], innervation: ['PUBMED-15768419'] } },
  { key: 'short', name: 'Short head of biceps brachii', synonyms: ['Biceps brachii short head', 'Short head of biceps'], ta2Id: 2466, fmaInstanceIds: { left: 'FMA:37685', right: 'FMA:37684' }, subdivisionRole: 'selectable-head', fields: { location: 'Anterior compartment of the upper arm.', origin: 'Tip of the coracoid process of the scapula.', insertion: 'Radial tuberosity.', actions: ['Flexes the elbow', 'Supinates the forearm'], innervation: 'Musculocutaneous nerve.' }, sourceMap: { location: ['PUBMED-38446211'], origin: ['PUBMED-20532007'], insertion: ['PUBMED-21698491'], actions: ['PUBMED-38446211'], innervation: ['PUBMED-15768419'] } },
])

addSubdivisions('triceps-brachii', [
  { key: 'long', name: 'Long head of triceps brachii', synonyms: ['Triceps brachii long head', 'Long head of triceps'], ta2Id: 2472, fmaInstanceIds: { left: 'FMA:37700', right: 'FMA:37699' }, subdivisionRole: 'selectable-head', fields: { location: 'Posterior compartment of the upper arm.', origin: 'Infraglenoid tubercle of the scapula, with attachments to the adjacent shoulder joint capsule and glenoid labrum.', insertion: 'Olecranon of the ulna.', actions: ['Extends the elbow', 'Assists with extension and adduction at the shoulder'], innervation: 'Primarily the radial nerve. Axillary nerve contributions have been documented in some specimens.' }, sourceMap: { location: ['PMC7709896'], origin: ['PMC7709896', 'PUBMED-30976729'], insertion: ['PUBMED-31993688'], actions: ['PMC6136322'], innervation: ['PUBMED-30483020', 'PUBMED-29418118'] } },
  { key: 'lateral', name: 'Lateral head of triceps brachii', synonyms: ['Triceps brachii lateral head', 'Lateral head of triceps'], ta2Id: 2473, fmaInstanceIds: { left: 'FMA:37698', right: 'FMA:37697' }, subdivisionRole: 'selectable-head', fields: { location: 'Posterior compartment of the upper arm.', origin: 'Back of the humerus above and lateral to the radial groove.', insertion: 'Olecranon of the ulna.', actions: ['Extends the elbow'], innervation: 'Radial nerve.' }, sourceMap: { location: ['PMC7709896'], origin: ['PMC7709896'], insertion: ['PUBMED-31993688'], actions: ['PMC6136322'], innervation: ['PUBMED-30483020'] } },
  { key: 'medial', name: 'Medial head of triceps brachii', synonyms: ['Triceps brachii medial head', 'Medial head of triceps'], ta2Id: 2474, fmaInstanceIds: { left: 'FMA:37696', right: 'FMA:37695' }, subdivisionRole: 'selectable-head', fields: { location: 'Posterior compartment of the upper arm.', origin: 'Back of the humerus below the radial groove, with contributions from the intermuscular septa.', insertion: 'Olecranon of the ulna.', actions: ['Extends the elbow'], innervation: 'Radial nerve.' }, sourceMap: { location: ['PMC7709896'], origin: ['PMC7709896'], insertion: ['PUBMED-31993688'], actions: ['PMC6136322'], innervation: ['PUBMED-30483020'] } },
])

addSubdivisions('gastrocnemius', [
  { key: 'medial', name: 'Medial head of gastrocnemius', synonyms: ['Gastrocnemius medial head', 'Medial gastrocnemius'], ta2Id: 2659, fmaInstanceIds: { left: 'FMA:45958', right: 'FMA:45957' }, subdivisionRole: 'selectable-head', fields: { location: 'Medial side of the superficial calf below the knee.', origin: 'Medial condyle of the femur.', insertion: 'Calcaneal tuberosity via the calcaneal (Achilles) tendon. A dissection series traced its fibers across the inferior facet.', actions: ['Plantarflexes the foot at the ankle', 'Assists knee flexion'], innervation: 'Muscular branch of the tibial nerve to the medial head.' }, sourceMap: { location: ['PUBMED-37846245'], origin: ['PUBMED-37846245'], insertion: ['PUBMED-25274919'], actions: ['PUBMED-39577118', 'PUBMED-2292604'], innervation: ['PUBMED-36183935'] } },
  { key: 'lateral', name: 'Lateral head of gastrocnemius', synonyms: ['Gastrocnemius lateral head', 'Lateral gastrocnemius'], ta2Id: 2658, fmaInstanceIds: { left: 'FMA:45961', right: 'FMA:45960' }, subdivisionRole: 'selectable-head', fields: { location: 'Lateral side of the superficial calf below the knee.', origin: 'Lateral condyle of the femur.', insertion: 'Calcaneal tuberosity via the calcaneal (Achilles) tendon. A dissection series traced its fibers to the lateral side of the middle facet.', actions: ['Plantarflexes the foot at the ankle', 'Assists knee flexion'], innervation: 'Muscular branch of the tibial nerve to the lateral head.' }, sourceMap: { location: ['PUBMED-37846245'], origin: ['PUBMED-37846245'], insertion: ['PUBMED-25274919'], actions: ['PUBMED-39577118', 'PUBMED-2292604'], innervation: ['PUBMED-36183935'] } },
])

function factsOf(fields, sourceMap) {
  return {
    location: { text: fields.location, sourceIds: sourceMap.location },
    origin: { text: fields.origin, sourceIds: sourceMap.origin },
    insertion: { text: fields.insertion, sourceIds: sourceMap.insertion },
    actions: { items: fields.actions, sourceIds: sourceMap.actions },
    innervation: { text: fields.innervation, sourceIds: sourceMap.innervation },
  }
}

function uniqueSourceIds(facts) {
  return [...new Set(Object.values(facts).flatMap((fact) => fact.sourceIds))]
}

function sourceRefs(ids) {
  return ids.map((id) => {
    const source = sources[id]
    if (!source) throw new Error(`Unknown source ${id}`)
    return source
  })
}

function anatomyIds(key, subdivisionKey, laterality) {
  if (laterality === 'unpaired') return ['anatomy:muscle:diaphragm:unpaired']
  if (subdivisionKey) return ['left', 'right'].map((side) => `anatomy:muscle:${key}:${subdivisionKey}:${side}`)
  return ['left', 'right'].map((side) => `anatomy:muscle:${key}:${side}`)
}

function sideIds(key, subdivisionKey, laterality) {
  if (laterality === 'unpaired') return { unpaired: 'anatomy:muscle:diaphragm:unpaired' }
  if (subdivisionKey) return { left: `anatomy:muscle:${key}:${subdivisionKey}:left`, right: `anatomy:muscle:${key}:${subdivisionKey}:right` }
  return { left: `anatomy:muscle:${key}:left`, right: `anatomy:muscle:${key}:right` }
}

function pairedRelationships(ids, laterality) {
  if (laterality === 'unpaired') return []
  return [
    { type: 'paired-with', sourceId: ids[0], targetId: ids[1] },
    { type: 'paired-with', sourceId: ids[1], targetId: ids[0] },
  ]
}

function toStructure(group, subdivision) {
  const isSub = Boolean(subdivision)
  const name = isSub ? subdivision.name : group.name
  const synonyms = isSub ? subdivision.synonyms : group.synonyms
  const facts = factsOf(isSub ? subdivision.fields : group.fields, isSub ? subdivision.sourceMap : group.sourceMap)
  const ids = anatomyIds(group.key, subdivision?.key, group.laterality)
  const relationships = pairedRelationships(ids, group.laterality)
  const sourceIds = uniqueSourceIds(facts)
  const fmaValues = isSub
    ? Object.values(subdivision.fmaInstanceIds ?? {})
    : [group.fma, ...Object.values(group.sideFma ?? {})]
  if (fmaValues.some(Boolean) && !sourceIds.includes('FMA-OLS4')) sourceIds.push('FMA-OLS4')
  if (isSub) {
    relationships.push({ type: 'subdivision-of', sourceId: ids[0], targetId: `axiom:muscle:${group.key}` })
    relationships.push({ type: 'subdivision-of', sourceId: ids[1], targetId: `axiom:muscle:${group.key}` })
  }
  return {
    canonicalId: isSub ? `axiom:muscle:${group.key}:${subdivision.key}` : `axiom:muscle:${group.key}`,
    bot1Key: group.key,
    name,
    synonyms,
    canonicalIdentity: {
      fmaTermId: isSub ? null : group.fma,
      ta2Id: isSub ? subdivision.ta2Id : group.ta2Id,
      fmaInstanceIds: isSub ? subdivision.fmaInstanceIds ?? null : group.sideFma,
      laterality: group.laterality,
    },
    anatomyIds: ids,
    sideIds: sideIds(group.key, subdivision?.key, group.laterality),
    parentId: isSub ? `axiom:muscle:${group.key}` : null,
    subdivisionRole: isSub ? subdivision.subdivisionRole : null,
    curriculumRegion: group.curriculumRegion,
    lessonId: group.lessonId,
    lessonOrder: group.lessonOrder,
    readiness: 'sourced-runtime-integrated',
    facts,
    relationships,
    sourceReferences: sourceRefs(sourceIds),
  }
}

function curriculumRegionForRow(row) {
  if (row.key === 'levator-scapulae') return 'Head/Neck (preserved in singular head-neck lesson)'
  if (row.region === 'torso') return 'Trunk'
  if (row.region === 'arm') {
    if (row.key === 'pectoralis-major') return 'Trunk (Bot1 arm grouping; AXIOM upper-torso lesson)'
    return 'Arm'
  }
  if (row.region === 'hands') return 'Hands'
  if (row.region === 'leg') return 'Leg'
  if (row.region === 'feet') return 'Feet'
  return row.region
}

const readyKeys = new Set(READY.map((item) => item.key))
const ledger = {
  id: 'axiom-canonical-muscular-identity-ledger',
  version: '1.0.0',
  acknowledgment: ACK,
  generated: '2026-11-27',
  owner: 'Bot 7 / AXIOM',
  coordination: {
    bot1Author: 'CYBERPSYCO ACOLYTE / Bot1.2',
    evidencePath: BOT1_EVIDENCE,
    evidenceSha256: bot1Sha,
    role: 'Canonical identities, laterality, FMA/TA2 crosswalk and exact Z-Anatomy node evidence are consumed unchanged. AXIOM does not rediscover or renumber them.',
  },
  preservedBasis: bot1.preservedBasis,
  groupingRegister: bot1.groupingRegister,
  policy: {
    noRuntimeRegistration: true,
    noCoverageChange: true,
    noAnatomyDataEdit: true,
    noUiEdit: true,
    factsPolicy: 'Facts are populated only where an existing reviewed source register is present. Unsourced rows remain explicit gaps; no anatomical claim is inferred.',
    lessonPolicy: 'Identification Learn and Test only. No advanced questions, alternate mastery mechanics, mixed quizzes or spaced-repetition scoring.'
  },
  counts: {
    identityRows: bot1.identityRows.length,
    sourcedRuntimeIntegratedRows: bot1.identityRows.filter((row) => readyKeys.has(row.key)).length,
    pendingRows: bot1.identityRows.filter((row) => !readyKeys.has(row.key)).length,
  },
  identityRows: bot1.identityRows.map((row) => ({
    key: row.key,
    name: row.name,
    bot1Region: row.region,
    curriculumRegion: curriculumRegionForRow(row),
    fma: row.fma,
    cls: row.cls ?? null,
    laterality: row.laterality ?? (row.readiness === 'runtime-integrated' ? 'bilateral' : null),
    proposedIdentityIds: row.proposedIdentityIds,
    runtimeIdentityIds: row.runtimeIdentityIds ?? [],
    runtimePresent: row.runtimePresent ?? [],
    missingProposedIdentityIds: row.missingProposedIdentityIds ?? [],
    geometryReadiness: row.readiness,
    factsStatus: readyKeys.has(row.key) ? 'sourced-runtime-integrated' : 'pending-reviewed-facts',
    lessonEligible: readyKeys.has(row.key) && row.readiness === 'runtime-integrated' && row.key !== 'levator-scapulae',
    preservedInHeadNeckLesson: row.key === 'levator-scapulae',
    zAnatomyNodeCounts: {
      left: row.zAnatomyNodes?.left?.length ?? 0,
      right: row.zAnatomyNodes?.right?.length ?? 0,
    },
    note: row.note ?? null,
  })),
}

const packageSpecs = [
  { file: 'upper-limb-package.json', id: 'axiom-upper-limb-muscular-package', region: 'Upper limb', lessonIds: ['muscular-rotator-cuff', 'muscular-arm'], keys: ['deltoid', 'supraspinatus', 'infraspinatus', 'teres-minor', 'subscapularis', 'biceps-brachii', 'triceps-brachii'] },
  { file: 'trunk-package.json', id: 'axiom-trunk-muscular-package', region: 'Trunk', lessonIds: ['muscular-upper-torso', 'muscular-abdominal-wall'], keys: ['pectoralis-major', 'latissimus-dorsi', 'trapezius', 'serratus-anterior', 'rectus-abdominis', 'external-oblique', 'diaphragm', 'transversus-thoracis'] },
  { file: 'lower-limb-package.json', id: 'axiom-lower-limb-muscular-package', region: 'Lower limb', lessonIds: ['muscular-leg'], keys: ['gluteus-maximus', 'gluteus-medius', 'gluteus-minimus', 'gastrocnemius', 'soleus', 'tibialis-anterior'] },
]

const packages = packageSpecs.map((spec) => {
  const groups = READY.filter((group) => spec.keys.includes(group.key))
  const structures = groups.flatMap((group) => [toStructure(group, null), ...group.subdivisions.map((sub) => toStructure(group, sub))])
  return {
    id: spec.id,
    version: '1.0.0',
    acknowledgment: ACK,
    generated: '2026-11-27',
    owner: 'Bot 7 / AXIOM',
    basisSha: '6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd',
    bot1EvidenceSha256: bot1Sha,
    packageRegion: spec.region,
    lessonIds: spec.lessonIds,
    deliveryStatus: spec.region === 'Lower limb' ? 'proposed-pending-Bot10-coverage-registration' : 'ready-for-Bot10-staging',
    runtimeContract: {
      challengeType: 'identification',
      learnAndTestOnly: true,
      noAdvancedAssessment: true,
      noAlternateMasteryMechanic: true,
      factsAreFeedbackOnly: true,
    },
    contentRules: [
      'A structure enters Learn/Test only when canonical identity, sourced facts and registered geometry all resolve.',
      'Unresolved or unsourced identities remain in the canonical ledger and are not added as targets.',
      'One canonical identity has exactly one lesson home; cross-region muscles are facts references only.',
      'Left and right identities remain distinct; no alias collapse; no invented synonyms.',
    ],
    learningOrder: [
      { lessonId: 'muscular-intro', prerequisite: null },
      { lessonId: 'muscular-upper-torso', prerequisite: ['muscular-intro'] },
      { lessonId: 'muscular-rotator-cuff', prerequisite: ['muscular-intro'] },
      { lessonId: 'muscular-arm', prerequisite: ['muscular-rotator-cuff'] },
      { lessonId: 'muscular-abdominal-wall', prerequisite: ['muscular-intro'] },
      { lessonId: 'muscular-leg', prerequisite: ['muscular-intro'], gated: true },
    ],
    counts: {
      canonicalGroups: groups.length,
      structures: structures.length,
      sourcedFacts: structures.length * 5,
    },
    structures,
    preservedOutsidePackages: spec.region === 'Trunk'
      ? [
          {
            key: 'levator-scapulae',
            reason: 'Bot1 lists it under torso, but it is already a target in the singular head-neck lesson. Do not duplicate it into a trunk lesson.',
            canonicalIds: ['anatomy:muscle:levator-scapulae:left', 'anatomy:muscle:levator-scapulae:right'],
          },
        ]
      : [],
  }
})

const manifest = {
  id: 'axiom-muscular-curriculum-manifest',
  version: '1.0.0',
  acknowledgment: ACK,
  generated: '2026-11-27',
  owner: 'Bot 7 / AXIOM',
  basisSha: '6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd',
  previousAxiomCommit: '9dbe045dead0badcb7c7bfe855a5bd998dd6f00e',
  coordination: {
    cyberpsyco: {
      role: 'Canonical identity and geometry evidence provider',
      evidencePath: BOT1_EVIDENCE,
      evidenceSha256: bot1Sha,
      identityRowsConsumed: bot1.identityRows.length,
      axiomAction: 'Consumed evidence unchanged; did not renumber, merge, hide, or register identities.',
    },
    soverignspunish: {
      role: 'Integration owner and package recipient',
      delivery: 'Three regional packages plus canonical ledger are ready for staged integration.',
      requiredChecks: [
        'Verify target IDs against the adopted 240-identity basis before registration.',
        'Do not add geometry-ready-only rows as Learn/Test targets.',
        'Keep levator scapulae only in the singular head-neck lesson.',
        'Recompute 176/240 coverage after any registration; AXIOM does not claim a new count.',
      ],
    },
  },
  scope: {
    anatomyDataEdited: false,
    uiEdited: false,
    runtimeCodeEdited: false,
    browserUsed: false,
    pushOrMerge: false,
  },
  runtimeContract: {
    challengeType: 'identification',
    learnAndTestOnly: true,
    factsPresentation: 'Facts are shown as sourced feedback after an attempt; they are not separate quiz items.',
    forbidden: ['advanced assessment', 'alternate mastery mechanic', 'mixed cumulative quiz', 'spaced-repetition scoring', 'unsourced anatomy claim'],
  },
  contentFields: ['anatomical name', 'accepted synonyms', 'location', 'origin', 'insertion', 'action', 'innervation', 'parent/subdivision relationships', 'laterality', 'source references'],
  learningOrder: [
    { lessonId: 'muscular-intro', order: 0 },
    { lessonId: 'muscular-upper-torso', order: 1 },
    { lessonId: 'muscular-rotator-cuff', order: 2 },
    { lessonId: 'muscular-arm', order: 3 },
    { lessonId: 'muscular-abdominal-wall', order: 4 },
    { lessonId: 'muscular-leg', order: 5, gated: true },
  ],
  regionalPlacementDecisions: {
    deltoid: 'moved from upper-torso to arm',
    'serratus-anterior': 'moved from arm to upper-torso',
    'pectoralis-major': 'kept in upper-torso although Bot1 groups it under arm',
    'latissimus-dorsi': 'kept in upper-torso; arm facts reference only',
    trapezius: 'kept in upper-torso; cervical fibers are not duplicated into head/neck',
    'levator-scapulae': 'preserved in singular head-neck lesson; excluded from trunk package',
  },
  packages: packageSpecs.map((spec) => ({ file: spec.file, id: spec.id, region: spec.region })),
  ledger: { file: 'CANONICAL-IDENTITY-LEDGER.json', rows: ledger.counts.identityRows },
  counts: {
    packages: packageSpecs.length,
    sourcedCanonicalGroups: READY.length,
    sourcedStructures: packageSpecs.reduce((sum, spec) => sum + READY.filter((g) => spec.keys.includes(g.key)).reduce((n, g) => n + 1 + g.subdivisions.length, 0), 0),
    unsourcedRows: ledger.counts.pendingRows,
  },
}

fs.mkdirSync(OUT, { recursive: true })
const writeJson = (file, value) => {
  fs.writeFileSync(path.join(OUT, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8')
}
writeJson('MUSCULAR-CURRICULUM-MANIFEST.json', manifest)
writeJson('CANONICAL-IDENTITY-LEDGER.json', ledger)
packages.forEach((pkg) => {
  const spec = packageSpecs.find((item) => `axiom-${item.region.toLowerCase().replace(' ', '-')}-muscular-package` === pkg.id)
    ?? packageSpecs.find((item) => item.id === pkg.id.replace('axiom-', '').replace('-muscular-package', '').replace('upper-limb', 'upper-limb').replace('lower-limb', 'lower-limb').replace('trunk', 'trunk'))
  const file = spec?.file ?? `${pkg.id.replace('axiom-', '')}.json`
  writeJson(file, pkg)
})

console.log(JSON.stringify({
  wrote: ['MUSCULAR-CURRICULUM-MANIFEST.json', 'CANONICAL-IDENTITY-LEDGER.json', ...packageSpecs.map((spec) => spec.file)],
  counts: manifest.counts,
  bot1Sha,
}, null, 2))
