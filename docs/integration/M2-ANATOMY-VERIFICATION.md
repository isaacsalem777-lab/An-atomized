# Milestone 2 anatomical scope verification — 13 muscles

Status: **verification complete**. Independent read-only research using OpenStax *Anatomy & Physiology 2e*,
StatPearls/NCBI Bookshelf, and FMA metadata via EBI OLS4. No project file, branch, worktree, server, port, or
uncommitted change was modified.

This report is the anatomical input to `M2-CONTRACTS.md`. Bot1 owns the eventual runtime data model, but must not
contradict the scope decisions below without a documented source-backed amendment.

## Conventions and laterality

- Canonical display names follow FMA preferred labels.
- **All 13 muscles are paired.** FMA has explicit left and right child classes for each. Left/right identities and
  meshes must be distinct.
- No muscle in this set is unpaired. The linea alba is a midline aponeurotic raphe, not a muscle; rectus abdominis
  is two parallel muscles within the rectus sheath.

## 1. Identity, aliases, and legitimate subdivisions

| Canonical display name (FMA) | Aliases | Laterality | Recognized components / selectable-entity status |
|---|---|---|---|
| **Pectoralis major** (fma9627) | Pectoralis major muscle; Musculus pectoralis major | Paired: right fma13373, left fma13374 | Two true heads: **clavicular**, **sternocostal**. FMA also lists an **abdominal part**. Do **not** model the variable “2–7 sternocostal segments” as separate muscles. |
| **Latissimus dorsi** (fma13357) | Latissimus dorsi muscle; Musculus latissimus dorsi | Paired: fma13358/fma13359 | **No named heads.** Costal/vertebral/scapular attachments and fiber orientations are descriptive regions only. |
| **Deltoid** (fma32521) | Deltoid muscle; Deltoideus; Delt | Paired: fma32542/fma32543 | Three FMA parts/heads: **anterior/clavicular**, **middle/acromial**, **posterior/spinal**. Parts of one muscle; selectable only if independently meshed. |
| **Trapezius** (fma9626) | Trapezius muscle; Musculus trapezius | Paired: fma13419/fma13420 | Three FMA parts: **descending (upper)**, **transverse (middle)**, **ascending (lower)**. Fiber regions of one muscle, not separate muscles. Selectable only if independently meshed and explicitly registered. |
| **Supraspinatus** (fma9629) | Supraspinatus muscle | Paired: fma32544/fma32545 | **No recognized selectable subdivisions.** Rotator cuff. |
| **Infraspinatus** (fma32546) | Infraspinatus muscle | Paired: fma32547/fma32548 | **No recognized selectable subdivisions.** Rotator cuff. |
| **Teres minor** (fma32550) | Teres minor muscle | Paired: fma32553/fma32554 | **No recognized subdivisions.** Rotator cuff. Do not confuse with teres major, which is not rotator cuff. |
| **Subscapularis** (fma13413) | Subscapularis muscle | Paired: fma13414/fma13415 | **No canonical selectable subdivisions.** Upper/lower fiber descriptions are regional. Rotator cuff. |
| **Serratus anterior** (fma13397) | Serratus anterior muscle; “boxer’s muscle” | Paired: fma13398/fma13399 | StatPearls describes superior/intermediate/inferior parts, but no canonical FMA part classes were found. Treat as descriptive/functional regions, not selectable meshes. Individual rib digitations are not muscles. |
| **Biceps brachii** (fma37670) | Biceps; biceps brachii muscle; caput longum/breve | Paired: fma37671/fma37672 | Two true heads: **long head** (fma37683), **short head** (fma37682). Selectable components only when independently meshed. |
| **Triceps brachii** (fma37688) | Triceps; triceps brachii muscle | Paired: fma37689/fma37690 | Three true heads: **long** (fma37692), **medial** (fma37693), **lateral** (fma37694). Selectable components only when independently meshed. |
| **Rectus abdominis** (fma9628) | Rectus abdominis muscle | Paired: fma13377/fma13378 | **Tendinous intersections** (fma78643 etc.) are collagen bands producing “six-pack” segmentation — **not separate muscles/heads**. Pyramidalis is separate and often absent. |
| **External oblique** (fma13335) | External abdominal oblique muscle; obliquus externus abdominis | Paired: fma13336/fma13337 | **No named heads.** Aponeurosis and inguinal ligament are parts/derived structures, not separate muscles. |

