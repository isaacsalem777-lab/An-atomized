# M3-INVENTORY-AMENDMENT.md — owner-directed CB-021 amendment and exact denominator publication

Prepared: 2026-11-25  
Author: Bot10, Chief Integration Architect  
Status: **Owner-directed amendment under DR-031. Exact denominators are published for the amended research basis only. No contract set B production freeze, app identity, mesh mapping, lesson set, completion percentage, integration batch, Bot6 verdict, or Milestone 3 completion is approved by this artifact.**

## 1. Authority and exact basis

| Item | Exact value |
|---|---|
| Owner direction | `M3-OWNER-APPROVAL-ADDENDUM.md` §6.1; `M3-DECISION-REGISTER.md` DR-031 |
| Inventory basis being amended | `M3-INVENTORY-FREEZE-PROPOSAL.md` at `48b41cd9d2c9eaea79a2e42bab3d027b53965c8e` |
| Bot1 source set | `../m3-bot1-inventory/docs/integration/M3-BOT1-ANATOMICAL-REFERENCE-INVENTORY.md` §§5–8 at `ccb37ba79ec0380dda11ffcc79a2fcbe79d340b5` |
| Head source set | `../m3-bot1-inventory/docs/integration/M3-BOT1-TA2-FMA-RECONCILIATION.md` §2 at the same Bot1 SHA |
| Omission verification | Read-only anatomy verification against TA2Viewer embedded TA2 2.07 data bundle and EBI OLS4 FMA v5.1.0 (`/children` and `/ancestors` checks). Bot1 and all other worktrees were unmodified. |
| Effect | Adds only rows with disposition `add as whole-muscle row`. Every other evaluated row is recorded as grouping-only, descriptive-only, uncertain, or explicitly unsupported. No omission is treated as an authorized exclusion. |

The amended basis is Bot1 §§5–8 plus the additive whole-muscle rows in §3 of this file. Rows marked `grouping-only`, `descriptive-only`, `uncertain`, or `do not add` remain gap-register evidence and are not selectable identities.

## 2. Construction rules

1. **Whole muscles:** only a row with disposition `add as whole-muscle row` is added to the canonical research set.
2. **Laterality:** `paired` means FMA right/left children were verified. A variable row with right/left children contributes two anatomical instances with a `variable` annotation. A variable or sex-associated row without right/left children contributes one anatomical instance. Sex-associated metadata never duplicates a whole identity by itself.
3. **Groupings and parts:** set/group classes, `pars`, bellies, named heads, fiber zones, and synonyms are not whole-muscle identities under OD-04/OD-07/OD-14/OD-16.
4. **Heads:** the strict `caput` register from Bot1 reconciliation §2 remains the head research set. This amendment adds no selectable head.
5. **Unsupported name:** `medial cricoarytenoid` is explicitly unsupported and is not added.
6. **No implementation claim:** no app ID, mesh, license, lesson, answer key, gradeable fact, or coverage numerator is created here.

## 3. Verified amendment row set

Legend: **paired** = right/left children verified; **variable** = TA2 `inconstant` and/or FMA variant structure; **ambiguous** = set/group/part/head/zone or no whole-muscle FMA mapping; **unpaired** = no right/left children.

### 3.1 Head/neck

| Proposed canonical name | TA2 ID/term | FMA ID | Laterality class | Disposition | Evidence note |
|---|---|---:|---|---|---|
| Longus colli | 2148 — longus colli muscle | `fma13370` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Longus capitis | 2149 — longus capitis muscle | `fma46308` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Rectus capitis anterior | 2150 — rectus anterior capitis muscle | `fma46312` | paired | add as whole-muscle row | TA2 English synonym: rectus capitis anterior muscle. |
| Rectus capitis lateralis | 2151 — rectus lateralis capitis muscle | `fma46316` | paired | add as whole-muscle row | TA2 English synonym: rectus capitis lateralis muscle. |
| Scalenus minimus | 2155 — scalenus minimus muscle | `fma64827` | variable | add as whole-muscle row | TA2 inconstant; FMA variant with right/left children. Count two variable instances. |
| Levator glandulae thyroideae | 2175 — levator glandulae thyroideae | `fma13345` | variable | add as whole-muscle row | TA2 inconstant; FMA variant, no right/left children. Count one variable instance. |
| Rectus capitis posterior major | 2249 — rectus posterior major capitis muscle | `fma32525` | paired | add as whole-muscle row | TA2 synonym: rectus capitis posterior major muscle. |
| Rectus capitis posterior minor | 2250 — rectus posterior minor capitis muscle | `fma32526` | paired | add as whole-muscle row | TA2 synonym: rectus capitis posterior minor muscle. |
| Obliquus capitis superior | 2251 — obliquus superior capitis muscle | `fma32527` | paired | add as whole-muscle row | TA2 synonym: obliquus capitis superior muscle. |
| Obliquus capitis inferior | 2252 — obliquus inferior capitis muscle | `fma32528` | paired | add as whole-muscle row | TA2 synonym: obliquus capitis inferior muscle. |
| Pterygoideus proprius | 2112 — pterygoideus proprius muscle | none found | variable | uncertain; do not add | TA2 inconstant; no matching FMA whole-muscle/variant class found. |
| Temporoparietalis | 2058 — temporoparietalis muscle | `fma46753` | ambiguous | descriptive-only; do not add | FMA class is a zone of epicranius, not `Muscle organ`. |

