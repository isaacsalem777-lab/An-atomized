# Milestone 3 implementation ledger

- Authority is development at `c6ac3ee8b9570d6302bc9fa6c7e2cbf88a1adff7`.
- Implementation uses `codex/m3-implementation` in the dedicated checkout. Earlier integration and worker changes remain in their original worktrees.
- The product scope is the comprehensive skeletal muscular curriculum. Inventory and coverage denominators remain provisional.
- Development preview command is `npm run dev -- --host 127.0.0.1 --port 4197 --strictPort`. Run browser workloads serially with one worker.

## Contribution ledger

| Source | Implementation | Evidence |
| --- | --- | --- |
| `9974688` | Direct muscular identification and same-target retry | Initial Chromium smoke passed on this foundation. |
| Bot2 prototype `10db7d3` and pinned Z-Anatomy FBX | Arm heads `83dc0a9`, pectoralis `4952897`, deltoid/trapezius `fa62022` | Independently addressable named nodes and source paths, exact slices of accepted parents, side/alignment/integrity checks, original bundle unchanged. |
| Bot1 crosswalk `ccb37ba` | Shoulder and upper-arm subdivision reconciliation under `inventory/` | Deduplicated 28 side-specific candidates within this batch. FMA gaps remain explicit. |
| Gastrocnemius source and crosswalk | Adds bilateral whole muscles and medial/lateral heads through asset checkpoint `63ccaa8`. | Four physical source meshes represent six selectable identities. Chromium loaded the bundle and played all six identification targets. |`n| Source-linked regional review | Sourced post-correct facts, deterministic advanced questions, exact versioned progression, and scoped viewer target loading | See browser and module commands below. |

## Work remaining

- Complete the anatomical crosswalk and coverage matrix region by region. Resolve remaining draft duplicate identities and unsupported ontology identifiers against primary nomenclature and verified side mappings.
- Continue ankle movement coverage with independently sourced soleus and tibialis anterior geometry and fact records. Verify each in the course and update the regional inventory.
- The variable pectoralis abdominal part has independently verified geometry. Its educational facts and required-status disposition are open.
- Expand to all mandatory regions, including intrinsic hand and foot, cranial, pelvic and segmental muscles. Valid source geometry and reviewed claim coverage are required for every playable target.
- Revisit recorded M2 performance issues. Run independent Bot6 verification and owner preview only on an exact final candidate.

## Repeatable verification

```powershell
npm run typecheck
npm run build
npm run validate:muscular-assets
npx playwright test --config playwright.m3.config.ts
npx playwright test --config playwright.bot1-catalog.config.ts
npx playwright test --config playwright.bot3-curriculum.config.ts
npx playwright test --config playwright.bot4-viewer.config.ts
npx playwright test --config playwright.kilo.config.ts
npx playwright test --config playwright.progress-module.config.ts
```

The M3 browser config expects the isolated preview to be running. Its first test plays through identification, persisted intermediate progress, a full advanced assessment and independent head identification. The original progress key is preserved; M3 stages live in the versioned `muscularMilestone3` section and legacy attempts confer no new mastery.

## Latest verified checkpoint

- Added soleus and tibialis anterior to ankle movement lessons. Four source meshes pass alignment and integrity checks.
- Advanced action questions now support selecting multiple correct actions. All eight tests in the M3 suite passed after the ankle expansion.
- Generate the current runtime coverage with `node scripts/snapshot-m3-coverage.mjs`. The checked-in snapshot has 62 playable identities and leaves the comprehensive denominator unset.
- Resume with the mastication inventory under `docs/m3/inventory`. Reconcile the pinned mesh paths against the official names, finish temporalis and medial pterygoid facts, then validate and register the first jaw bundle. Keep medial pterygoid heads in the geometry gap register until independent source meshes are found.

## Mastication checkpoint

- Jaw asset commit `3e47a5f` validates 12 physical meshes and 16 canonical identities against pinned source, side and skull landmarks.
- Two playable lessons cover jaw elevation and separate masseter/lateral-pterygoid subdivisions. The M3 suite passed all 11 tests, including both live jaw lessons. The 78 runtime identities all have geometry, reviewed fact references and four advanced fields.
- Unreadable legacy progress remains untouched on read and is backed up verbatim before an explicit successful lesson save.
- Keep the four medial pterygoid head identities and the variable coronoid masseter candidate separately tracked. The pinned mesh provides no independent geometry for these entries.

## Cheek and smile checkpoint

- Six independent bilateral cheek/smile meshes were generated and validated in `2326c6f`. The facial expression lesson and all 24 advanced objectives are reachable. The focused Chromium facial lesson and 24 catalog checks passed.
- Current runtime coverage is 84 identities. Facial inventory evidence keeps the orbicularis oris whole-ring mapping and the remaining facial parts explicit.
- Next batch: integrate the separately mapped orbital and palpebral divisions of orbicularis oculi using two side-specific aggregate parents, then browser-test the whole/part transition.

## Eyelid and lip checkpoint

- Eyelid asset commit `9cd50d9` links four physical meshes to six selectable identities. Bilateral whole selections share their orbital and palpebral mesh nodes. Browser verification completed all six identification targets.
- Lip closure introduces a dedicated unpaired canonical identity in the catalog, one verified aggregate mesh, and four fact-backed advanced objectives. Its Chromium test and all 24 catalog checks passed.
- Current runtime coverage is 91 identities. The ciliary, deep palpebral, marginal and labial parts remain explicit gaps, as do the separately selectable medial pterygoid heads.
- Continue with the extraocular region. Read the pinned source node list for rectus and oblique eye muscles, reconcile against TA2, then validate and register an eye-movement lesson.

## Extraocular movement checkpoint

- Asset commit `5b6f14b` validates all twelve bilateral rectus and oblique eye-movement meshes from exact pinned source paths. Saved bounds use transformed source vertices. Physical structures such as the trochlea and common tendon ring are excluded as selectable muscles.
- Added a playable eye-movement lesson with 12 independently highlighted targets and 48 reviewed advanced questions. Its Chromium scenario reached advanced assessment after all targets.
- Runtime coverage is 103 playable identities. Next regional batch starts with levator palpebrae superioris and the unpaired diaphragm, then continues across other mandatory regions.

## Wrap-up checkpoint

- Added separately validated bilateral upper-eyelid levator and the one whole unpaired diaphragm. The targeted Chromium test loaded both bundles and finished identification into advanced assessment. Typecheck, asset validation, and coverage audit passed at this checkpoint. Runtime count is 106, with the comprehensive denominator still unset.
- Next executable work: run `git show 10db7d3:scripts/zanatomy-fbx-inventory.json` and map the internal, external and innermost intercostal nodes by level and side against FIPAT terms. Keep composite-only levels as geometry gaps. Generate a breathing-muscles expansion only from verified exact paths and add reviewed attachments, actions and innervation before registering the lesson.

## Thoracic wall continuation

- Added the deep chest wall lesson for transversus thoracis. The pinned bilateral meshes pass the asset validator, and the right side is the playable target.
- The pinned source stores external, internal, and innermost intercostals as six composite nodes, one per layer and side. Individual rib spaces are not separately named or verified. Keep all rib-space entries open until each can be mapped to independently selectable geometry. No subcostal muscle node was identified in the pinned inventory.
- Next action is to inspect disconnected components of the composite meshes against the aligned rib cage. Verify component identity by level before promoting any intercostal geometry. Continue an independent regional batch if a layer cannot be disambiguated.

## Intercostal mesh audit

- Reproducible command: `node scripts/audit-intercostal-components.mjs "<pinned MuscularSystem100.fbx>"`.
- The audit checks the pinned SHA-256, transforms vertices to source world coordinates, and groups triangles sharing a vertex quantized to 0.00001 source units. Output is in `inventory/intercostal-components.json`.
- External has 11 connected components per side, internal has 12, and innermost has 9. Sorted component triangle counts match across left and right. Connectivity alone does not establish rib-space identity.
- Next executable step: compare each connected component against the aligned adjacent rib surfaces, assign only unique verified rib-space matches, and explicitly classify extra or missing components before generating selectable meshes.

## Assessment and progression recovery

- Direct identification uses generic retry-only feedback. The skeletal input remains independently configured. Correct muscular answers open sourced side panels and Enter advances to the next target.
- Advanced assessment covers origin, insertion, action and innervation. Both stages are saved and the approved 1.0 mastery rule controls sequential unlock. Curriculum revisions archive replaced records and require current work for current mastery.
- The concept-only introduction previously fell back to all 13 starter groups, grading each twice. Its reference content remains available in the curriculum source. The graded chain now has 19 lessons, 55 right-side or unpaired targets, 220 advanced items, 55 sourced playable records, 108 registered identities and 100 unique mesh nodes. These are implementation counts. DR-002 and DR-031 publish 225 named muscles, 444 instances and 36 heads as the research basis, with final lesson, target and assessment totals still open.
- Development remains at c6ac3ee. Gesture commits c9b72c3d and 32ccc2f remain on the separate feature branch. No gesture implementation was copied into this checkpoint.
- Next executable task: use the pinned intercostal connectivity audit and compare its world-space component surfaces with adjacent aligned rib meshes, then pair same-level left/right components. Keep ambiguous components out of the selectable set. In parallel with source reconciliation, audit exact pinned source paths for an independent region such as the neck, starting with longus colli and longus capitis in the approved amendment.

### Intercostal rib-surface audit

- `scripts/audit-intercostal-components.mjs` measures the nearest point on the aligned rib triangles for each sampled muscle point. The output records the exact skeleton fingerprint and alignment alongside the pinned FBX fingerprint.
- Two runs against the pinned FBX produced the same report, SHA-256 `a824f9bafbfb0be905dbc8aa2c4a4335ea7802872baca429811ba105ffeea43de`. All 64 connected components retained their original triangle counts and bounds. Four components changed their top-three ordering compared with the sampled-vertex audit, and all 64 had adjacent ribs as their two nearest candidates.
- An exhaustive triangle scan matched the pruned search for one sample per component against each same-side rib (768 comparisons). Grouping by the two nearest rib numbers gives 11 one-per-side groups in the external layer, eight in the internal layer, and nine in the innermost layer. In the internal layer, rib pairs 4–5 and 6–7 each have two candidate components on each side, so proximity does not disambiguate those groups.
- SIX-SIDED-PRISM independently inspected the script and report at `5b9d7b5` (OpenCode receipt `[private reference removed]`). Each internal 4–5 conflict includes a two-triangle component. Each 6–7 conflict includes an eight-triangle component. Before assigning either, test whether it lies between the facing rib borders and within the internal layer; leave any unresolved fragment outside registration.
- The follow-up measures every triangle centroid in the four small internal fragments. Two pinned FBX runs produced identical reports (SHA-256 `03ca3385d30c590aa5f8404ed18dfabe71a1a4369618bef31074bc23dd563dc8`). The larger components kept their bounds, topology and rib distances. The fragments kept the same nearest rib pairs with full centroid sampling, so both attachment conflicts remain open.
- The result is proximity evidence. Attachments, bilateral level correspondence, and anatomical identity still require independent verification before registration. No geometry or playable targets were registered.

## Identification-only and coverage continuation

- Removed the 220-question bank and all advanced gameplay. Exact version-1 identification progress remains eligible and obsolete assessment results are retained as history. Version-2 progress uses identification targets only.
- Added longus colli, longus capitis, and the three principal gluteal muscles. The two new lessons use ten distinct meshes from pinned and licensed bilateral source nodes.
- Intercostal screening now compares each component with sampled vertices on adjacent aligned rib surfaces. Some top-ranked rib candidates differ by side, and matching nearest vertices cannot establish attachments. No rib-space identity was promoted. Next, compare continuous attachment edges with both ribs at candidate levels before exporting separately identified meshes.
- Next independent batch: resolve and validate brachialis, brachioradialis and coracobrachialis against approved inventory terminology and exact pinned source paths. Continue subsequent regions through the same geometry and fact checks.

### Muscular answer matching

- Centralized anatomy-name normalization and muscle answer matching for the regional and Head and Neck lessons. Learn accepts the displayed name. Test accepts reviewed aliases and the correct side before or after the name. Skeletal suffix rules remain in the skeletal validator.
- The browser-free answer verifier passes 11 checks, including a marked wrong-side alias and a rejected skeletal suffix. The regional gameplay verifier passes 18 checks covering retry, checkpoint and progression contracts. Independent review is pending.

### Arm flexor batch

- Added separately addressed left and right brachialis, brachioradialis and coracobrachialis. The Arm lesson takes the three right-side targets through its existing regional assignment rule. Runtime ledger deltas are six registered identities and six mesh nodes, three sourced right-side records, and three identification assignments. The runtime totals are 264 identities, 256 mesh nodes, 134 sourced right or unpaired records, and 226 assignments. Head and Neck remains 187 of 240 with 53 open.
- Names use FIPAT TA2 2469, 2496 and 2468. Sided FMA IDs were checked against the BodyParts3D English `isa_inclusion_relation_list.txt` (SHA-256 `26e7d818e03a8c909fe09c561f38d0d513423c87681f9450a803bc38f5b07564`). AXIOM's Arm fact increment `697a6bd` supplied the curriculum cross-check. Runtime claims link directly to the underlying anatomy references. [FIPAT TA2 Part 2](https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf)
- Six named source nodes from `MuscularSystem100.fbx` contribute 23,900 triangles and 1,725,392 runtime bytes. The exact bundle SHA-256 is `0cab4e75a06053870df262183f460bfa58cb1e3f316bfbb79e6043b951a27a37`. Rebuild via `node scripts/build-muscular-assets.mjs --arm-flexors` with `M2_MUSCLE_SOURCE_FBX` set to the pinned file. The bundle manifest preserves the Z-Anatomy CC BY-SA 4.0 and BodyParts3D CC BY-SA 2.1 Japan attribution. [Z-Anatomy source revision](https://github.com/LluisV/Z-Anatomy/tree/6c7f9016bd5899ac8edafd31b9900c151df42ed6/Resources/Models/FBX)
- `node scripts/verify-arm-flexor-placement.mjs <pinned SkeletalSystem100.fbx>` checks the 12 mesh ends against exact bone triangle surfaces from the same Z-Anatomy revision. The median end-band distances matched the humerus and ulna for brachialis (0.00347 and 0.00672), humerus and radius for brachioradialis (0.00725 and 0.00200), and scapula and humerus for coracobrachialis (0.00043 and 0.00091 on each side) in aligned model units. This measures bone-level placement and separation from nearby bones. Exact footprint boundaries require anatomical landmark review. The same check resolves all six runtime mesh associations, tests isolated visibility and verifies regional assignment and answer laterality.
- TypeScript production build, offline asset validation, 76 Head and Neck integration checks, and the recomputed runtime ledger pass. Browser visuals, the Arm completion and resume scenario, and independent acceptance are pending.

Follow-up on `669efa3edfe5c23ed864689cfce268b4dc37df64`: JUDGEMAN passed both the answer fix and the Arm batch in scoped browser-free review. The subsequent Bot5-authorized Chromium run used one worker and exercised 18 Arm targets through Learn and Test. It checked the exact bundle hash, inspected three rendered highlights, tested wrong-side retry and a matching-side alias, resumed the accepted brachialis review in a fresh browser context, and verified persisted mastery and replay. The run released port 4333. Evidence is under `research-inputs/opencode/codex-arm-669efa3-judgeman/browser-4333-054344/`. Browser release acceptance remains with JUDGEMAN.

### Model loading retry and memory

- An HTTP success with a GLB signature could cache corrupt bytes or a valid model with the wrong catalog nodes. The next Retry reused the failed response. The loader now evicts the rejected buffer by identity, allowing another fetch while protecting any concurrent replacement. Successful responses retain the existing sharing behavior.
- Three.js reads the input GLB without mutating its buffer. Passing the buffer directly removes the viewer's redundant full-buffer copy. Instrumenting the real lesson loaders reduced full input-buffer copies per load from 29,586,512 bytes to zero for Arm and from 27,424,236 to zero for Head and Neck. The comparison resolved the same 18 and 193 mesh associations respectively. These measurements cover input copies, with renderer memory and frame timing still to be measured.
- `node scripts/verify-muscular-loader-retry.mjs` checks both failure modes and counts full GLB input copies. It passed both recovered retries. Independent review is pending.

JUDGEMAN independently passed the scoped Arm browser evidence review for `669efa3`, the TA2 crosswalk for `eeb92e9`, and the loader fix for `1e46067`. The browser verdict used the recorded artifacts. A JUDGEMAN-executed browser rerun remains distinct from the evidence review.

### Head and Neck fact sourcing

- Replaced all 35 fields that cited only Wikipedia across 11 registered identities. The updated records cite the underlying cadaver, histology, ultrasound and anatomy references. The levator nasolabialis origin now identifies the maxillary attachment. The transversus menti action is labeled as an inference from its documented anatomical continuity.
- Rebuilt the affected records and both coverage snapshots. Head and Neck stays at 187 integrated of 240 with 53 open. Independent content review is pending.

JUDGEMAN passed the scoped independent review of `637f7b0`, including a rerun of the 77-check integration verifier.

### Elbow follow-up

- Registered the left and right anconeus (TA2 2510, FMA 37706 and 37705). Two exact authored meshes add 2,884 triangles in a 209,460-byte CC BY-SA bundle. The right-side target extends the Arm lesson to 19. Runtime totals are 266 identities, 258 distinct mesh nodes, 135 sourced right or unpaired records, and 227 assignments.
- Both mesh ends match the pinned atlas's uniquely named anconeus footprints on the humerus and ulna. The median distances to those footprints are 0.00204 and 0.00431 aligned units on both sides. Run the existing placement verifier with the pinned skeletal FBX and `anconeus-muscle`. It also verifies two distinct catalog meshes, isolated selection plans, fact availability, and the correct lesson assignment. The same verifier now checks ten labeled source footprints for the original arm batch. The coracobrachialis humeral attachment still has bone-level placement evidence only.
- Teres major has exact bilateral mesh names and a matching scapular origin patch. Its humeral end reaches the proper bone, but the nearest source's labeled intertubercular landmark remains too far from the mesh end to verify the medial-lip footprint with this method. It remains out of runtime pending an independent landmark review.
- Kept the biceps femoris heads in HEPHESTUS's lane. The read-only probe confirmed distal fibular proximity and the long-head hip-bone attachment. The short heads sit near the femoral surface, but the source provides only one short-head footprint under the right femur, with a conflicting sided suffix. Per-ID placement and authorized handoff remain open.
- Browser evidence for this new candidate and independent acceptance are pending. Previous 18-target results remain pinned to `669efa3`.

### Checkpoint recovery under storage denial

- A blocked local read hid an existing session checkpoint. Both entry points now try available session storage and restore the same target, partial answer, credited responses, and retry count. A readable local checkpoint keeps priority.
- Legacy discovery now checks the other store if one store rejects enumeration. Failed cleanup leaves legacy keys in place behind the stable checkpoint. A browser-free regression suite passed 23 tests, including blocked storage and local precedence. Typecheck and the 12-check checkpoint contract passed. Independent review is pending.
- The results screen now shows the finished identification score if saving mastery fails. Mastery and unlock still depend on the saved result. The Arm runner has a focused failure mode that denies the final progress write and checks the score, warning, absence of mastery, and replay. Browser execution is pending.

### Terminology links from sourced catalog records

- Reconciled 118 catalog identities with their already cited FIPAT names and the pinned chapter. The report now records 148 explicit chapter terms, up from 89, with 41 registered identities still unlinked, down from 159. No cited name conflict or duplicate term assignment was found. These are concept links. The report still tracks sided instances, geometry, facts and QA separately, and the whole-body selectable denominator remains open.

### Distal forearm follow-up

- Registered two distinct pronator quadratus meshes (TA2 2493, FMA 38455 left and 38454 right). Both authored nodes use the exact deep anterior forearm paths and retain source and license attribution. The bundle adds 2,040 triangles and 148,732 bytes, SHA-256 `7c0de015cff48bbc1c20fa1c73ec5c3cfe54c94db64aa54fe1beca7c39b1cd25`. Right pronator quadratus is the 20th Arm target. The runtime counts are 268 registered identities, 260 distinct mesh nodes, 136 sourced right or unpaired records, and 228 lesson assignments. [Cadaveric attachment and innervation study](https://link.springer.com/article/10.1186/s12891-025-08914-3)
- On both sides, the transverse end bands sit nearest their expected ulna and radius surfaces with median distances of 0.00264 and 0.00025 aligned model units. Two labeled footprints occur only on the anatomical right bone nodes despite their suffixes. The right mesh and, using mirrored footprint references, the independently authored left mesh match within 0.00205 and 0.00062 units. Both identities resolved to distinct selectable mesh nodes with sourced fact panels and the expected answer and lesson rules. Run `node scripts/verify-arm-flexor-placement.mjs <pinned skeletal FBX> pronator-quadratus-muscle`. Browser visibility and independent acceptance are pending.
- Held supinator and both required pronator teres components pending additional placement review. Supinator's sampled endpoints match the lateral elbow and proximal radius. Its nearest point touches the labeled ulnar origin, which still needs a coverage check of the attachment patch. The superficial pronator teres component matches the humeral and radial landmarks. The deep component reaches the ulna and common radial insertion, but the ulnar end has not been tied to the specific coronoid footprint.

### Chapter classifications and baseline concept links

- Classified 47 regional subheadings and 77 individually reviewed connective, attachment, and space terms. Kept 15 aggregates open for a selectable-scope decision. The generator continues to account for all 797 printed terms and retains muscle children underneath listed anatomical spaces.
- Mapped the remaining 41 registered identities in the 268-identity Arm baseline to published FIPAT terms and synonyms. Thirteen Head and Neck concept links had previously appeared only for the left identity. Unmapped terms fell from 259 to 120 and name-only matches from 101 to 86. [FIPAT crosswalk](inventory/TA2-MUSCULAR-CROSSWALK.md)

### Intrinsic tongue source recovery

- The authors' CC0 aggregate atlas has a separate label for inferior longitudinal lingual muscle (TA2 2123). OSF independently reports the same atlas SHA-256 as the downloaded file, `d549f91fb94a602b134ebe4e60113d6ffeae7949d5081ae458ad5a1ec085cf63`. The authors' code identifies label 3. It contains exactly two six-connected components, 4,561 and 4,451 voxels. Source image headers identify a consistent BMC template grid and millimeter conversion. [Scientific Data paper](https://doi.org/10.1038/s41597-025-05092-8) · [OSF dataset and license](https://osf.io/wt9fc/) · [Original label map](https://github.com/thomshaw92/TongueSegMND/blob/08efce3069108691c5845158cd37f67c7e0431fa/LATS/lats/utils/labels.py)
- A level-0.5 isosurface extraction of each original component produced 5,814 and 5,962 triangles with zero open or nonmanifold edges. Enclosed volumes of 2,318.85 and 2,262.44 mm³ differ from the source voxel volumes by 0.702% and 0.723%. The source volumes, extraction scripts, OBJ files and checksums are in `research-inputs/opencode/codex-arm-b3bec9a-judgeman/intrinsic-tongue-osf`. The meshes remain in native atlas coordinates.
- The companion MRI template shares the atlas grid, sform and orientation. The native genioglossus centroid lies between the two inferior longitudinal centroids in all 39 measured coronal sections with more than ten voxels per label. The template overlay and section measurements are saved as `tongue-registration-reference.png` and `native-lingual-spatial-relationship.json`.
- A similarity fit to the app's genioglossus reached mesh-to-mesh median errors of 1.06 mm and 1.23 mm. The held-out superior mental spine was 4.78 mm from the transferred genioglossus at the median, versus 1.81 mm for the app's existing mesh, using the same fitted scale. The candidate remains in atlas space pending independent bony landmarks and neighboring-muscle checks. Fit details are in `tongue-similarity-fit.json`.
- The superior longitudinal label forms one continuous dorsal volume. Transverse and vertical share one label. Their independently selectable identities remain open. The region ledger remains at 187/240 with 53 gaps. [Cadaveric tongue relationships](https://doi.org/10.1002/ar.22711) · [University of Michigan oral cavity lab](https://sites.google.com/a/umich.edu/bluelink/curricula/first-year-dental-curriculum/session-7-oral-cavity/lablink)

### Omohyoid subdivision evidence

- ArtiSynth's larynx research model has separately named superior and inferior omohyoid finite-element volumes on both sides. The package license permits redistribution of model data with its required notices. Recorded the 15 source-file hashes and exact accession `e37be3f1b4831f347c055cbf7124b6bd57414f98`. Removing shared hexahedron faces yields closed boundaries with 284 superior and 364 inferior triangles per side. The data attach the superior belly to the hyoid and the inferior belly to the scapula, with each pair joined by a separately named tendon. [ArtiSynth model files](https://github.com/artisynth/artisynth_models/tree/e37be3f1b4831f347c055cbf7124b6bd57414f98/src/artisynth/models/larynx/geometry) · [Package license](https://github.com/artisynth/artisynth_models/blob/e37be3f1b4831f347c055cbf7124b6bd57414f98/LICENSE)
- Both opposite-side meshes are numerical reflections across source x = 100 (maximum paired error below 0.00000000000002 source units). The author's methods describe symmetry processing and selected-side reflection for paired structures. Available files support comparison landmarks but cannot establish independent source laterality. The four identities stay open for side-native input and separate registration. Evidence in `research-inputs/opencode/codex-arm-b3bec9a-judgeman/artisynth-omohyoid/fem-surface-and-laterality.json`. [Tsou's study](https://doi.org/10.14288/1.0072854)
- For future fact review, the inferior belly runs from the superior scapular border to the intermediate tendon. The superior belly runs from that tendon to the lower border of the hyoid beside sternohyoid. A cadaveric series supports ansa cervicalis supply to the superior belly. For the inferior belly, published material includes ansa cervicalis as the typical account and a small accession reporting accessory supply. Preserve that uncertainty for the educational fact panel until anatomy review. [Cadaveric attachment study](https://pmc.ncbi.nlm.nih.gov/articles/PMC10529686/) · [Superior-belly innervation study](https://pubmed.ncbi.nlm.nih.gov/19950073/) · [Stimulation study](https://pubmed.ncbi.nlm.nih.gov/3452440/)

### FORD staged terminology audit

- The crosswalk generator can audit a runtime snapshot stored outside the checkout. Both the default and an explicitly supplied baseline snapshot reproduce the checked-in crosswalk.
- The December 4 read-only FORD snapshot at `c9f235f` plus staged work contains 368 identities. All 368 have FIPAT links. Relative to the 268-identity baseline, 50 name matches now have explicit catalog citations. Of 797 reference terms, 214 have explicit project links, 36 still need name review, 120 are unmapped, and 15 aggregate terms need scope decisions. The selectable-instance denominator stays open.
- The staged candidate has four right-side omissions in the scored lesson ledger (pectoralis minor, subclavius, quadratus lumborum and coccygeus) and zero Hands targets. The runtime snapshot correctly returned exit 1 on those omissions. Files `ford-ta2-crosswalk-dec04.json` and `ford-runtime-coverage-dec04.json` in `research-inputs/opencode/codex-arm-b3bec9a-judgeman` preserve the comparison without replacing the committed baseline.

### Complete lesson coverage check

- Run `node scripts/snapshot-m3-coverage.mjs <output-path> --require-all-lessons` to require all six scored lessons and exactly one populated lesson for each currently registered selectable identity. The check covers both sides, sourced facts, registered geometry and the scored membership rule for Head and Neck and the regional lessons. The default progress snapshot retains its existing format.
- Tested the flag on the 268-identity baseline and a combined FORD scratch build. The baseline lists empty Hands and Feet lessons. The combined build passes with 370 identities and 279 scored assignments. Omitting only a single left Hands identity from the lesson fails the stricter check even when the scored right prompt and all six lessons remain available.
- On the combined scratch build, the pinned TA2 crosswalk links all 370 registered identities to 215 explicit terms. The full chapter still has 120 unmapped entries, 35 name-only matches and 15 aggregate reviews. Asset placement, browser verification and independent acceptance remain separate release requirements.

### Hand attachment comparisons

- Both exact Z-Anatomy adductor pollicis heads exist on each side. The oblique head samples sit closest to the named capitate patch and capitate surface proximally. The transverse head samples sit closest to the third metacarpal. The insertion samples reach the vicinity of the labeled thumb proximal-phalanx patch, but the median distances are nearer the first metacarpal on both sides at the 5% and 10% terminal bands. The available skeletal FBX has no separately labeled thumb sesamoid. Both heads remain open pending specific ulnar sesamoid and proximal-phalanx placement review. [Loyola University Chicago Gross Anatomy](https://www.meddean.luc.edu/lumen/meded/grossanatomy/dissector/mml/adpo.htm) · [Cadaveric origin and innervation study](https://pubmed.ncbi.nlm.nih.gov/4066477/)
- Steer and colleagues' hand atlas gives a segmented comparison accession for opponens digiti minimi, adductor pollicis and the index tendon and extensor expansion. Its OSF metadata lists no project license. Treat its files as comparison evidence while redistribution permission and registration to the runtime skeleton remain open. The native extensor indicis distal sample was closer to the index expansion than the middle-finger expansion (medians 4.40 and 16.58 source units, respectively), with a remaining gap of at least 1.52 source units between sampled vertices. This comparison verifies relative placement only. [Research article](https://doi.org/10.1002/ar.70304) · [OSF accession](https://doi.org/10.17605/OSF.IO/AVQ7D)
- The raw Z-Anatomy measurements and the comparison mesh hashes and measurements are saved under `research-inputs/opencode/codex-arm-b3bec9a-judgeman/ford-stage-extraction-lab-dec04`. No new runtime hand target was registered from these findings.

### Camera fitting during assessment

- Each answer update produced new viewport mesh arrays. The scene then recomputed the fitted bounds and gave the camera a new destination even when its position and the figure were unchanged. The viewport now retains the resolved muscle meshes and fitting inputs across those updates. Geometry, visibility, lesson target, layer and resize changes still feed the camera fit.
- An offline React reconciliation probe loaded the candidate's Arm and Head and Neck geometry and exercised an initial render plus 100 updates with stable geometry. Arm bounds visits went from 1,717 to 17. Head and Neck visits went from 17,877 to 177. Both produced one camera destination instead of 101, the initial framing matched exactly, and resizing still recomputed it. The measurement covers CPU-side bounds traversal.
- `scripts/verify-muscular-camera-stability.mjs` captures the Arm scene before orbiting, after orbiting, after typing, and after using Reset camera. Exact-candidate Chromium reproduction and verification are pending.

### Remaining muscular completion work

1. Obtain Bot5's exact-candidate single-worker slot and route the Arm batch and answer fix to JUDGEMAN. Verify the target on screen, wrong-answer retry, accepted-answer review, checkpoint after reload, completion and replay.
2. Reconcile the full FIPAT TA2 muscle chapter against the partial project ledgers. Record named entities, numbered series, sided and midline instances, and classification-only entries. Report educational, geometry, catalog, lesson and independent QA status per applicable identity.
3. Prioritize exact-node regional candidates with sourced facts and a cleared lesson home. Check the 2T trunk placement and fact gates and pinned limb packages. Treat unresolved intercostal fragments and other composite-only rows as geometry gaps until landmarks and attachments can be demonstrated.
4. Compare candidate progress and browser behavior with the accepted checkpoints. Reproduce remaining defects on the same commit and preserve historical progress. Measure load, memory and rendering on identical lesson flows after a verified one-worker allocation.

## Head and neck continuation

- Head now has 46 naming targets. The latest bundle adds bilateral genioglossus, hyoglossus and stylopharyngeus from the pinned FBX. Asset validation checks exact paths, side, source bounds, transformed geometry and attribution. Chromium verified bundle loading and the current target count.
- Coverage is incomplete. Continue with the exact TA2 crosswalk against the owner-approved inventory. Audit styloglossus, palatoglossus, intrinsic tongue muscles, soft palate, remaining pharyngeal and laryngeal muscles, auricular and scalp muscles, digastric and omohyoid, middle-ear muscles, platysma and posterior cervical groups. Several are absent as separately named nodes in the pinned FBX. Track them explicitly before choosing alternate licensed sources. The head-and-neck denominator remains unresolved.
