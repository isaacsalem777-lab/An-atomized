# FIPAT muscular reference crosswalk

The [generated crosswalk](ta2-muscular-crosswalk.json) covers every printed terminology entry in the FIPAT Terminologia Anatomica 2.07 muscular chapter. A comparison of the numbered rows on PDF pages 53–80 against the published TA2Viewer hierarchy matched all 797 identifiers. The published sequence skips 2259. [FIPAT Part 2](https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf) · [TA2Viewer](https://ta2viewer.openanatomy.org/)

| Disposition | Reference entries |
| --- | ---: |
| System or general anatomy term | 41 |
| Region heading | 8 |
| Classification heading within a region | 47 |
| Associated fascia, sheath, bursa, attachment, or space | 316 |
| Explicit project cross-reference | 215 |
| Aggregate term requiring product scope review | 15 |
| Project name match requiring review | 35 |
| Unmapped entry requiring review | 120 |

The system and region dispositions follow the chapter hierarchy. Reviewed subheadings identify compartments and anatomical regions. The associated structures include entire identified fascia, bursa, and tendon-sheath subtrees, plus individually reviewed attachment, tissue, and space terms. A reviewed space leaves its muscle children in scope. For example, the superficial and deep perineal spaces retain their muscle descendants. Aggregate terms keep an open scope decision for cases such as rotator cuff, erector spinae, and the numbered hand series. [Reviewed FIPAT entries](TA2-MUSCULAR-REFERENCE-DECISIONS.json)

Explicit links come from the Head and Neck inventory, runtime ontology IDs, reviewed FIPAT citations, or the reviewed catalog assignments. The generator checks each reviewed assignment against the printed term or a published synonym. TA2 lists the catalog's clavicular and sternocostal parts of pectoralis major as heads under the same parent. All 370 registered identities in the public integration snapshot have explicit concept links. Sided identity evidence remains in the project inventory and FMA records. The report flags unresolved citations and duplicate term links. Name-only candidates require anatomical review. The explicit-link evidence records geometry status, field-level source availability, lesson assignment, and independent release QA. The report flags fields backed solely by Wikipedia for replacement. Registered geometry requires separately recorded rendering and selection verification on the release candidate.

The selectable-instance denominator remains open. Resolve the 120 unmapped terms, confirm or reject the 35 candidate links, review the 15 aggregates, and assign laterality and numbered instances before counting toward whole-body coverage. The 240-instance Head and Neck inventory remains a regional ledger.

Rebuild from the pinned TA2Viewer main script and the current runtime snapshot. The generator checks the input hash from this report and parses the published data without executing the downloaded script.

```sh
node scripts/snapshot-m3-coverage.mjs docs/m3/runtime-coverage.json
node scripts/snapshot-ta2-muscle-crosswalk.mjs <pinned-ta2viewer-main.js> [runtime-snapshot]
```

Pass a separate runtime snapshot to audit an integration candidate while preserving the baseline ledger. Keep candidate output separate until integration and verification.