### Selectable subdivision policy derived from the report

Anatomically legitimate component candidates exist for:
- pectoralis major: clavicular head, sternocostal head;
- deltoid: anterior/clavicular, middle/acromial, posterior/spinal;
- trapezius: descending/upper, transverse/middle, ascending/lower;
- biceps brachii: long head, short head;
- triceps brachii: long head, medial head, lateral head.

A candidate becomes a selectable `AnatomyId` only when Bot2 supplies an independent mesh/node and Bot1 registers it
with `selectable: true`. Otherwise it stays a descriptive region on the parent record.

Pectoralis major abdominal part is FMA-recognized but variable; store it as descriptive/optional and do not make it
selectable in the initial slice unless explicitly accepted with an independent mesh.

Never create selectable meshes for:
- rectus abdominis tendinous intersections or “six-pack” segments;
- serratus anterior digitations, superior/intermediate/inferior fiber regions, or rib slips;
- latissimus dorsi fiber-orientation regions;
- generic upper/middle/lower zones unless backed by the recognized trapezius parts above;
- aponeuroses, ligaments, or tendinous structures.

Rotator cuff membership is limited to **supraspinatus, infraspinatus, teres minor, subscapularis**. Do not include
deltoid, teres major, or coracobrachialis.

## 2. Gross anatomy summary

Sources are keyed as S1–S13 in the source register below.

