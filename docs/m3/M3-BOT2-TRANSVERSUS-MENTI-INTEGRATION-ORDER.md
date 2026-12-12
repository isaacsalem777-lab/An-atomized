# HEPHESTUS (Bot2) — transversus menti technical inspection and conditional integration order

Status: **technical inspection only**. No runtime identity, lesson, curriculum, or coverage entry was registered by Bot2.

## Classification inherited from owner evidence

Bot2 did not re-adjudicate anatomy from the mesh. The classification is inherited from CYBERPSYCO ACOLYTE with AXIOM coordination (`WORKFORCE.md:82, 89–95`; decision commit `ee6b70c2892c34428d71a43f3941d2b173ac93e8`):

- Canonical proposed ID: `anatomy:muscle:transversus-menti:unpaired`
- Retired required IDs: `anatomy:muscle:transversus-menti:left`, `anatomy:muscle:transversus-menti:right`
- TA2 `2077`; canonical FMA `fma49080`; FMA `fma49083` (right) and `fma49084` (left) are source/migration notes only.
- Basis: one thin superficial continuous band between the two depressor anguli oris muscles across the chin; Weaver found it in 9/16 cadavers. The mesh is not split into two muscles.

## Delivered technical-inspection artifact

| Field | Value |
|---|---|
| GLB | `public/assets/anatomy/muscular/m3-head-neck-batch8.glb` |
| GLB SHA-256 | `0b0aeaebffb3f64b74a1479c81ba8e06b2015805fabeec7ef2e3d86f9767065f` |
| GLB bytes | `6384` |
| Manifest | `public/assets/anatomy/muscular/m3-head-neck-batch8.manifest.json` |
| Exported node | `transversus-menti--unpaired` |
| Source node | lucgrn3 `ta2-2077.m` / loader `ta2-2077m` |
| Source SHA-256 | `1ac17b6d91a8396f402d55817d36fc164aee743ab3ebd00ba67d7ba81f0d4981` |
| Source geometry SHA-256 | `24e18b3745315143fbe3d911d7f2d0c229cbfc00e606fa2123d242bb531153c5` |
| Runtime geometry SHA-256 | `8e48812e9c7482e51d02fad601e1f6aa73dd1197d55dc3c7f3467a7cd484cea7` |
| Triangles / vertices | 300 / 152 |
| Licence | CC BY-SA 4.0; `LUCGRN3-LICENSE.txt`, `LUCGRN3-BATCH8-CREDITS.md` |
| Validation | `docs/m3/head-neck-batch8-validation.json` |

Registered bounds: `[-0.03671586140990257, 1.5384745597839355, 0.1708023101091385]` to `[0.038714442402124405, 1.5511475801467896, 0.202816441655159]`. The node crosses `x=0`; registered centre X is `+0.0009992904961109161`. Left/right endpoint means are `[-0.03185431976561193, 1.5450894170337253, 0.17753246923287708]` and `[0.033419345884963314, 1.546912316922788, 0.1788334725079713]`.

Transform is the same documented uniform centre-scale registration used by Batch 7: scale `2.4143591570303786`, translation `[0, -2.0698017125784784, 0.0019636868138652635]`, no axis swap or rotation, baked into vertex positions. Full matrix and source/target centres are in the manifest.

## Conditional integration order for SOVERIGNSPUNISHMENT (Bot10)

1. **Inventory reconciliation first.** Replace the two transversus-menti rows with `anatomy:muscle:transversus-menti:unpaired`. Keep the retired IDs only as progress-migration aliases. Regenerate the coverage matrix and curriculum ID list from the reconciled inventory. At pinned `7b1228f` this is a net −1: denominator `219 → 218`, integrated required `176` unchanged, open `43 → 42`, scope-review rows outside denominator still `22` (source: WORKFORCE.md:94).
2. **Do not count the asset before registration.** The denominator correction alone is not an asset integration. Runtime playable targets remain unchanged until step 3.
3. **Register the one whole node.** Add a single mesh association for `transversus-menti--unpaired` to `/assets/anatomy/muscular/m3-head-neck-batch8.glb`. Do not register the retired left/right IDs and do not split, duplicate, or mirror the mesh.
4. **Attach sourced record and licence.** Use `docs/m3/inventory/head-neck-batch8-records.json`, retain the CC BY-SA 4.0 files, and keep the conditional status until review is complete.
5. **Validate statically.** Run the existing typecheck/build/muscular-asset checks, the head/neck verifier regenerated against the new inventory basis, and `node scripts/validate-head-neck-batch8.mjs`. Preserve prior QA evidence with separate output paths.
6. **Independent browser acceptance.** Under the recorded browser queue, confirm the single midline node highlights as one target, does not expose left/right halves, and does not break the singular Head and Neck lesson.
7. **Recompute coverage after acceptance only.** If step 6 passes, Bot10 recomputes integrated/open counts on the reconciled adopted 240-identity basis. Historical pre-adoption projection only: `177 / 218` integrated, `41` open, assuming no other concurrent inventory changes. If any step fails, leave the asset in technical-inspection status and report the discrepancy.

If a later owner decision rejects the unpaired classification, leave this GLB as technical inspection evidence only. Do not repurpose the continuous mesh as two half-muscles.

## Non-claims

- Bot2 made no runtime, lesson registry, curriculum, coverage, candidate checkout, push, merge, or purchase.
- No coverage percentage was increased by this batch.
- The asset is an authored whole-node anatomical model, not a cadaver-derived segmentation.
