# Bot10 disposition of the 22 head/neck named subdivisions

Status: **runtime integration implemented; independent Bot4/JUDGEMAN acceptance pending**. Frozen decision basis: consolidated checkpoint `317d53431f383d445e4771426fa6bf768bfeb3c2`, isolated branch `bot10/anatomical-completeness-final`. Implementation basis: `bot10/batch9-runtime-integration` from integration `6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd`; HEPHESTUS geometry `587f324a9abd315bdc5e648c4e3f47fd3336d8d1` (Batch 7/8) and `e46a5d11913401e162bda37d7a3bc69b2cb95a69` (Batch 9). No browser acceptance claim, development merge or push was made.

## Denominator derivation

The denominator is derived from anatomy and curriculum scope, not chosen between two published numbers.

| Step | Identities | Integrated | Unresolved / open | Playable | Basis |
|---|---:|---:|---:|---:|---|
| Candidate `317d534…` | 219 | 176 | 43 | 176 | `docs/m3/inventory/head-neck-coverage.json`, `src/data/headNeckCurriculum.ts:75` |
| Transversus menti reconciliation | 218 | 176 | 42 | 176 | One continuous midline band (`TA2 2077`, `FMA:49080`); Bot1.2 `ee6b70c`, Weaver 1978 PMID 622414, Sripanidkulchai 2013. `:left`/`:right` retired to progress aliases. |
| 22 individually reviewed named subdivisions | **240** | **176** | **64** | **176** | All 22 are recognized TA98/TA2/FMA named subdivisions; at this decision stage missing geometry kept them unresolved and non-playable. |
| HEPHESTUS Batch 7/8/9 runtime registration | **240** | **187** | **53** | **187** | 11 geometry-backed identities registered: depressor supercilii L/R, transversus menti (unpaired), and eight occipitofrontalis/digastric bellies. 14 named subdivisions remain unresolved. |

Arithmetic: `219 − 1 + 22 = 240`; unresolved `43 − 1 + 22 = 64`. `218` is the correct intermediate after the transversus menti correction alone; `240` is the comprehensive curriculum denominator once the 22 legitimate named subdivisions are counted. The choice is not arbitrary: the existing 219 already counts 16 named subdivisions as required identities (lateral pterygoid superior/inferior, medial pterygoid deep/superficial, sternocleidomastoid sternal/clavicular, masseter superficial/deep, orbicularis oculi orbital/palpebral — all bilateral). Excluding 22 further TA2/FMA-named subdivisions while counting those 16 has no defensible anatomical criterion.

This is a **curriculum inventory denominator**, not a completeness claim. The decision-stage `176/240` became `187/240` after 11 HEPHESTUS-backed identities were registered; `53` remain openly unresolved and playable targets are `187`. No missing mesh is declared complete and no parent mesh is promoted to a child identity without its own authored node.

## Distinct from the 8 already-counted named subdivisions

The eight open named subdivisions already inside the 219 denominator are `medial-pterygoid:deep|superficial:left|right` and `sternocleidomastoid:sternal|clavicular:left|right` (`docs/m3/inventory/head-neck-unresolved.md:47–54`; `src/data/headNeckCurriculum.ts:285–292`). None of the 22 below duplicates those IDs. The candidate already enumerates all 22 as `designation="scope-review"` rows outside the denominator (`scripts/snapshot-head-neck-coverage.mjs:49–60`); promotion changes only the curriculum disposition and regenerates counts.

## Per-entry decisions

Legend — **Legitimacy**: `TA98/TA2/FMA` = recognized in all three; `TA2/FMA` = recognized in TA2 and FMA with TA98 crosswalk. **Geometry**: `Batch 9 node` = HEPHESTUS exact authored node in `m3-head-neck-batch9.glb`; `PSC-n` = only parent/aggregate pinned source candidates (`n` nodes), zero registered child meshes; `ABS` = no independently labelled pinned source node in the decision stage. **Runtime**: the 8 Batch 9 bellies are registered as selectable subdivisions with lesson geometry bindings; the other 14 remain `not registered`, `not selectable`, `not playable`. All 11 new identities await independent anatomical/placement/selection acceptance. **Curriculum**: all 22 are `included` in the singular `head-neck-identification` lesson; 8 are now playable and 14 remain unresolved.