| Muscle | Location / relationships | Origin → insertion | Primary actions | Innervation |
|---|---|---|---|---|
| **Pectoralis major** | Thick fan-shaped muscle of superior anterior thorax; anterior axillary wall; axial mover of humerus. | Medial half of clavicle, sternum, upper costal cartilages 1–7 (OpenStax also allows 1–6), external oblique aponeurosis → lateral lip of intertubercular sulcus of humerus. | Flexion, adduction, medial rotation of arm; clavicular head flexes extended arm, sternocostal portion extends flexed arm. | Lateral pectoral n. to clavicular head; medial pectoral n. to sternocostal head. [S2,S3,S13] |
| **Latissimus dorsi** | Broad triangular superficial muscle of inferior/mid back; thoracolumbar fascia; posterior axillary fold with teres major. | Spinous processes T7–T12 and via thoracolumbar fascia to lower thoracic/lumbar/sacral spinous processes and supraspinous ligament; posterior iliac crest; lower 3–4 ribs; inferior angle of scapula (variable) → floor of intertubercular sulcus of humerus. | Extension, adduction, medial rotation of humerus; trunk elevation in climbing; assistance in forced expiration. | Thoracodorsal n., posterior cord, C6–C8, C7 predominant. [S2,S4,S13] |
| **Deltoid** | Thick triangular cap over shoulder; superficial to glenohumeral joint; proximal attachment mirrors trapezius distal insertion. | Lateral third of clavicle, superior acromion, spine of scapula → deltoid tuberosity of humerus. | Whole muscle abducts after ~15°; anterior part flexes/medially rotates, middle abducts, posterior extends/laterally rotates; stabilizes GH joint. | Axillary n., anterior and posterior branches, C5–C6. [S2,S5,S13] |
| **Trapezius** | Broad superficial triangular muscle of upper back/neck; from occiput/nuchal ligament to scapula and clavicle. | External occipital protuberance, superior nuchal line, ligamentum nuchae, spinous processes C7–T12 → lateral third of clavicle, acromion, spine of scapula. | Scapular elevation, retraction, depression, upward rotation; upper fibers extend neck; stabilizes scapula. | Motor: spinal accessory n. (CN XI). Sensory/proprioception: ventral rami C3–C4. [S2,S6,S13] |
| **Supraspinatus** | In supraspinous fossa superior to scapular spine; deep to trapezius; rotator cuff. | Supraspinous fossa → superior facet of greater tubercle of humerus. | Initiates abduction 0–15°; assists deltoid; compresses/stabilizes humeral head. | Suprascapular n., C5–C6. [S2,S7,S13] |
| **Infraspinatus** | Infraspinous fossa inferior to scapular spine; rotator cuff. | Infraspinous fossa → greater tubercle inferior to supraspinatus (“middle facet” in finer descriptions). | Primary lateral/external rotator; stabilizes GH joint. | Suprascapular n., C5–C6. [S2,S7,S13] |
| **Teres minor** | Narrow muscle on lateral border of posterior scapula, deep to deltoid; rotator cuff. | Lateral border of scapula inferior to infraglenoid tubercle → greater tubercle inferior to infraspinatus. | Lateral rotation, weak extension, GH stabilization. | Axillary n., C5–C6. [S2,S7,S13] |
| **Subscapularis** | Anterior scapular surface in subscapular fossa; posterior wall of axilla; deepest rotator cuff muscle. | Subscapular fossa → lesser tubercle of humerus. | Primary medial/internal rotator; stabilizes humeral head and resists anterior dislocation. | Upper and lower subscapular nn., posterior cord, C5–C7. [S2,S7,S13] |
| **Serratus anterior** | Lateral thoracic wall, deep to scapula/subscapularis, superficial to ribs; digitated. | Muscle slips from ribs 1–8 or 1–9 (superior 1–2, intermediate 2–3, inferior 4–9 described) → anterior/costal surface of medial/vertebral border of scapula, especially inferior angle. | Scapular protraction, upward rotation, holding scapula to thorax; rib elevation/assists inspiration when shoulder girdle is fixed. | Long thoracic n., C5–C7. [S1,S2,S8,S13] |
| **Biceps brachii** | Anterior/flexor compartment of arm; crosses shoulder and elbow; two proximal tendons. | Long head: supraglenoid tubercle and superior glenoid labrum; short head: coracoid process → radial tuberosity and bicipital aponeurosis to medial forearm fascia. | Strong forearm supination, elbow flexion; weak shoulder flexion; possible long-head shoulder stabilization is disputed. | Musculocutaneous n., lateral cord, C5–C6. [S2,S9,S13] |
| **Triceps brachii** | Posterior/extensor compartment of arm; radial groove between lateral and medial heads. | Long head: infraglenoid tubercle; lateral head: posterior humerus superior to radial groove; medial head: posterior humerus inferior to radial groove and intermuscular septum → olecranon of ulna. | Forearm extension at elbow; long head assists shoulder extension/adduction and stabilizes humeral head. | Radial n., C6–C8. Rare partial ulnar/axillary contributions reported. [S2,S10,S13] |
| **Rectus abdominis** | Paired vertical muscles of anterior abdominal wall within rectus sheath, either side of linea alba. | Pubic crest and pubic symphysis → xiphoid/sternum and costal cartilages 5–7. | Trunk/lumbar flexion, abdominal compression, increased intra-abdominal pressure, pelvic stabilization. | Thoracoabdominal nn. T7–T11 and subcostal n. T12. [S1,S11,S13] |
| **External oblique** | Most superficial and largest anterolateral abdominal wall muscle; fibers run inferomedially (“hands in pockets”); aponeurosis contributes anterior rectus sheath and inguinal ligament. | External surfaces of lower 7 ribs (5–12) → anterior half of iliac crest; aponeurosis to linea alba/anterior rectus sheath and inguinal ligament (commonly pubic tubercle). | Bilateral: trunk flexion and abdominal compression. Unilateral: ipsilateral lateral flexion and contralateral trunk rotation. | Anterior rami T7–T12; lower wall also via iliohypogastric/ilioinguinal nn. from T12–L1. [S1,S12,S13] |

## 3. Confidence and disputed points

- **High confidence:** canonical FMA labels, left/right pairing, gross origins/insertions, primary actions, and
  standard innervation for all 13 muscles.
- **Rotator cuff membership is established:** supraspinatus, infraspinatus, teres minor, subscapularis.
- **Pectoralis major:** FMA recognizes clavicular, sternocostal, and abdominal parts. StatPearls describes variable
  sternocostal “segments” (2–7) — descriptive variation, not identities. Its “sternoclavicular head” wording should be
  normalized cautiously to sternocostal.
