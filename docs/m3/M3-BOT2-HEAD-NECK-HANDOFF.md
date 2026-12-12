# M3 Bot2 Head and Neck geometry handoff

## Contribution identity

- Worktree: `research-inputs/worktrees/m3-hn-bot2`
- Active branch: `bot2/head-neck-continuation`
- Active tip: this commit — `feat(head-neck): publish batches 3-6 geometry and sourced records`
- Carried commits on this branch:
  - `17c9deb80a5a449918c36fb5c821f8d05c179a16` — Bot2 Batch 1 geometry extraction
  - `14fe123b6141efcc3f2baedbd4c2bb30c06a5818` — Bot2 Batch 1 handoff
  - `2b382fec8f09a5f1fcb7c43a921ced84852e7164` — Kilo geometry-availability classification
  - `618589de1d7c4b653a3b45e557f00f79b2297e33` — Kilo suboccipital/posterior-neck geometry and sourced records
  - `889e891d04dfbbe1deae400f1a7f1cadffc7aa44` — Bot2 Batch 1 sourced assets
  - `d71d99e27ee61f94e9fa2be88e17028477dc316f` — reconciliation, Batch 2 cricothyroid geometry, Batch 1/Batch 2 sourced records
  - `883ae4406a021cecc627d0a09814c046005b60e6` — handoff update with reconciled Batch 2 geometry
  - this commit — Batches 3/4/5/6 geometry, sourced records, BP3D investigation, mesh associations, reconciliation update, and this handoff
- Branch base: `2325f91fb061325f4045c9585b5c8b20b7cecf33` (`codex/m3-implementation`).
- Kilo branch `head-neck/kilo`: `d8cef4725a16ff875390cb29ca00f727773a5417` delivered the BP3D palate/pharynx bundle; `e0546172b8ac3de4f5b18ce84b2b5bc0f72129bf` records its resolution status.
- Push: none. Merge: none. No runtime, curriculum, lesson, UI, or owner status file was modified.
- Upstream integration checkouts were inspected read-only only.

## Scope and authoritative inputs

- Full muscular curriculum remains the Milestone 3 release scope under DR-006. The representative Head and Neck lesson is an engineering proof only; this handoff claims no production set B, lesson, target, or item denominator freeze.
- Working Head and Neck denominator: `docs/m3/inventory/head-neck-coverage.json` at Codex tip `2325f91fb061325f4045c9585b5c8b20b7cecf33`.
- Coverage reports `220` required rows, `107` integrated rows, and `113` explicit required incomplete IDs. The same file has `242` entries and `135` `incomplete` entries; `22` incomplete entries outside the required denominator are scope-review subdivisions and are recorded, not silently counted.
- Coverage basis commits: Bot1 inventory `ccb37ba79ec0380dda11ffcc79a2fcbe79d340b5`, amendment `e50df5e4afe88278a3ac25fddca162c4541d58dd`, FBX inventory `10db7d3f4788134c2a96e6149d48adbdbbb2a15e`.
- Terminology: FIPAT TA2 Viewer/Part 2 and FMA terms through EMBL-EBI OLS4; anatomy statements are field-level cited in the generated record JSON files.
- Pinned Z-Anatomy FBX: `37,343,180` bytes, SHA-256 `4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279`.
- `lucgrn3/anatomy-models` source GLB: `3,951,324` bytes, SHA-256 `1ac17b6d91a8396f402d55817d36fc164aee743ab3ebd00ba67d7ba81f0d4981`.
- BP3D 4.0 cache reused from `checkout/-bp3d-cache`; no 136 MB re-download and no duplicate extraction. Only small ontology tables were fetched to D.
- This is geometry evidence and sourced-record evidence, not approved identity inventory, runtime manifest, coverage claim, or production freeze.

## Reconciliation with Kilo