| Canonical ID | Legitimacy / identifiers | Parent & subdivision | Laterality | Geometry | Notes |
|---|---|---|---|---|---|
| `anatomy:muscle:orbicularis-oculi:ciliary:left` | Recognized but a **fasciculus/bundle**: TA98 A04.1.03.015, TA2 2068 (T3), FMA 59419 preferred, sided FMA 59422 (L); muscle of Riolan | Immediate parent corrected to `orbicularis-oculi:palpebral:left` (TA2 2067); ciliary | left | PSC-4 | Not an independent belly or separately innervated muscle; do not model as such. TA `fasciculus` vs FMA `pars` discrepancy recorded. |
| `anatomy:muscle:orbicularis-oculi:ciliary:right` | Same; sided FMA 59421 (R) | `orbicularis-oculi:palpebral:right`; ciliary | right | PSC-4 | Same caveat. |
| `anatomy:muscle:orbicularis-oculi:deep-palpebral:left` | Recognized: TA98 A04.1.03.016, TA2 2069 (T3), FMA 59420; sided FMA 59424 (L);Horner/lacrimal part | `orbicularis-oculi:palpebral:left`; deep-palpebral | left | PSC-4 | TA2 endnote 298: Horner's muscle is a part of orbicularis oculi. T3 sub-part, not a peer of the orbital part. |
| `anatomy:muscle:orbicularis-oculi:deep-palpebral:right` | Same; sided FMA 59423 (R) | `orbicularis-oculi:palpebral:right`; deep-palpebral | right | PSC-4 | Same caveat. |
| `anatomy:muscle:orbicularis-oris:marginal:unpaired` | Recognized: TA98 A04.1.03.024, TA2 2074 (T2), FMA 276073 | `orbicularis-oris:unpaired`; marginal | unpaired | PSC-2 | Concentric part of the single midline sphincter, not a left/right half. TA2 endnote 301. |
| `anatomy:muscle:orbicularis-oris:labial:unpaired` | Recognized: TA98 A04.1.03.025, TA2 2075 (T2), FMA 323230 | `orbicularis-oris:unpaired`; labial | unpaired | PSC-2 | Do **not** silently equate TA2 labial part with FMA "peripheral part" (`276067`); TA98 crosswalk points to FMA zone terms. |
| `anatomy:muscle:nasalis:transverse:left` | Recognized: TA98 A04.1.03.010, TA2 2063 (T2); sided FMA 55613 (L) | `nasalis:left`; transverse | left | PSC-2 | TA2 endnote 297 restores BNA `pars transversa`. |
| `anatomy:muscle:nasalis:transverse:right` | Same; sided FMA 55612 (R) | `nasalis:right`; transverse | right | PSC-2 | `compressor naris` is an alias, not a separate muscle. |
| `anatomy:muscle:nasalis:alar:left` | Recognized: TA98 A04.1.03.011, TA2 2064 (T2); sided FMA 55615 (L) | `nasalis:left`; alar | left | PSC-2 | `dilatator naris` alias. |
| `anatomy:muscle:nasalis:alar:right` | Same; sided FMA 55614 (R) | `nasalis:right`; alar | right | PSC-2 | — |
| `anatomy:muscle:occipitofrontalis:frontal:left` | Recognized: TA98 A04.1.03.004, TA2 2056 (T2); FMA 46757, sided 46760 (L) | `occipitofrontalis:left`; frontal | left | Batch 9 node `ta2-2056.l` | Registered child, pending acceptance. Both bellies are CN VII (frontal/temporal branches); minor 2016 claim of "two muscles" is not consensus. |
| `anatomy:muscle:occipitofrontalis:frontal:right` | Same; sided FMA 46759 (R) | `occipitofrontalis:right`; frontal | right | Batch 9 node `ta2-2056.r` | Registered child, pending acceptance. |
| `anatomy:muscle:occipitofrontalis:occipital:left` | Recognized: TA98 A04.1.03.005, TA2 2057 (T2); FMA 46758, sided 46762 (L) | `occipitofrontalis:left`; occipital | left | Batch 9 node `ta2-2057.l` | Registered child, pending acceptance. Motor supply is posterior auricular branch of CN VII, **not** C2; greater occipital nerve is sensory only. |
| `anatomy:muscle:occipitofrontalis:occipital:right` | Same; sided FMA 46761 (R) | `occipitofrontalis:right`; occipital | right | Batch 9 node `ta2-2057.r` | Registered child, pending acceptance. |
| `anatomy:muscle:digastric:anterior:left` | Recognized and distinct: TA98 A04.2.03.003, TA2 2161 (T2); FMA 46302, sided 46305 (L) | `digastric:left`; anterior | left | Batch 9 node `ta2-2161.l` | Registered child, pending placement acceptance. 1st arch, mylohyoid nerve V3; distinct from posterior belly but not a fourth independent muscle. Intermediate tendon TA2 2162 is a tendon, not a belly identity. |
| `anatomy:muscle:digastric:anterior:right` | Same; sided FMA 46304 (R) | `digastric:right`; anterior | right | Batch 9 node `ta2-2161.r` | Registered child, pending placement acceptance. |
| `anatomy:muscle:digastric:posterior:left` | Recognized: TA98 A04.2.03.004, TA2 2163 (T2); FMA 46303, sided 46307 (L) | `digastric:left`; posterior | left | Batch 9 node `ta2-2163.l` | Registered child, pending placement acceptance. 2nd arch, facial nerve VII. TA2 2162 is the intermediate tendon, not this belly. |
| `anatomy:muscle:digastric:posterior:right` | Same; sided FMA 46306 (R) | `digastric:right`; posterior | right | Batch 9 node `ta2-2163.r` | Registered child, pending placement acceptance. |
| `anatomy:muscle:omohyoid:superior:left` | Recognized: TA98 A04.2.04.004, TA2 2170 (T2); FMA 46340, sided 46343 (L) | `omohyoid:left`; superior | left | PSC-2 | Intermediate tendon TA2 2171 is named but is not a belly identity; both bellies ansa cervicalis C1–C3. |
| `anatomy:muscle:omohyoid:superior:right` | Same; sided FMA 46342 (R) | `omohyoid:right`; superior | right | PSC-2 | — |
| `anatomy:muscle:omohyoid:inferior:left` | Recognized: TA98 A04.2.04.005, TA2 2172 (T2); FMA 46341, sided 46345 (L) | `omohyoid:left`; inferior | left | PSC-2 | Bellies may be doubled or absent as variants; that does not remove the named identity. |
| `anatomy:muscle:omohyoid:inferior:right` | Same; sided FMA 46344 (R) | `omohyoid:right`; inferior | right | PSC-2 | — |

