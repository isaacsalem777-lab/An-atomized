# AN-ATOMIZED agent contribution inventory

Inventory date: 2026-11-24. Method: read-only search under
`local-user/OneDrive\Desktop` and `local-user/.local\share\kilo\worktree-pool`, followed by
git status/log/branch inspection and source checks. No file, branch, worktree, commit, port, or uncommitted change was
modified for this inventory.

> **2026-11-25 Bot5 correction:** `BOT5-HANDOFF.md` now exists at
> `research-inputs/worktrees/bot10-integration\docs\integration\BOT5-HANDOFF.md`.
> The “not found” rows below are historical. Current workforce authority is
> `BOT5-FOUNDATION-COORDINATION.md` §8/§8.11 at exact foundation `e03d321`.

## Result summary

- **9 of the 10 named handoff documents were found.**
- `BOT5-HANDOFF.md` was **not found at inventory time**; it was added on 2026-11-25 and is now a superseded snapshot.
- A related `BOT10-INTEGRATION.md` was found in the Bot10 worktree.
- Side-branch worktrees continued moving during the investigation; SHAs below are point-in-time observations. The
  preserved integration baseline `3bf452c` did not move.
- Handoff claims are treated as claims. Where they conflict with source/git evidence, the repository evidence wins.

## Named handoff documents

| Name | Found | Exact absolute path | Observed Git context | Claimed author / role |
|---|---|---|---|---|
| `KILO-HANDOFF.md` | Yes | `checkout/-Kilo-Learn\KILO-HANDOFF.md` | `An-Atomized-Kilo-Learn`, `kilo-learn-redesign`, observed HEAD `262c21add68e4dfc63b34bc865f3e10854b877bc`, clean. Handoff claims `6478e05`. | KILO redesign |
| `BOT1-HANDOFF.md` | Yes | `checkout/BOT1-HANDOFF.md` | MAIN checkout, `autonomous/overnight-2026-11-22` @ `8f3ffbe2d9c9eacabe8cebee56d0e473d28d9699`, dirty; handoff untracked. | Bot 1 — anatomical research / visual profiles |
| `BOT2-HANDOFF.md` | Yes | `checkout/BOT2-HANDOFF.md` | Same dirty MAIN checkout; handoff untracked. | Bot 2 — anatomy data architect |
| `BOT3-HANDOFF.md` | Yes | `checkout/BOT3-HANDOFF.md` | Same dirty MAIN checkout; handoff untracked. | Bot 3 — learning experience architect |
| `BOT4-HANDOFF.md` | Yes | `research-inputs/worktrees/bot4-visual-overhaul\BOT4-HANDOFF.md` | Earlier observed in `bot4-visual-overhaul`; handoff untracked. | Bot 4 — visual/viewport |
| `BOT5-HANDOFF.md` | **No** | None under either search root. | No Git context; no content. | Do not fabricate. Bot5-labelled docs exist separately. |
| `BOT6-HANDOFF.md` | Yes | `checkout/BOT6-HANDOFF.md` | MAIN checkout; handoff untracked. | Bot 6 — testing and reliability |
| `BOT7-HANDOFF.md` | Yes | `research-inputs/worktrees/curriculum-assets-bot7\BOT7-HANDOFF.md` | Observed during handoff review at `1e055558d7f7e992385666ff01234d6ad01f14cb` with the handoff file modified; final worktree snapshot moved to `93fca2cbda2c6ff91414b12dae9424ae96546042` and clean. | Bot 7 — curriculum visual assets |
| `BOT8-HANDOFF.md` | Yes | `research-inputs/worktrees/bot8-effects\BOT8-HANDOFF.md` | `bot8/reusable-effects` @ `6cb3fa8e8a15e81ef0dbfad2c8e10374af39edda`; clean except untracked handoff. | Bot 8 — reusable effects |
| `BOT9-HANDOFF.md` | Yes | `research-inputs/worktrees/bot9-performance\BOT9-HANDOFF.md` | Observed detached HEAD `167c5759173fa8fcf14b659ae7d4d6fa1816efd2`; 2 modified and 2 untracked entries. Handoff claims `2a611815d8177a9fef591dd231e1310f540bce36`. | Bot 9 — performance/scalability |

