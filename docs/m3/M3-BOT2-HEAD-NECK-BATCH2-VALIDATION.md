# Head/neck Batch 2 geometry validation

- Result: **PASS**
- GLB: `/assets/anatomy/muscular/m3-head-neck-batch2.glb`
- SHA-256: `cfed42dee30f0bea30adc827163cb2ea94eeed291adfff0ad230915c97d779f7`
- Meshes: 2; triangles: 6480

| Check | Result | Detail |
|---|---|---|
| glb bytes | PASS | 468400 vs 468400 |
| glb sha256 | PASS | cfed42dee30f0bea30adc827163cb2ea94eeed291adfff0ad230915c97d779f7 |
| source fbx bytes | PASS | 37343180 vs 37343180 |
| source fbx sha256 | PASS | 4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279 |
| license file | PASS | public\assets\anatomy\muscular\UPSTREAM-LICENSE.txt |
| availability sha256 in manifest | PASS | 5e916ee293b052457554ff2dd11f8a1afbc3b273f15aebc5524247dca4672bd8 |
| inventory sha256 in manifest | PASS | 6fbd079b0e36c0dc051d33e8d11c4dc5561b941380005e16bd1bbd48fdbf1f7c |
| coverage sha256 in manifest | PASS | 2d042cb8004e065134dfc576c4b19e8657d9ac2b8dadce912c3eb35733aa4eb8 |
| no accepted M2 source overlap | PASS | 0 overlaps |
| no duplicate delivered structure IDs | PASS | none |
| exported mesh count | PASS | 2 vs 2 |
| triangle total | PASS | 6480 vs 6480 |
| triangle counts per mesh | PASS | none |
| finite positions | PASS | 0 meshes |
| runtime geometry hashes | PASS | none |
| skeleton bounds containment | PASS | none |
| laterality by aligned centroid | PASS | none |
| required-target source provenance | PASS | none |
| manifest overlap field | PASS | 0 |
| manifest synthetic declaration | PASS | false/false |
| declared true-part merge | PASS | oblique part + straight part = whole cricothyroid, per TA/FMA |

This validates geometry extraction, provenance, and deduplication only. It does not approve anatomy, lesson registration, runtime integration, or curriculum coverage.