### 3.2 Ear

| Proposed canonical name | TA2 ID/term | FMA ID | Laterality class | Disposition | Evidence note |
|---|---|---:|---|---|---|
| Auricularis anterior | 2089 — auricularis anterior muscle | `fma46856` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Auricularis superior | 2090 — auricularis superior muscle | `fma46855` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Auricularis posterior | 2091 — auricularis posterior muscle | `fma46857` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Helicis major | 2093 — helicis major muscle | `fma48968` | paired | add as whole-muscle row | FMA preferred label “Helicis major”; right/left children. |
| Helicis minor | 2094 — helicis minor muscle | `fma48971` | paired | add as whole-muscle row | FMA preferred label “Helicis minor”; right/left children. |
| Tragicus | 2095 — tragicus muscle | `fma48974` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Muscle of terminal notch of auricle | 2096 — muscle of terminal notch | `fma77678` | variable | add as whole-muscle row | TA2 inconstant; FMA variant with right/left children. |
| Pyramidal muscle of auricle | 2097 — pyramidal muscle of auricle | `fma48977` | variable | add as whole-muscle row | FMA variant with right/left children. |
| Antitragicus | 2098 — antitragicus muscle | `fma48980` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Transverse muscle of auricle | 2099 — transverse muscle of auricle | `fma48983` | paired | add as whole-muscle row | FMA right/left auricular child classes. |
| Oblique muscle of auricle | 2100 — oblique muscle of auricle | `fma48986` | paired | add as whole-muscle row | FMA right/left auricular child classes. |
| Tensor tympani | 2102 — tensor tympani | `fma49028` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Stapedius | 2103 — stapedius muscle | `fma49027` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |

### 3.3 Oral/facial

| Proposed canonical name | TA2 ID/term | FMA ID | Laterality class | Disposition | Evidence note |
|---|---|---:|---|---|---|
| Procerus | 2061 — procerus muscle | `fma46769` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Depressor septi nasi | 2065 — depressor septi nasi | `fma46777` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Depressor supercilii | 2072 — depressor supercilii | `fma46798` | paired | add as whole-muscle row | Distinct from Bot1 depressor anguli oris. |
| Transversus menti | 2077 — transversus menti muscle | `fma49080` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Zygomaticus minor | 2080 — zygomaticus minor muscle | `fma46811` | paired | add as whole-muscle row | Distinct from Bot1 zygomaticus major. |
| Levator labii superioris alaeque nasi / levator nasolabialis | 2082 — levator nasolabialis | `fma46802` | paired | add as whole-muscle row | Terminology-sensitive; Bot1 has only levator labii superioris `fma46805`. |
| Depressor labii inferioris | 2083 — depressor labii inferioris | `fma46816` | paired | add as whole-muscle row | Distinct from Bot1 depressor anguli oris. |
| Levator anguli oris | 2084 — levator anguli oris | `fma46822` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Superior longitudinal muscle of tongue | 2122 — superior longitudinal lingual muscle | `fma46693` | paired | add as whole-muscle row | Bot1 has only the intrinsic tongue grouping. |
| Inferior longitudinal muscle of tongue | 2123 — inferior longitudinal lingual muscle | `fma46694` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Transverse muscle of tongue | 2124 — transversus linguae muscle | `fma46695` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Vertical muscle of tongue | 2125 — verticalis linguae muscle | `fma46696` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |

### 3.4 Pharynx/palate/larynx

