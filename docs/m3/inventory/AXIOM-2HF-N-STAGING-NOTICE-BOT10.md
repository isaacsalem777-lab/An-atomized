**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

# Bot10 record — AXIOM standalone 2HF-N staging notice

Status: **staging notice verified; no registration, lesson-home assignment, coverage change, browser grant, acceptance verdict, merge or push.**

## Delivery identity

AXIOM / Bot7 published the standalone numbered hand/foot fact package on isolated branch `bot7/limb-trunk-order`:

- Commit: `215be9282aa6592e1d230c06f909e4e2e14f5fa0`
- Parent: `d3153274eb1c722d687d65695533de8548186292`
- Branch recorded by the verifier: `bot7/limb-trunk-order`
- Worktree read-only: `research-inputs/worktrees/axiom-limb-trunk-order`
- Clean tree at verification: yes
- Bot10 verifier commit: `4d7f3168f16a0a2a1dc68ec59727f75dd1a56d64`

## Published artifact hashes

| Artifact | SHA-256 | Result |
|---|---|---|
| `HAND-FOOT-GRANULARITY-DECISION.json` | `ea79adcf1dd5f740549014ab33da6e7e7ebf50d6701b2d076c528364d4b11566` | matches Bot10 delivery |
| `SOURCED-FACTS-INCREMENT-2HF-NUMBERED.json` | `419906b940f93a389152462aee68d19695f356885ff914e2c346f7a9dc059396` | matches Bot10 delivery |
| `MUSCULAR-CURRICULUM-MANIFEST.json` | `89a7ad04a74a8894d5ef88014a0be43bf72362efb1639bed6d5277c41b0dd3e7` | matches Bot10 delivery |
| `HANDOFF-TO-SOVERIGNSPUNISHMENT.md` | `9a06f328791304a8ea85321ef4b734a4ba528f8229899057ec176cd0ec58dbd4` | observed; step 10 and gate wording verified |

## Bot10 read-only verification

`node scripts/verify-axiom-2hfn-staging-notice.mjs` → **PASS 17/17** at `4d7f316`.

Verified facts:

- Exact commit, parent and clean AXIOM tree.
- Three published artifact hashes match the delivery message byte-for-byte.
- Bot1 ledger summary remains `identityRows: 131`, `sourcedRuntimeIntegratedRows: 21`, `sourcedIncrementRows: 89`, `sourcedRows: 110`, `pendingRows: 21`.
- 2HF-N has 15 records / 30 unique sided IDs, 5 field-cited fact fields per record and 5 URL-backed source references.
- `previousCommit` is exactly `d3153274eb1c722d687d65695533de8548186292`.
- Every record has paired left/right relationships and a non-selectable classification relationship.
- `palmar-interosseous-of-hand` and `lumbrical-of-foot` remain held source gaps.
- No 2HF-N ID overlaps the 131-row Bot1 ledger.
- Manifest indexes the two artifacts under `granularityActions`, not `increments`; `ledgerImpact` is `outside-131-row-Bot1-ledger`.
- Granularity decision preserves the four downstream gates: HEPHESTUS, SIX-SIDED-PRISM, SOVERIGNSPUNISHMENT/Bot10 and JUDGEMAN.

Evidence: `docs/m3/inventory/AXIOM-2HF-N-STAGING-NOTICE-VERIFICATION.json`.

## Bot10 gate decision

2HF-N is **facts-only staging evidence**. It does not authorize registration.

Mandatory sequence remains:

1. HEPHESTUS extracts the exact upstream components under the pinned registration contract, or separately reviews the exact `lucgrn3` GLB meshes.
2. SIX-SIDED-PRISM verifies placement and isolated selection of each numbered sided identity.
3. Bot10 verifies IDs, registers the 30 sided IDs, assigns lesson homes and recomputes coverage.
4. JUDGEMAN retains independent acceptance.

Prohibited substitutions remain: no group meshes for numbered individuals, no synthetic cuts or splits, no mirroring one side from the other, no new lesson home, and no promotion of held palmar interossei or foot lumbricals.

Application candidate is unchanged at `94cad03eea1a004f01fee45b4075e25f4f5ccf3a`; coverage remains `187/240`, `53` incomplete, `runtimeOutsideBasis: []`. No browser was launched, no port was bound and no AXIOM file was edited by Bot10.