Every row was checked individually. **No row is rejected on legitimacy or laterality grounds.** An absent labelled source mesh affects only registration/selectability; it does not change anatomical membership in TA98/TA2/FMA.

## HEPHESTUS runtime registration record

`bot10/batch9-runtime-integration` registers 11 HEPHESTUS-backed identities without altering the 240-row denominator:

- Batch 7 `m3-head-neck-batch7.glb` SHA-256 `395defe784c539e5d601f7939c07270972e544f5fa43259ff3a6decf43e7f014`: depressor supercilii L/R (2 exact nodes, 600 triangles).
- Batch 8 `m3-head-neck-batch8.glb` SHA-256 `0b0aeaebffb3f64b74a1479c81ba8e06b2015805fabeec7ef2e3d86f9767065f`: transversus menti unpaired (1 exact node, 300 triangles). Retired `:left`/`:right` IDs remain migration aliases only.
- Batch 9 `m3-head-neck-batch9.glb` SHA-256 `9c0ee70d86eea6c7eb4aedeb32a34ed99d77e72d7589b4ecb3f251a7622da16e`: eight occipitofrontalis/digastric bellies (8 exact nodes, 5904 triangles). Each child has its own `group:subdivision:side` ID, same-side parent link, authored mesh node and `selectable-head` profile; the whole-parent muscles remain separately selectable.