| Measure | Count |
|---|---:|
| Required incomplete rows | 113 |
| Kilo extractable candidates | 28 (24 required + 4 scope-review) |
| Kilo reported absent | 107 (89 required) |
| Kilo suboccipital delivered instances | 14 |
| Kilo BP3D palate/pharynx delivered instances | 7 |
| Bot2 Batch 1 instances | 22 |
| Bot2 Batch 2 instances | 2 |
| Bot2 Batch 3 instances | 4 |
| Bot2 Batch 4 instances | 6 |
| Bot2 Batch 5 instances | 18 |
| Bot2 Batch 6 instances | 4 |
| Kilo suboccipital / Batch 1 duplicate IDs | 2 (spinalis capitis left/right) |
| Kilo BP3D / Bot2 duplicate delivered IDs | 6 |
| BP3D mesh-verified required rows | 4 |
| Unique covered required IDs | 68 |
| Remaining required IDs | 45 |
| Remaining required Kilo candidates | 2 (transverse arytenoid left/right) |
| Remaining scope-review Kilo candidates | 4 (digastric heads) |
| Kilo-absent required IDs resolved by Bot2 | 46 |
| Kilo-absent required IDs still open | 43 |

`docs/m3/head-neck-geometry-reconciliation.json` and `docs/m3/M3-HEAD-NECK-GEOMETRY-RECONCILIATION.md` record exact sets. Kilo's BP3D bundle overlaps Batch 5 on levator veli palatini, tensor veli palatini, and salpingopharyngeus left/right; its `uvular-muscle:unpaired` node is not counted as a substitute for the required bilateral uvular IDs. No overlap is counted twice.

## Delivered geometry bundles

| Bundle | Targets | Bytes | SHA-256 | Triangles | Validation |
|---|---|---:|---|---:|---|
| `m3-head-neck-batch1.glb` | 22 pinned-Z-Anatomy IDs | 5,514,676 | `95635b3414b5f388dce4e38a5fb1874d04da0636f2cf1d69b75f137b676d4c7d` | 76,372 | PASS 19/19 |
| `m3-head-neck-batch2.glb` | cricothyroid left/right | 468,400 | `cfed42dee30f0bea30adc827163cb2ea94eeed291adfff0ad230915c97d779f7` | 6,480 | PASS 21/21 |
| `m3-head-neck-batch3.glb` | occipitofrontalis + LLSAN left/right | 1,248,588 | `bd64b285be52b175a55e5139e29764507b3f155ea35cbd20427337af6f7a6af3` | 17,296 | PASS 24/24 |
| `m3-head-neck-batch4.glb` | 3 extrinsic auricular muscles, bilateral | 39,864 | `24798b7b352f6b2ef5c1e5147332d731e4f806d27462ff7fb72de8d42ce438b8` | 2,068 | PASS 28/28 |
| `m3-head-neck-batch5.glb` | 9 tongue/palate/ear/neck muscles, bilateral | 764,804 | `898c1d59585920e1dd1f6d6089c528bfa0db58efc3a5bfa1afc8f02961977b91` | 46,588 | PASS 32/32 |
| `m3-head-neck-batch6.glb` | oblique arytenoid + thyroarytenoid, bilateral | 3,476,852 | `77f3183d5eb4c2dececcd9f1f204d6399ac3c6059edd7bb85c09d8a007331877` | 44,512 | PASS 22/22 |

Kilo's `bp3d-palate-pharynx.glb` is `5,213,028` bytes, SHA-256 `3b4ab5af07ab702dd5327fee07547303621fcfcc0ea5ec0f348a1279eecdefae`, with 7 sourced instances. It remains in Kilo's checkout and is referenced for deduplication only.

## Sources, licenses, and provenance

- Z-Anatomy `MuscularSystem100.fbx`: [PC-Version source](https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx); [license](https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/License.txt). CC BY-SA 4.0; credit Z-Anatomy by Lluís Vinent Juanico and contributors, with upstream BodyParts3D — Database Center for Life Science — CC BY-SA 2.1 Japan attribution.
- `lucgrn3/anatomy-models`: per-node upstream licenses retained. Modelled nodes are CC BY-SA 4.0; BodyParts3D nodes retain the CC BY-SA 2.1 Japan notice; Open Anatomy nodes retain the 3D Slicer License notice. The bundle CC BY-SA 4.0 does not overwrite those notices. Files: `public/assets/anatomy/muscular/LUCGRN3-CREDITS.md`, `LUCGRN3-LICENSE.txt`, `LUCGRN3-LICENSE-SLICER.txt`.
- BP3D 4.0: CC BY 4.0, `(c) The Database Center for Life Science`, doi:10.1093/nar/gkn613. Legacy OBJ header CC BY-SA 2.1 Japan text is retained for provenance and superseded by the 4.0 license notice at `public/assets/anatomy/muscular/BP3D4-LICENSE-NOTICE.md`.
- BP3D alignment reuses Kilo's method and scale: `SCALE = skelSize.y / (gmax[2] - gmin[2])`; `tx(x,y,z) = [(x-gcenter[0])*SCALE, (z-gcenter[2])*SCALE, -(y-gcenter[1])*SCALE]`; scale `0.002373622406`; skeleton `public/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb`.
- No synthetic mesh, mirrored substitute, arbitrary partition, paid dependency, or proprietary geometry was used.

