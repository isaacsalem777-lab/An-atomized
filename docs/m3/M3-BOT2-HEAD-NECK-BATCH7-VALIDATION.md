# Head/neck Batch 7 geometry validation

- Result: **PASS**
- GLB: `/assets/anatomy/muscular/m3-head-neck-batch7.glb`
- SHA-256: `395defe784c539e5d601f7939c07270972e544f5fa43259ff3a6decf43e7f014`
- Meshes: 2; triangles: 600
- Attachment interpretation: **pending independent review by SIX-SIDED-PRISM**

| Check | Result | Detail |
|---|---|---|
| glb bytes | PASS | 12212 vs 12212 |
| glb sha256 | PASS | 395defe784c539e5d601f7939c07270972e544f5fa43259ff3a6decf43e7f014 |
| source glb bytes | PASS | 3951324 vs 3951324 |
| source glb sha256 | PASS | 1ac17b6d91a8396f402d55817d36fc164aee743ab3ebd00ba67d7ba81f0d4981 |
| source index sha256 | PASS | 85f132824a342ca1bdf5db3a02b541754e0ceabe56dd354e4cfd3103f2f2ba19 |
| source credits sha256 | PASS | eae07727e53559ff4584bb10aa1955af78ebf11b8530edaaca21c28178a3116a |
| source license sha256 | PASS | b6cd04a069fb79cda74d9ff6939bc8fdd73fbdebd8172ce7a5d2ae120859cf69 |
| source license declaration | PASS | CC BY-SA 4.0 |
| license file | PASS | LUCGRN3-LICENSE.txt |
| credits file | PASS | LUCGRN3-BATCH7-CREDITS.md |
| source mapping sha256 in manifest | PASS | f1e3e07f8e1c8b9eeaa0391311f258b52b134162c932936fd304b3165abdaf4f |
| coverage sha256 in manifest | PASS | 76b6dbad63cd207ed00bf0654db0cd05904d42c8818cc83d1729057a06e10f90 |
| license file sha256 in manifest | PASS | b6cd04a069fb79cda74d9ff6939bc8fdd73fbdebd8172ce7a5d2ae120859cf69 |
| credits file sha256 in manifest | PASS | 4ea26589bace191edcff13c5a1ccfc0c6c8728df2db4a18fed1052a2ef356c35 |
| no accepted M2 source overlap | PASS | 0 overlaps |
| no duplicate delivered structure IDs | PASS | none |
| source GLB node triangles | PASS | none |
| source geometry hashes | PASS | none |
| exported mesh count | PASS | 2 vs 2 |
| transform documentation | PASS | scale/translation/axes verified |
| triangle total | PASS | 600 vs 600 |
| triangle counts per mesh | PASS | none |
| finite positions | PASS | 0 meshes |
| runtime geometry hashes | PASS | none |
| skeleton bounds containment | PASS | none |
| laterality by aligned centroid | PASS | none |
| required-target source provenance | PASS | none |
| registered attachment landmarks | PASS | none |
| attachment review handoff declared | PASS | pending-independent-review |
| manifest overlap field | PASS | 0 |
| manifest source declarations | PASS | syntheticSubstitute=false, authoredWholeSlipSource=true, arbitraryPartition=false, mirroredSubstitute=false |
| manifest source node count | PASS | 2 vs 2 |

## Registered endpoint measurements

| Structure | Rim (medial orbital rim candidate) | Brow (medial eyebrow candidate) |
|---|---|---|
| `anatomy:muscle:depressor-supercilii:left` | [0.025719227136245793,1.7932403002466473,0.19476356942738804] | [0.02946490897900528,1.833119719116776,0.21640024085839588] |
| `anatomy:muscle:depressor-supercilii:right` | [-0.02571486881268876,1.7932508247239247,0.19476488551923204] | [-0.029464994246761002,1.833119719116776,0.21640024085839588] |

This validates geometry extraction, licensing evidence, provenance, registered endpoint reproducibility, and deduplication only. It does not establish anatomical attachment correctness, approve lesson registration, runtime integration, or curriculum coverage. Independent attachment verification remains pending with SIX-SIDED-PRISM.