| Proposed canonical name | TA2 ID/term | FMA ID | Laterality class | Disposition | Evidence note |
|---|---|---:|---|---|---|
| Levator veli palatini | 2128 — levator veli palatini | `fma46727` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Tensor veli palatini | 2129 — tensor veli palatini | `fma46730` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Uvular muscle | 2130 — musculus uvulae | `fma46733` | paired | add as whole-muscle row | FMA preferred label “Uvular muscle”. |
| Palatopharyngeus | 2132 — palatopharyngeus muscle | `fma46666` | paired | add as whole-muscle row | Bot1 has palatoglossus, not palatopharyngeus. |
| Superior pharyngeal constrictor | 2179 — superior pharyngeal constrictor | `fma46621` | paired | add as whole-muscle row | TA2 child parts are descriptive-only. |
| Middle pharyngeal constrictor | 2184 — middle pharyngeal constrictor | `fma46622` | paired | add as whole-muscle row | TA2 child parts are descriptive-only. |
| Inferior pharyngeal constrictor | 2187 — inferior pharyngeal constrictor | `fma46623` | paired | add as whole-muscle row | TA2 child parts are descriptive-only. |
| Stylopharyngeus | 2190 — stylopharyngeus muscle | `fma46664` | paired | add as whole-muscle row | Distinct from Bot1 stylohyoid/styloglossus. |
| Salpingopharyngeus | 2191 — salpingopharyngeus muscle | `fma46665` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Cricothyroid | 2193 — cricothyroid muscle | `fma46417` | paired | add as whole-muscle row | FMA label “Cricothyroid muscle”; TA2 parts descriptive-only. |
| Posterior cricoarytenoid | 2196 — posterior cricoarytenoid muscle | `fma46576` | paired | add as whole-muscle row | TA2 English label contains a typo; Latin term controls. |
| Ceratocricoid | 2197 — ceratocricoid muscle | `fma46685` | variable | add as whole-muscle row | TA2 inconstant; FMA variant with right/left children. |
| Lateral cricoarytenoid | 2198 — lateral cricoarytenoid muscle | `fma46579` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Thyroarytenoid | 2199 — thyroarytenoid muscle | `fma46588` | paired | add as whole-muscle row | FMA label “Thyro-arytenoid”; TA2 parts descriptive-only. |
| Oblique arytenoid | 2203 — oblique arytenoid muscle | `fma46583` | paired | add as whole-muscle row | TA2 aryepiglottic part is descriptive-only. |
| Transverse arytenoid | 2205 — transverse arytenoid muscle | `fma46582` | paired | add as whole-muscle row | Mentioned only in Bot1 reconciliation notes, not §5. |
| Vocalis | 2202 — vocalis muscle | `fma46591` | ambiguous | descriptive-only; do not add | TA2 T2 child of thyroarytenoid; not a separate whole muscle in this basis. |

### 3.5 Thorax/back/abdomen

| Proposed canonical name | TA2 ID/term | FMA ID | Laterality class | Disposition | Evidence note |
|---|---|---:|---|---|---|
| Transversus nuchae | 2230 — transversus nuchae muscle | `fma71440` | variable | add as whole-muscle row | TA2 inconstant; FMA muscle of neck with right/left children. |
| Serratus posterior inferior | 2235 — serratus posterior inferior muscle | `fma13402` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Serratus posterior superior | 2236 — serratus posterior superior muscle | `fma13401` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Multifidus regional divisions | 2277/2278/2279 — lumborum/thoracis/colli | `fma48531`/`fma48516`/`fma48501` | ambiguous | descriptive-only; do not add | FMA classes are muscle fasciculi; Bot1 already has generic multifidus. |
| Rotatores | 2284 — rotatores | `fma71305` | ambiguous | grouping-only; do not add | FMA muscle group with right/left groups. |
| Interspinales regional sets | 2291/2292/2293 | `fma71307`/`fma71308`/`fma71309` | ambiguous | grouping-only; do not add | FMA set classes; Bot1 already has generic interspinales. |
| Intertransversarii regional sets | 2237/2238/2239 and 2295/2296/2297 | `fma71442`/`fma71443`/`fma71311` | ambiguous | grouping-only; do not add | FMA set/group classes; Bot1 already has generic intertransversarius. |
| Sternalis | 2300 — sternalis muscle | `fma9717` | variable | add as whole-muscle row | TA2 inconstant; FMA variant, no right/left children. Count one variable instance. |
| Levatores costarum | 2308 — levatores costarum | `fma71312`; longi `fma71313`; breves `fma71314` | ambiguous | grouping-only; do not add | FMA labels are “Set of …”. |
| Subcostal muscles | 2314 — subcostal muscles | `fma71315` | ambiguous | grouping-only; do not add | FMA “Set of subcostales”; individual numbered members unresolved. |
| Transversus thoracis | 2315 — transversus thoracis muscle | `fma9760` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Hemidiaphragm muscles | 2330/2345 — right/left hemidiaphragm | `fma57858`/`fma57859` | ambiguous | descriptive-only; do not add | Divisions of Bot1 unpaired diaphragm; no whole-muscle FMA class found. |
| Psoas minor | 2596 — psoas minor | `fma22350` | variable | add as whole-muscle row | TA2 inconstant; FMA muscle organ with right/left children. |