## Sourced records

| File | Records | Unsupported fields |
|---|---:|---:|
| `docs/m3/inventory/head-neck-batch1-records.json` | 22 | 0 |
| `docs/m3/inventory/head-neck-batch2-records.json` | 2 | 0 |
| `docs/m3/inventory/head-neck-batch3-records.json` | 4 | 0 |
| `docs/m3/inventory/head-neck-batch4-records.json` | 6 | 0 |
| `docs/m3/inventory/head-neck-batch5-records.json` | 18 | 0 |
| `docs/m3/inventory/head-neck-batch6-records.json` | 4 | 0 |

Every record supplies location, origin, insertion, action, and innervation with field-level references and per-mesh geometry provenance. Builders are reproducible: `scripts/build-head-neck-batch{1,2,3,4,5,6}-records.mjs`.

Notable source decisions:

- Batch 2 merges the true oblique and straight parts of cricothyroid once per side; those nodes are not re-exported as separate muscles.
- Batch 3 occipitofrontalis contains only `Frontalis_muscle*` and `Occipitalis_muscle*` bellies. Epicranial aponeurosis (TA2 2059) and temporoparietalis (TA2 2058) are excluded. `Levator_nasolabialis*` is a verified TA2 2082 / TA98 A04.1.03.032 synonym for LLSAN.
- Batch 4 uses exact licensed whole-muscle nodes for the three extrinsic auricular muscles; the pinned Z-Anatomy FBX exposes only empty extrinsic/intrinsic auricular groups.
- Batch 5 uses semispinalis capitis TA2 2283 / FMA 22830, not the group TA2 2280 / FMA 22823. LVP direct Eustachian dilation, tensor tympani as the primary acoustic-reflex protector, uvular “retracts” wording, and salpingopharyngeus prevalence are recorded with caveats.
- Batch 6 uses BP3D whole-muscle concepts: oblique arytenoid TA2 2203 / FMA 46583 with side FMA 46585 (left) and 46584 (right); thyroarytenoid TA2 2199 / FMA 46588 with side FMA 46590 (left) and 46589 (right). TA2 2204 is the ary-epiglottic part, not the whole oblique muscle; TA2 2200/2201/2202 are thyroarytenoid parts, not the whole TA2 2199 target.

## BP3D unmatched investigation

`scripts/analyze-bp3d-unmatched.mjs` rechecked Kilo's 89 unmatched rows plus required rows outside that list against BP3D ontology tables (`isa_element_parts.txt`, `partof` relations, synonyms, hierarchy) and actual OBJ meshes. Evidence is in `docs/m3/inventory/bp3d-unmatched-analysis.json` and `docs/m3/M3-BOT2-BP3D-UNMATCHED-ANALYSIS.md`.

- Investigated: 89 Kilo rows plus extra required rows.
- BP3D mesh verified: 6 total; 4 newly resolvable required IDs.
- Already delivered elsewhere: 26; outside required denominator: 18; no ontology match: 43; ontology-only with no usable mesh: 0.
- Newly resolvable: oblique arytenoid left/right and thyroarytenoid left/right, published as Batch 6.
- Transverse arytenoid remains blocked: BP3D has only the unpaired midline FMA46582 / `FJ2809` node, which cannot satisfy the required bilateral identities.
- Oblique arytenoid source meshes cross the midline as expected anatomy; laterality is taken from the BP3D side-labelled concept and FMA side instance after integrity, head-placement, and skeleton-containment checks. No validator threshold was relaxed.
- Thyroarytenoid source elements for each side are merged into one selectable whole-muscle mesh. The earlier `requires-approval` disposition remains pending owner acknowledgement.