The Batch 9 FMA crosswalk from CYBERPSYCO ACOLYTE `a1210ce` is retained alongside the curriculum scope IDs: frontal `fma318358/318362/318360`, occipital `fma318364/318368/318366`, anterior digastric `fma46302/46305/46304`, posterior digastric `fma46303/46307/46306`. Runtime registration does not settle the narrative/JSON discrepancy for the posterior digastric TA2 value; the intermediate tendon TA2 `2162` is explicitly not a belly. The measured frontal-belly medial crossing (`0.0000644703468424268`) is review evidence only; no mesh partition or correction was applied.

## Parent-hierarchy correction

Bot7's `head-neck-identity-reconciliation-7b1228f.json` assigns the four eyelid rows to the whole-muscle parents `orbicularis-oculi:left|right`. TA2 2068 and 2069 are T3 sub-parts of the **palpebral part** (TA2 2067), and `anatomy:muscle:orbicularis-oculi:palpebral:left|right` are already integrated runtime identities in the candidate. This batch therefore records the immediate named parent as `orbicularis-oculi:palpebral:<side>` in both `SCOPE_STRUCTURE_METADATA` and the regenerated coverage snapshot. The other 18 parent assignments are unchanged and are anatomically direct.

## Conflicts and residual limitations carried forward

- Bot7/AXIOM `e74940d` said "no scope row is promoted"; `c226e3a`/`7b1228f` reverses that. This batch follows the later, individually evidenced disposition, subject to ONE ABOVE ALL's decision (`WORKFORCE.md:141`).
- Bot1.2 `head-neck-decisions.md:9` requires disposition before a final denominator can be claimed; OD-04 keeps digastric/omohyoid bellies as educational information. Promoting them as **curriculum-only unresolved targets** is consistent with OD-04: no selectable child identity or duplicate mesh binding is created.
- Nasalis, digastric and omohyoid rows carry no side-specific FMA identifiers in the Bot7 ledger (`fmaBasis: "not verified; TA2/inventory reference only"`). The sided FMA IDs listed above were independently verified from OLS4 in this review. The ledger's generic laterality basis is inherited, not new primary research.
- Ciliary part is a fibre bundle in TA and a "part" in FMA; orbicularis oris parts are concentric and densely interdigitating. Both remain named curricular subdivisions, but neither justifies a claim of discrete dissectible muscle or separate innervation.

## Static evidence for this staged batch

Decision-stage evidence at `bot10/anatomical-completeness-final`: typecheck 0, batch7 32/32, batch8 37/37, muscular assets 0, coverage gate `176/240` with 64 open, verifier 67/67, `runtimeOutsideBasis:0`, playable targets 176.

Implementation evidence at `bot10/batch9-runtime-integration`: typecheck 0, build 0, `validate:muscular-assets` 0, batch7 32/32, batch8 37/37, batch9 30/30, coverage gate `187/240` with 53 open, verifier 76/76, `runtimeOutsideBasis:0`, playable targets 187, `currentRuntimeCount` 131, `registeredIdentityCount` 258, `uniqueMeshNodes` 250. No mesh was partitioned, mirrored or synthesized; no browser acceptance, development merge or push was performed.

Sources: FIPAT TA2 Part 2 (`https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf`) incl. endnotes 297, 298, 301, 311; IFAA TA98 entity pages; FMA via EBI OLS4; Standring Gray's Anatomy 42nd ed. pp. 581–582; D'Andrea & Barbaix 2006 PMID 16547604; occipital-belly innervation PMID 25772517; upper-lid histology PMC1571450.