Related non-name handoff:

| File | Exact path | Context |
|---|---|---|
| `BOT10-INTEGRATION.md` | `research-inputs/worktrees/bot10-integration\docs\integration\BOT10-INTEGRATION.md` | Committed in `3bf452c`; authoritative Bot10 integration record. |

## Claimed contributions

| Source | Claimed contribution | Deliverables / commits | Verification assessment |
|---|---|---|---|
| KILO | ASTRAL CHAIN-style dark theme, title redesign, ASCII Start screen, single `Initialize` action, black skeletal identification, white key highlight, LessonView phases, SkullChallenge/X-ray, progress, chapter 2/muscular proposal. | Kilo lineage `96a2fdd` → `bac619e` → `6478e05` → `262c21a`; files include `App.tsx`, `ChapterGrid.tsx`, `AsciiScene.tsx`, `ascii-art.d.ts`, `styles.css`, `Viewport.tsx`, `SkullChallenge.tsx`, `LessonView.tsx`. | Start/22 animations verified by Bot6 at current HEAD, but current muscular work is rejected. Handoff claims valid only for its reported HEAD and do not establish M2 acceptance. |
| BOT1 | Visual profiles/system palettes/muscle profiles, 797-line `src/visual-profiles.ts`; runtime integration pending. | Staged file in MAIN; no Bot1 branch/ref. | File exists and imports `three` at line 2, using `THREE.Side`/`THREE.FrontSide`. No consumer outside the file. Older “missing `three` import” note is stale. |
| BOT2 | Catalog/asset registry, visual asset pack, M2 anatomy/asset research. | Visual pack `3f88282f38c600be7ae8d2749a509b09e52afe46`; catalog registry worktree dirty/uncommitted at `a4672fb`; `m2-muscle-catalog` at `692876b` has no Bot2 M2 deliverable. | Worktree claims consistent; Bot10 has content-equivalent visual pack but no catalog registry or muscle catalog. Tests not rerun here. |
| BOT3 | Learning-experience audit/spec plus WIP `StructureFeedback`, `learningContent`, tests. | Learning-experience worktree dirty/untracked at `a4672fb`; Bot10 content equivalent `a0850752e05236ac5a38181e1f6febd0d7a0b9a7`. | Honest provisional handoff; M1 learning modules are integrated, Bot3 WIP feedback integration is not. |
| BOT5 | No handoff found. | Bot5-labelled `CONFLICT-MAP.md` and `OWNERSHIP.md` exist in Bot10 baseline. | Report as missing exact handoff; infer only from committed docs. |
| BOT6 | Independent QA only; no implementation source. | Verified `b0b8356`, temporary `96a2fdd`, `692876b`, `primary-merge-m1`; later `M2-BASELINE-VERDICT.md`. | Coherent with observed evidence. Isolated reruns are not integrated proof. Latest verdict rejects `262c21a`. |
| BOT7 | Presentation-only curriculum asset pack: 49 SVG, 2 PNG, 2 Markdown files; 10 emblems, 10 identity plates, category/phase/progress icons, completion seal, sprite, 9 muscular diagrams, docs. | Source commits `1637e5c`, `115986f`, `d049809`; later handoff commits observed through `93fca2c`. | Asset counts/commits supported. Bot10 has earlier curriculum equivalents but not `public/assets/curriculum/muscular/**`. Handoff itself moved/was modified during investigation. |
| BOT8 | `src/effects/**`, preview HTML/configs, isolated lifecycle/muscle/ownership tests, docs; no edits to `App.tsx`, `Viewport.tsx`, or `styles.css`. | `df7912b78ab40a6be3ced86ab99310cda8e7d4da`, `6cb3fa8e8a15e81ef0dbfad2c8e10374af39edda`. | Exact worktree contains listed files. Bot10 ancestry fails for both commits; no `src/effects/` in Bot10. Exact Bot8 handoff reports 12 isolated tests; stale Bot4 copy reports 7. |
| BOT9 | Skeleton asset cache, lazy `LessonView`, prefetch, performance harness and JSON measurements. | Claimed `2a611815d8177a9fef591dd231e1310f540bce36`; observed HEAD `167c5759173fa8fcf14b659ae7d4d6fa1816efd2`; parent `95277a77ba6cff755c9b28a0ad131ee38f39fc66`. | Measured claims belong to isolated Bot9 work, not baseline. Full suite was reported 15/24 with pre-existing failures; four dirty entries remain. |
| BOT10 | Visual integration report, preserved baseline, integrated equivalents, exclusions, verification, screenshots, visual acceptance follow-up. | Baseline `3bf452c`; equivalents `82a4c9f`, `8b1bb6f`, `427fc63`, `51337e1`, `a085075`. | Functional integration evidence supported; visual acceptance failed at 3/10. `73 passed` is combined across authoritative runs, not one clean full run. |