- **Biceps brachii distal insertion:** newer studies describe two distinct distal tendons; do not encode them as
  separate muscles. Long-head shoulder-stabilizing role is controversial.
- **Triceps brachii innervation:** standard is radial nerve; isolated accessory-nerve reports are variants, not the
  primary rule.
- **Serratus anterior:** superior/intermediate/inferior parts are clinically described but not canonical FMA part
  identities.
- **Latissimus dorsi origin is variable;** avoid over-specifying a single invariant origin string.
- **Trapezius:** CN XI is motor; C3–C4 are sensory/proprioceptive, not the principal motor supply.
- **Rectus abdominis “six-pack”** segmentation is due to tendinous intersections, not separate muscle bellies.

## 4. Source register

| ID | Source title / publisher | URL | Specific claims supported |
|---|---|---|---|
| **S1** | OpenStax, *Anatomy and Physiology 2e*, §11.4 “Axial Muscles of the Abdominal Wall and Thorax” | https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax | Rectus abdominis paired, rectus sheath, tendinous intersections, “six-pack”; simplified origins/insertions and actions for rectus abdominis and external oblique; external oblique fiber direction. |
| **S2** | OpenStax, *Anatomy and Physiology 2e*, §11.5 “Muscles of the Pectoral Girdle and Upper Limbs” | https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs | Serratus anterior and trapezius table; rotator cuff membership; actions of deltoid, subscapularis, supraspinatus, infraspinatus, teres minor, biceps brachii, triceps brachii; figure alt-text origins. |
| **S3** | StatPearls, “Anatomy, Thorax, Pectoralis Major” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK525991/ | Pectoralis major location, origin, insertion, two heads, regional actions, differential pectoral nerve innervation. |
| **S4** | StatPearls, “Anatomy, Back, Latissimus Dorsi” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK448120/ | Latissimus dorsi variable origins, insertion into intertubercular sulcus, actions, thoracodorsal nerve, fiber-orientation variation. |
| **S5** | StatPearls, “Anatomy, Shoulder and Upper Limb, Deltoid Muscle” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK537056/ | Deltoid three parts, origin/insertion, regional actions, axillary nerve, stabilizer role. |
| **S6** | StatPearls, “Anatomy, Back, Trapezius” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK518994/ | Trapezius attachments, three components/actions, CN XI motor and C3–C4 sensory innervation. |
| **S7** | StatPearls, “Anatomy, Rotator Cuff” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK441844/ | Rotator cuff membership, individual origins/insertions/actions, innervation by subscapular, suprascapular, and axillary nerves. |
| **S8** | StatPearls, “Anatomy, Thorax, Serratus Anterior Muscles” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK531457/ | Serratus anterior location, three described parts, rib origins, scapular insertion/actions, long thoracic nerve and variation. |
| **S9** | StatPearls, “Anatomy, Shoulder and Upper Limb, Biceps Muscle” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK519538/ | Biceps two heads, long-head origin, distal insertion/aponeurosis, biomechanics, musculocutaneous nerve, distal-insertion controversy. |
| **S10** | StatPearls, “Anatomy, Shoulder and Upper Limb, Triceps Muscle” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK536996/ | Triceps three heads with origins, common olecranon insertion, actions, radial nerve, rare accessory-innervation reports. |
| **S11** | StatPearls, “Anatomy, Abdomen and Pelvis, Rectus Sheath” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK537153/ | Rectus abdominis paired within sheath, T7–T12 innervation, flexion action, pyramidalis separate/absent in ~20%. |
| **S12** | StatPearls, “Anatomy, Abdomen and Pelvis: Anterolateral Abdominal Wall” / NCBI Bookshelf | https://www.ncbi.nlm.nih.gov/books/NBK525975/ | External oblique as most superficial anterolateral layer, lower-rib origin, iliac crest/aponeurosis/inguinal ligament insertion, T7–T12 wall innervation. |
| **S13** | FMA via EBI OLS4 API. Example: https://www.ebi.ac.uk/ols4/api/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma9627 — replace trailing ID for each FMA term | Same pattern as example | Canonical labels and synonyms; explicit left/right child classes for all 13 muscles; named parts for pectoralis major, deltoid, trapezius, biceps, triceps, and rectus abdominis tendinous intersections. |
