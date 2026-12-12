# Head/neck Batch 1 geometry validation

- Result: **PASS**
- GLB: `/assets/anatomy/muscular/m3-head-neck-batch1.glb`
- SHA-256: `95635b3414b5f388dce4e38a5fb1874d04da0636f2cf1d69b75f137b676d4c7d`
- Meshes: 22; triangles: 76372

| Check | Result | Detail |
|---|---|---|
| glb bytes | PASS | 5514676 vs 5514676 |
| glb sha256 | PASS | 95635b3414b5f388dce4e38a5fb1874d04da0636f2cf1d69b75f137b676d4c7d |
| source fbx bytes | PASS | 37343180 vs 37343180 |
| source fbx sha256 | PASS | 4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279 |
| license file | PASS | public\assets\anatomy\muscular\UPSTREAM-LICENSE.txt |
| index sha256 in manifest | PASS | 0e2d7bede26103b31336f0f8e1ff325c027315982d03be406ad1f15df6333115 |
| coverage sha256 in manifest | PASS | 76b6dbad63cd207ed00bf0654db0cd05904d42c8818cc83d1729057a06e10f90 |
| inventory sha256 in manifest | PASS | 43afce5d5ffee7f220e3ffecf139c5713412741410577157055a9738f029bc1d |
| no accepted M2 source overlap | PASS | 0 overlaps |
| exported mesh count | PASS | 22 vs 22 |
| triangle total | PASS | 76372 vs 76372 |
| triangle counts per mesh | PASS | none |
| finite positions | PASS | 0 non-finite |
| runtime geometry hashes | PASS | none |
| skeleton bounds containment | PASS | none |
| source-path/index consistency | PASS | none |
| laterality by aligned centroid | PASS | none |
| manifest overlap field | PASS | 0 |
| manifest synthetic declaration | PASS | false/false |

This validates geometry extraction and provenance only. It does not approve anatomy, lesson registration, runtime integration, or curriculum coverage.