### 3.6 Pelvis/perineum

| Proposed canonical name | TA2 ID/term | FMA ID | Laterality class | Disposition | Evidence note |
|---|---|---:|---|---|---|
| Puboanalis | 2406 — puboanalis muscle | none found | ambiguous | uncertain; do not add | TA2 T2 child of levator ani; no matching FMA class found. |
| Puboperinealis | 2407 — puboperinealis muscle | `fma76452` | ambiguous | grouping-only; do not add | FMA “Set of puboperineales”, not a whole-muscle organ. |
| Puboprostaticus | 2408 — puboprostaticus muscle | `fma77253` | ambiguous | descriptive-only; do not add | FMA zone of pubococcygeus. |
| Pubovaginalis | 2409 — pubovaginalis muscle | synonym under `fma19090` | ambiguous | descriptive-only; do not add | Synonym/part of pubococcygeus. |
| Ischiocavernosus | 2417 — ischiocavernosus muscle | `fma19730` | paired | add as whole-muscle row | TA2 T2 perineal muscle; FMA muscle organ with right/left children. |
| Male external urethral sphincter | 2421 — male external urethral sphincter | `fma19733` | unpaired | descriptive-only; do not add | Sex-specific form of Bot1 external urethral sphincter. |
| Female external urethral sphincter | 2422 — female external urethral sphincter | `fma19778` | unpaired | descriptive-only; do not add | Sex-specific form of Bot1 external urethral sphincter. |
| External anal sphincter parts | 2427/2428/2429 — subcutaneous/superficial/deep | `fma27286`/`fma27287`/`fma27292` | ambiguous | descriptive-only; do not add | Parts of Bot1 external anal sphincter. |

### 3.7 Upper limb

| Proposed canonical name | TA2 ID/term | FMA ID | Laterality class | Disposition | Evidence note |
|---|---|---:|---|---|---|
| Articularis cubiti | 2475 — articularis cubiti muscle | `fma37701` | paired | add as whole-muscle row | TA2 T1; FMA muscle organ with right/left children. |
| Palmaris brevis | 2520 — palmaris brevis muscle | `fma37381` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Pollical palmar interosseus | 2535 — pollical palmar interosseus muscle | none found | variable | uncertain; do not add | TA2 inconstant; no matching FMA class found. |
| Flexor pollicis brevis heads | 2523/2524 — superficial/deep | `fma46104`/`fma46107` | ambiguous | descriptive-only; do not add | Head classes; Bot1 already has the whole muscle. |
| Adductor pollicis heads | 2527/2528 — oblique/transverse | `fma46119`/`fma46120` | ambiguous | descriptive-only; do not add | Head classes; Bot1 already has the whole muscle. |

### 3.8 Lower limb

| Proposed canonical name | TA2 ID/term | FMA ID | Laterality class | Disposition | Evidence note |
|---|---|---:|---|---|---|
| Articularis genus | 2625 — articularis genus muscle | `fma22437` | paired | add as whole-muscle row | FMA muscle organ with right/left children. |
| Opponens digiti minimi of foot | 2681 — opponens digiti minimi muscle of foot | `fma86033` | variable | add as whole-muscle row | TA2 inconstant; FMA right/left foot children. |
| Adductor minimus | 2632 — adductor minimus | `fma43885` | ambiguous | descriptive-only; do not add | FMA organ segment/part of adductor magnus. |
| Rectus femoris heads | 2615/2616/2617 | `fma22435`/`fma22436`; none for third | variable | descriptive-only; do not add | Head classes and variable third head; not whole muscles. |
| Flexor hallucis brevis heads | 2674/2675 — medial/lateral | `fma45969`/`fma45970` | ambiguous | descriptive-only; do not add | Head classes; Bot1 already has whole muscle. |
| Adductor hallucis heads | 2677/2678 — oblique/transverse | `fma46014`/`fma46015` | ambiguous | descriptive-only; do not add | Head classes; Bot1 already has whole muscle. |
| Abductor of fifth metatarsal | 2680 — abductor of fifth metatarsal | none found | variable | uncertain; do not add | TA2 variable T2 child; no matching FMA class found. |

### 3.9 Explicitly unsupported name

