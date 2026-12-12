# Authoritative development foundation designation

Prepared: 2026-11-25  
Role: Bot10, Chief Integration Architect  
Authority: mandatory product-director directive; shared-preview baseline designation by Isaac.  
Status: **Gate 0 foundation approved by Bot6; not final M2 acceptance and not permission to merge or push**.

Codex's latest implementation is the **sole authoritative development foundation**. No agent may continue application
development against obsolete branches or treat previous architecture as authoritative. Previous role branches are
historical contribution repositories only.

## 1. Exact foundation SHA

```text
Actual Codex worktree: research-inputs/worktrees/an-atomized-p0\An-Atomized
Branch:                codex/an-atomized-p0
HEAD:                  e03d321fff2f3ee2d2e0d6ee6566c6539b008556
Parent:                0b8dd332698f3e6928eadbaf35ab65c2f9484221
Subject:               Checkpoint Codex title and skeletal challenge polish
```

The integration checkout `integration/bot10-visual-overhaul` at
`research-inputs/worktrees/bot10-integration` was also observed at `e03d321` after
the shared-preview baseline designation. Its 33 untracked entries are Bot10 handoff/review documents and are preserved;
none is a product file.

Future assigned implementation must start its own task branch from `e03d321` or a later explicitly approved integration
commit. Read-only reviews may inspect the integration checkout. Old branches and uncommitted work must remain untouched.

## 2. Phase 1 — foundation preservation survey

The first read-only re-inspection of the actual Codex worktree returned:

```text
branch:   codex/an-atomized-p0
HEAD:     e03d321fff2f3ee2d2e0d6ee6566c6539b008556
status:   clean (no modified, staged, or untracked entries)
diff:     empty
cached:   empty
```

Later read-only checks during fresh Bot6 verification observed three untracked QA artifacts in the Codex worktree:
`playwright.bot6foundation.config.ts`, `playwright.bot6targeted.config.ts`, and `tests/bot6-codex-targeted.temp.spec.ts`.
They are not product source, are not part of the checkpoint, and were left untouched.

### Committed product files at the checkpoint

`git show --name-status HEAD` contains exactly these 9 paths:

| Status | Path |
|---|---|
| `M` | `public/assets/visual/ASSET_MANIFEST.md` |
| `A` | `public/assets/visual/title-skull.webp` |
| `M` | `src/App.tsx` |
| `M` | `src/components/ChapterGrid.tsx` |
| `M` | `src/components/SkullChallenge.tsx` |
| `M` | `src/data/skeletalLessons.ts` |
| `M` | `src/styles.css` |
| `M` | `tests/skeletal-regions.spec.ts` |
| `M` | `tests/ui-audit.spec.ts` |

### Modified files

None.

### Staged files

None after the authorized checkpoint.

### Untracked files

None in the committed foundation. The temporary `playwright.bot6verify.config.ts` QA artifact was excluded and is
absent. Later Bot6 QA left three untracked QA artifacts: `playwright.bot6foundation.config.ts`,
`playwright.bot6targeted.config.ts`, and `tests/bot6-codex-targeted.temp.spec.ts`. They are not product files and are
excluded from all checkpoints and product commits. `test-results/**`, `dist/**`, and `node_modules/**` are ignored runtime
artifacts and are not product files.

### Checkpoint authorization

The exact checkpoint proposal is `docs/integration/CHECKPOINT-PROPOSAL.md`. The product director authorized the exact
commit; the delegated Codex owner executed it. Bot10 did not stage or commit. No Codex change was discarded, and no
further modification of the protected worktree is authorized by this record.

## 3. Phase 2 — verification state

Bot6 classified all 37 failures from the prior 45 passed / 37 failed run against the same file contents now committed at
`e03d321`. Full enumeration is in `docs/integration/BOT6-FAILURE-CLASSIFICATION.md`.

| Category | Count |
|---|---:|
| Obsolete navigation or selector expectation | 19 |
| Intentionally superseded product behavior | 7 |
| Genuine functional regression | 0 |
| Environmental or infrastructure failure | 0 |
| Unresolved failure requiring investigation | 11 |
| **Total** | **37** |

Because there are **zero genuine functional regressions**, no foundation defect has been assigned to an isolated owner
worktree for repair. The 11 unresolved items are progress contract-coverage failures requiring a product/integration
decision or module-level evidence; they are not proven functional regressions.

Bot6 issued Gate 0 `APPROVE` for exact `e03d321` in `docs/integration/M2-BASELINE-VERDICT-CODEX.md`. It accepts the 19
obsolete and 7 superseded classifications, confirms 0 genuine regressions and 0 environmental failures, and holds the
11 unresolved progress contract-coverage items open as post-baseline work. This is foundation approval only, not final
M2 acceptance.

## 4. Phase 3 — workforce unification state

Bot5 coordination is recorded in `docs/integration/BOT5-FOUNDATION-COORDINATION.md`. It ratifies `e03d321` as the exact
shared workforce foundation, proposes isolated worktree/branch names, and freezes the contract set as planning inputs.
After Bot6 Gate 0 `APPROVE`, isolated role worktrees were assigned from `e03d321`; exact paths, branches, HEADs, and
preserved dirty states are in `docs/integration/WORKTREE-ASSIGNMENTS.md`. Worktree assignment is not patch acceptance;
owner acknowledgement and Bot10 review of each patch remain required. The following are frozen as reference inputs:

- Codex compatibility surface and visual/gameplay identity.
- Verified 13 paired muscle scope and no-invented-subdivision policy.
- Canonical viewer, anatomy, manifest, curriculum, effects, and benchmark field names.
- Ownership boundaries in `PHASE2-OWNERSHIP-AND-CONTRACTS.md`.
- Static-title waiver scope in `PRODUCT-OWNER-AMENDMENT.md`.

Previous branches—including Kilo `262c21a`, Bot4 `135f49d`, Bot7 `6479959`, Bot8 `6ad5413`/`c4c04fb`, Bot9 `094dded`,
Bot2 `aa1e167a`, and Bot1 dirty MAIN work—are historical contribution repositories only. Compatible pieces may be
selectively adapted; complete trees may not overwrite Codex architecture.

## 5. Phase 4 — muscular integration state

The single dependency order is recorded in `docs/integration/STABILIZATION-PLAN.md`:

1. Bot1 anatomical catalog.
2. Bot2 validated muscular geometry.
3. Bot3 curriculum.
4. Bot4 muscular rendering.
5. Bot7 educational graphics.
6. Bot8 approved effects.
7. Kilo UI and gameplay.
8. Bot9 measured optimizations.
9. Bot6 independent final QA.

No muscular system integration has begun. No obsolete visual design or navigation will be restored without explicit
product-owner authorization.

## 6. Guardrails

- No primary-branch merge.
- No remote push.
- No reset, clean, stash, delete, worktree removal, or branch deletion.
- No modification of Codex's protected worktree beyond the authorized checkpoint already recorded.
- No destructive treatment of prior branches or uncommitted work.
- Preserve all evidence, screenshots, test output, and handoff documents.