## Bot10-ready mesh associations

`docs/m3/inventory/head-neck-mesh-associations.json` and `docs/m3/M3-BOT2-HEAD-NECK-MESH-ASSOCIATIONS.md` contain `56` association entries across `6` Bot2 bundles, with `0` duplicate structure IDs and `0` duplicate association IDs. Generated by `scripts/build-head-neck-mesh-associations.mjs`.

Each entry carries structure ID, stable association ID, source mesh ID, GLB URL, byte count, GLB SHA-256, triangle count, laterality, runtime geometry SHA-256, classification, license, credit, and `owner: Bot10` / `lesson: head` / `geometry-ready-pending-owner-review`. Kilo delivered `spinalis-capitis:left/right` and six Batch 5 palate/pharynx overlaps; these duplicates are recorded in the reconciliation report and Bot10 must choose one candidate before registration. Kilo's unpaired uvular node is not counted as a substitute for the bilateral uvular IDs. No runtime decision is made in this handoff.

## Validation performed

Offline geometry validation:

- `node scripts/validate-head-neck-batch1.mjs` → PASS 19/19
- `node scripts/validate-head-neck-batch2.mjs` → PASS 21/21
- `node scripts/validate-head-neck-batch3.mjs` → PASS 24/24
- `node scripts/validate-head-neck-batch4.mjs` → PASS 28/28
- `node scripts/validate-head-neck-batch5.mjs` → PASS 32/32
- `node scripts/validate-head-neck-batch6.mjs` → PASS 22/22
- `npm run typecheck` → PASS
- `node scripts/reconcile-head-neck-geometry.mjs` → PASS, with exact deduplication and remaining-ID reports regenerated

Checks include source and GLB byte counts/hashes, text-evidence LF-normalization hashes, license presence, exported mesh names/counts, per-mesh triangles, finite positions, runtime geometry hashes, skeleton bounds containment, laterality handling for midline-crossing muscles, source-path consistency, accepted-M2 overlap `0`, and explicit no-synthetic/no-arbitrary-partition declarations.

Browser verification used an isolated Vite port because a stale server on the repository's default port 4173 was serving an unrelated checkout. Results are recorded after the final isolated run; no source file was changed to accommodate that stale process.

## Remaining 45 required IDs

- `35` blocked-source-search: auricular intrinsics, selected facial subdivisions, intrinsic tongue muscles, scalenus minimus, levator glandulae thyroideae, transversus nuchae, and ceratocricoid.
- `2` blocked-laterality: transverse arytenoid left/right (one unpaired midline BP3D node only).
- `8` blocked-head-split: medial pterygoid deep/superficial and sternocleidomastoid sternal/clavicular heads.
- The `4` remaining required Kilo candidates are the transverse arytenoid pair above; the `4` digastric head candidates are scope-review rows and deferred behind required targets.
- The `43` Kilo-absent required IDs remain open; absence from one dataset is not global unavailability.

## Explicit deficiencies and unresolved discrepancies

- The `22` scope-review entries outside the required denominator still need owner disposition.
- Thyroarytenoid registration needs owner acknowledgement of the prior `requires-approval` caveat, even though Batch 6 now supplies whole-muscle geometry.
- Orbicularis oris laterality remains inconsistent between the approved inventory and runtime convention.
- The triceps-heads narrative/JSON mismatch is outside the Head and Neck set but remains unresolved in owner records.
- Owner dashboard status conflict from older records remains unresolved.
- No M3 production set B, lesson, target, or item denominator freeze is claimed.
- No coverage completion or percentage claim is made.
- No runtime integration, lesson registration, coverage increase, push, or merge is claimed. Bot10 solely owns runtime and lesson registration.

## Intended integration use

Bot10 may treat the GLBs as extraction-ready candidate packs. Use each manifest's `nodeName` / association `sourceMeshId` as the selectable mesh name and source-node paths or OBJ hashes for provenance. The `colli`/`cervicis`, `Iliocostalis` naming anomaly, spinalis uncertainty, part merges, crossed-midline laterality decisions, and owner-gated composites require explicit reviewer acknowledgement before registration as canonical lesson targets.