`medial cricoarytenoid` is **not added**. TA2 2.07 laryngeal muscles include posterior cricoarytenoid `2196` and lateral cricoarytenoid `2198` but no medial cricoarytenoid. FMA v5.1.0 has `fma46576` and `fma46579` but no matching whole-muscle class for the medial term. Earlier PubMed/book exact-phrase checks also returned no quoted-phrase match. It remains an unsupported Bot10 example, not an omitted standard muscle.

## 4. Exact denominator publication

### 4.1 Baseline derivation from Bot1 §5 at `ccb37ba7`

| Derivation step | Count |
|---|---:|
| Canonical table rows in §5 | 180 |
| Unique canonical names after exact deduplication | 177 |
| Non-identity rows excluded from the whole-muscle denominator | 14 |
| Bot1 whole-muscle research identities | **163** |
| Bot1 anatomical instances — 159 bilateral × 2 + 1 unpaired + 3 sex-associated/sphincter-only | **322** |

The 14 non-identity rows are: Epicranius; Intrinsic tongue muscles; Interspinales; Intertransversarius muscle; external/internal/innermost intercostal muscle layer rows; the combined `Rhomboid major / minor` cross-reference row (separate rows already counted); hand lumbrical, palmar interosseous, and dorsal interosseous grouping rows; and foot lumbrical, plantar interosseous, and dorsal interosseous grouping rows.

### 4.2 Additive rows from this amendment

| Region | Whole-muscle rows added | Anatomical instances added |
|---|---:|---:|
| Head/neck | 10 | 19 |
| Ear | 13 | 26 |
| Oral/facial | 12 | 24 |
| Pharynx/palate/larynx | 16 | 32 |
| Thorax/back/abdomen | 6 | 11 |
| Pelvis/perineum | 1 | 2 |
| Upper limb | 2 | 4 |
| Lower limb | 2 | 4 |
| **Total added** | **62** | **122** |

### 4.3 Published required denominators

| Denominator | Exact value | Authority and derivation |
|---|---:|---|
| Required named muscles | **225** | 163 Bot1 whole-muscle identities + 62 verified additive whole-muscle rows. |
| Required anatomical instances | **444** | 322 Bot1 instances + 122 additive instances under the §2 laterality rule. |
| Required distinct muscle heads | **36** | Bot1 TA2/FMA reconciliation §2 strict `caput` rows. This amendment adds no head row. Non-`caput` parts and bellies remain descriptive. |
| Identification targets | `null` | Set B remains provisional; lesson/target scope not frozen. |
| Advanced assessment items | `null` | Set B remains provisional; item count and schema not frozen. |
| Planned functional lessons | `null` | Owner lesson-set decision not recorded. |

Completion percentages remain prohibited. Numerators remain separated by planned / implemented / integrated / independently verified state. These denominators are research-basis requirements, not current app coverage.

## 5. Limitations and disclosed gaps

- This is a **best-verified addendum**, not an exhaustive enumeration of every possible muscle term in all anatomical literature. It is exhaustive only for the controlled-vocabulary rows verified in this pass.
- TA2 was verified through the accessible TA2Viewer data bundle (`vocab 2.07`), not a separately re-read print *Terminologia Anatomica*. FMA verification used OLS4 FMA v5.1.0.
- Individual numbered intercostals, interspinales, intertransversarii, levatores costarum, subcostales, and other segmental instances remain unresolved under OD-07/OD-16. They are disclosed gaps, not authorized exclusions.
- Sex-specific pelvic forms beyond Bot1’s existing rows remain descriptive pending separate source/mesh/owner decisions.
- Rows with `none found` FMA IDs remain uncertain and are not added. That finding means no match was found in this read-only OLS4 pass, not that no historical or nonstandard source uses the term.
- No mesh, license, app ID, curriculum entry, answer key, or independently selectable head/part geometry is validated by this artifact. Selectable head coverage remains **0** until distinct geometry is reviewed.
- Contract set B remains provisional until applicable acknowledgements and Bot10 freeze; Codex remains the sole implementation owner under DR-030 and may not treat this artifact as a patch authorization.

## 6. Immediate effect

- CB-021 is resolved for the amended research basis at the exact SHA of this artifact.
- `M3-COVERAGE-MATRIX.json`, `M3-INVENTORY-COMPLETENESS-EXCEPTION.md`, `M3-DECISION-REGISTER.md`, `M3-INTEGRATION-STATUS.md`, and the owner dashboard must link this SHA in the following publication pass.
- No remote push, no `development` mutation, no historical worktree mutation, no staging of the preserved `LessonView.tsx`, no patch integration, and no Milestone 3 closure is authorized.
