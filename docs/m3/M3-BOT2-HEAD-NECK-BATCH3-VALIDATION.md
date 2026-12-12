# Head/neck Batch 3 geometry validation

- Result: **PASS**
- GLB: `/assets/anatomy/muscular/m3-head-neck-batch3.glb`
- SHA-256: `bd64b285be52b175a55e5139e29764507b3f155ea35cbd20427337af6f7a6af3`
- Meshes: 4; triangles: 17296

| Check | Result | Detail |
|---|---|---|
| glb bytes | PASS | 1248588 vs 1248588 |
| glb sha256 | PASS | bd64b285be52b175a55e5139e29764507b3f155ea35cbd20427337af6f7a6af3 |
| source fbx bytes | PASS | 37343180 vs 37343180 |
| source fbx sha256 | PASS | 4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279 |
| license file | PASS | public\assets\anatomy\muscular\UPSTREAM-LICENSE.txt |
| source mapping sha256 in manifest | PASS | 8b17a16b640614e615bf4dff032a128561b7778c73b5bbf5a15c6abc6379d695 |
| availability sha256 in manifest | PASS | c3d0efa12f3e08de1b0e86a26fec030bce3ec7177839290252eb9a20a1cdea79 |
| inventory sha256 in manifest | PASS | 43afce5d5ffee7f220e3ffecf139c5713412741410577157055a9738f029bc1d |
| coverage sha256 in manifest | PASS | 76b6dbad63cd207ed00bf0654db0cd05904d42c8818cc83d1729057a06e10f90 |
| no accepted M2 source overlap | PASS | 0 overlaps |
| no duplicate delivered structure IDs | PASS | none |
| exported mesh count | PASS | 4 vs 4 |
| triangle total | PASS | 17296 vs 17296 |
| triangle counts per mesh | PASS | none |
| finite positions | PASS | 0 meshes |
| runtime geometry hashes | PASS | none |
| skeleton bounds containment | PASS | none |
| laterality by aligned centroid | PASS | none |
| required-target source provenance | PASS | none |
| manifest overlap field | PASS | 0 |
| manifest synthetic declaration | PASS | false/false |
| declared whole-muscle part merge | PASS | frontalis + occipitalis = whole occipitofrontalis muscle bellies |
| declared excluded epicranius parts | PASS | epicranial aponeurosis (TA2 2059, epicranius aponeurosis) and temporoparietalis (TA2 2058, epicranius sibling) excluded from the occipitofrontalis target |
| declared terminology alias | PASS | levator nasolabialis -> levator labii superioris alaeque nasi |

This validates geometry extraction, provenance, and deduplication only. It does not approve anatomy, lesson registration, runtime integration, or curriculum coverage.
