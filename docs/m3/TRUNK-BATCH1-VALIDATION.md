# Trunk Batch 1 geometry validation

- Result: **PASS**
- GLB: `/assets/anatomy/muscular/m3-trunk-batch1.glb`
- SHA-256: `3d2cf4758cc618d44d41e4219e8cdba26b86b8c04aed202803193b43bc425087`
- Meshes: 34; triangles: 288502
- Status: **geometry candidate; independent anatomy/placement/selection gates pending**

| Check | Result | Detail |
|---|---|---|
| glb bytes | PASS | 20796532 vs 20796532 |
| glb sha256 | PASS | 3d2cf4758cc618d44d41e4219e8cdba26b86b8c04aed202803193b43bc425087 |
| source fbx bytes | PASS | 37343180 vs 37343180 |
| source fbx sha256 | PASS | 4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279 |
| source license sha256 | PASS | af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693 |
| license file | PASS | UPSTREAM-LICENSE.txt |
| source mapping sha256 in manifest | PASS | b88cfd167f747e8038797e126e120138b09e5bc930770661e74ee4ba9f2356cb |
| coverage sha256 in manifest | PASS | 9b4ff718374f70829f488238d4657d6d2670714548f73a8b7a0cd57a288a644c |
| evidence commit | PASS | 81e3394e3a4d8936f9f4f00ec3788b80c3789d1a |
| no accepted M2 source overlap | PASS | 0 overlaps |
| no duplicate delivered structure IDs | PASS | none |
| source FBX node triangles | PASS | none |
| source geometry hashes | PASS | none |
| exported mesh count | PASS | 34 vs 34 |
| transform documentation | PASS | scale/translation/axes verified |
| triangle total | PASS | 288502 vs 288502 |
| triangle counts per mesh | PASS | none |
| finite positions | PASS | 0 meshes |
| runtime geometry hashes | PASS | none |
| skeleton bounds containment | PASS | none |
| laterality by aligned centroid | PASS | none |
| required-target source provenance | PASS | none |
| review gates declared | PASS | pending-independent-review |
| manifest overlap field | PASS | 0 |
| manifest source declarations | PASS | syntheticSubstitute=false, authoredWholeNodeSource=true, arbitraryPartition=false, mirroredSubstitute=false |

- This validates geometry extraction, licensing evidence, provenance, transform reproducibility, deduplication, and side checks only.
- It does not establish anatomical attachment correctness, nomenclature acceptance, lesson registration, runtime integration, or curriculum coverage.
- Independent anatomy/placement/selection verification remains pending with SIX-SIDED-PRISM and integration remains gated by SOVERIGNSPUNISHMENT (Bot10).