## Integrated vs unintegrated

| Contribution | Status vs `3bf452c` |
|---|---|
| Milestone 1 foundation | Ancestor-integrated (`e3a98a8`, `e63c494`, `b0b8356`). |
| Skeletal anatomy/catalog/challenge/progress | Integrated in baseline tree. |
| Bot2 visual asset pack original `3f88282` | Not ancestor; content-equivalent `82a4c9f` integrated. |
| Bot7 curriculum pack original `1637e5c`/`115986f` | Not ancestors; content-equivalent `8b1bb6f`/`427fc63` integrated. |
| Bot4 scan viewport original `03ad80a` | Not ancestor; content-equivalent `51337e1` integrated. |
| Bot3 Learn intro original `968f6ff` | Not ancestor; content-equivalent `a085075` integrated. |
| Bot1 `visual-profiles.ts` | Untracked/staged in MAIN; no consumer; not integrated. |
| Bot2 catalog registry | Dirty/uncommitted; not integrated. |
| Bot3 learning-experience WIP | Dirty/uncommitted; not integrated. |
| Bot4 muscular foundation `e3c1b48` | Side branch only. |
| Bot7 muscular graphics `d049809` | Side branch only; later branch head moved to `93fca2c`. |
| Bot8 effects `df7912b`/`6cb3fa8` | Side branch only; ancestry to baseline fails. |
| Bot9 cache/performance `2a61181`/`167c575` | Side branch only; ancestry to baseline fails. |
| Kilo ASCII/M2 lineage | Side branch only; Bot6 rejected current HEAD. |

## Conflicts reconciled

1. **Kilo SHAs:** `KILO-REDESIGN-COORDINATION.md` records old `968f6ff`; `KILO-HANDOFF.md` records `6478e05`; final
   observed HEAD is `262c21a`. Use the final observed HEAD and `M2-BASELINE-VERDICT.md`.
2. **Bot1 visual profiles:** older Bot10 notes said the file was missing or lacked a `three` import. The file now exists
   and imports `three`; it still has no consumer and is unintegrated.
3. **Bot7 handoff presence:** earlier integration matrix said no `BOT7-HANDOFF.md` was located. Exact search found it in
   `curriculum-assets-bot7`; it moved/was modified during the investigation and is now clean at `93fca2c`.
4. **Bot8 test count:** exact Bot8 handoff says 12 isolated tests; stale Bot4 copy says 7. Use the exact Bot8 handoff.
5. **Bot9 HEAD:** handoff claims `2a61181`; final observed branch/worktree is `167c575`, with four dirty entries.
6. **Bot10 acceptance:** functional checks passed across authoritative runs; visual acceptance still failed.
7. **Bot5:** exact handoff missing; only Bot5-labelled conflict/ownership docs exist.
8. **M2:** Kilo chapter 2 is enabled but unreachable, has empty `structureIds`, and was rejected by Bot6.

## Preservation statement

No handoff document was edited, committed, moved, or deleted by this inventory. Missing `BOT5-HANDOFF.md` remains
missing. No content was invented for it or for any other absent document.
