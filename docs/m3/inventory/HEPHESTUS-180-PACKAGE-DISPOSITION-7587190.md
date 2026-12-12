**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

# HEPHESTUS 180-target package disposition at Bot10 candidate 7587190

Prepared in the 2026-11-27T12:14:36-08:00 autonomous window. Read-only reconciliation; no runtime, asset, curriculum, registry, coverage, browser, merge, push or `development` change.

## Package identity

HEPHESTUS / Bot2 worktree: `research-inputs/worktrees/m3-hn-bot2-new-sources`.

Supervisor pin: `3129ad225c0b0faedb1e3e2bf8da38fd37165ec3` raises unique candidate meshes from 176 to 180; it adds the four independently selectable biceps femoris head IDs. No new playable anatomy was accepted by that commit.

| Batch | Commit | Meshes | Triangles | GLB SHA-256 | Static validation |
|---|---|---:|---:|---|---|
| Trunk | `41acc028a959eb1dddf823ff658492a813b64848` | 34 | 288,502 | `3d2cf4758cc618d44d41e4219e8cdba26b86b8c04aed202803193b43bc425087` | PASS 25/25 |
| Arm | `644c85ad60ecdc7323a5945c35aa1f0717cecc3b` | 46 | 158,904 | `e4234d60c270900f46829b5637d3f823adedfc4f29a9ba88648dbb5fdca168f8` | PASS 25/25 |
| Leg | `bb597728daa870c96d3020a5ceb3d34c5e0e2aab` | 60 | 255,964 | `5e0d9257e825fbd49f6db251cd7736bfb9a9346826735591c2238c661b69c4d1` | PASS 25/25 |
| Hands | `adfeabcdac79ebfcbfa35e048199a134f8c0c519` | 14 | 9,788 | `9a9d84c38277e0642382d54f0efd185bfd1f69364e591819e931c6a0e881a62c` | PASS 25/25 |
| Feet | `adfeabcdac79ebfcbfa35e048199a134f8c0c519` | 18 | 29,768 | `3a9f60c5889ee30bf1f1a254a136111b5c491f009aaf0a6fa1352e0199f48d5e` | PASS 25/25 |
| Torso | `b665e347d1aa6a4358831867a05f6247e1b81af3` | 4 | 2,472 | `0e7f2e25b945cf769544d9582d0a0181586587a319b7e900815562032b51f137` | PASS 25/25 |
| Biceps heads | `3129ad225c0b0faedb1e3e2bf8da38fd37165ec3` | 4 | 19,468 | `a56bdf81f474b9ebafdaecb4040bfdf2a4b9041d1a25097340291d3759455fbd` | PASS 25/25 |

Arithmetic: `34 + 46 + 60 + 14 + 18 + 4 + 4 = 180` unique `structureId`/`assetId` pairs. All seven on-disk GLBs match manifest SHA-256. All seven manifests report `geometry-candidate-independent-review-pending` and `pending-independent-review`.

The four head IDs are distinct from the whole-muscle pair in `m3-leg-batch1`:

```text
anatomy:muscle:biceps-femoris:long:left   → m3-biceps-femoris-heads-batch1:biceps-femoris--long--left
anatomy:muscle:biceps-femoris:short:left  → m3-biceps-femoris-heads-batch1:biceps-femoris--short--left
anatomy:muscle:biceps-femoris:long:right  → m3-biceps-femoris-heads-batch1:biceps-femoris--long--right
anatomy:muscle:biceps-femoris:short:right → m3-biceps-femoris-heads-batch1:biceps-femoris--short--right
```

Whole-muscle `anatomy:muscle:biceps-femoris:left/right` remains a separate leg identity; it must not be relabelled as a head.

Two later Bot2 commits are outside the 176→180 sequence and remain identity-gated: pyramidalis (`b0f528a2e52271e3afc55313613a9228b2be2ae7`, laterality decision) and levator ani (`cef19f083dd3350bf4459bd09bae6daed69c44cc`, identity decision). They are not folded into the 180 count.

## Gate reconciliation

- **Static geometry:** 180/180 PASS, but validation explicitly disclaims anatomical attachment, nomenclature acceptance, lesson registration, runtime integration and coverage.
- **Bot4 / SIX-SIDED-PRISM placement:** reports `435180d7`, `da269668` and `6cfd148f` return `hold` for 180/180; evidence is AABB/proxy/proximity, not true surface contact proof. No owner-authored per-ID placement/selection verdict exists.
- **AXIOM facts:** published for 180/180 across increments `697a6bd`, `7b6954a`, `5f21bb4`, `323e263`, `2aef496`, `b464b6b`; all remain `sourced-pending-runtime-registration` with `lessonEligible: false`. Facts-ready flags are true for 78 arm/hands/feet IDs and false for 102 trunk/leg/torso/head IDs, including all three staged trunk pairs. The candidate ledger itself has no `factsReadyForStaging: true` row.
- **Bot8 independent selection:** static whole-vs-head contract only; `--catalog` mode fails because the four biceps head runtime identities are absent. No browser acceptance.
- **Bot9 performance:** automated budget comparison only, not acceptance.
- **Bot10:** only staging is `bot10/trunk-batch1-first-increment@ae1a24e59a9f20e4d8b72afeb8693a7715016736`, status `prepared-staging-only-both-gates-pending`, six sided IDs, `runtimeIdentityIds: []`, `stagedIdsPresentInSnapshot: []`, coverage `187/240`, 53 incomplete.

## Disposition

**No batch from the 180-target package is eligible for incremental runtime registration at this checkpoint.** Zero identity additions, zero denominator change, zero lesson targeting and zero answer-key edits are made. Bot10 will stage only after both the durable AXIOM staging-readiness gate and the Bot4 per-ID placement/selection/browser gate are satisfied by their owners, then reconcile the basis explicitly.

Local build evidence for the exact product basis is recorded in `READINESS-CONSOLIDATION-7587190-BUILD.json` and does not change this disposition.
