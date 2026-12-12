# Verified project baseline and investigation of `96a2fdd`

Inventory date: 2026-11-24. All statements are from git objects, worktree status, and source inspection. No branch,
worktree, commit, uncommitted file, or remote ref was changed for this investigation.

## Baseline facts

| Item | Verified value |
|---|---|
| Preserved functional integration baseline | `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` |
| Baseline branch | `integration/bot10-visual-overhaul` |
| Baseline subject | `feat(integration): port visual overhaul onto milestone-1 baseline` |
| Baseline contains M1 | Yes: `e3a98a8`, merge `e63c494`, and `b0b8356` are ancestors |
| Local primary branch `master` | `b0b83567c64f78142b9f8db5daec10095882e3c6` |
| Remote default `origin/HEAD` / `origin/main` | `9db64009c99caebdfb90c9c835894c6cef10efb8` |
| `origin/master` | `6c020fe839596b55ad3122dbe30d0a377bfbeb4e` |
| Kilo designated worktree | `checkout/-Kilo-Learn` |
| Kilo branch | `kilo-learn-redesign` |
| Kilo HEAD at final inventory | `262c21add68e4dfc63b34bc865f3e10854b877bc` |
| Kilo worktree status | clean |

## Reported commit `96a2fdd`

| Field | Verified value |
|---|---|
| Full SHA | `96a2fdd18959c9b04dd6e4bfc8900470efec57b6` |
| Exists | Yes, commit object verified |
| Parent | `3ba7b2513b71ce394f02b3eb2aa6d26abcd53f65` |
| Author | isaac salem |
| Date | 2026-11-24 17:44:16 -0800 |
| Subject | `feat(ui): integrate 22 ASCII Magic animations into Start screen` |
| Branch containing it | `kilo-learn-redesign` |
| Relationship to `3bf452c` | Descendant; `3bf452c` is the merge-base; `3bf452c..96a2fdd` = 40 commits |
| Relationship to current Kilo HEAD | Ancestor; `96a2fdd..262c21a` = 9 commits |
| Is it checked out | No |

### What `96a2fdd` contains

`git show --stat 96a2fdd`:

```text
 src/App.tsx                   |  2 ++
 src/ascii-art.d.ts            | 13 +++++++++++++
 src/components/AsciiScene.tsx | 65 +++++++++++++++++++++++++++++++++++++++++++
 src/styles.css                | 58 ++++++++++++++++++++++++++++++++++++++++++
 4 files changed, 138 insertions(+)
```

It introduces the `AsciiScene` component and Start-screen wiring/CSS. It does not contain muscular-system data,
assets, viewer layers, curriculum, or lesson completion work.

### Later fixes after `96a2fdd`

| Commit | Subject | Files |
|---|---|---|
| `2ea6a22` | `fix(ui): load ascii.js as module, add size attr` | `src/ascii-art.d.ts`, `src/components/AsciiScene.tsx` |
| `8dd01d3` | `fix(ui): single animation per scene, all 22 represented` | `src/components/AsciiScene.tsx` |
| `1d098c6` | `fix(ui): key ascii-art to prevent flashing on scene change` | Kilo branch source |
| `4177e49` | `fix(ui): correct edge-orbit piece ID to orbital-gravity` | `src/components/AsciiScene.tsx` |
| `1068ab7` | `feat(ui): larger size for landscape animations` | `src/components/AsciiScene.tsx` |
| `3c72532` / `bac619e` | luminescent white key press / stylized font | `src/styles.css` |
| `6478e05` | `feat(m2): add muscular system chapter with normal lesson progression` | `src/App.tsx`, `src/components/ChapterGrid.tsx`, helper scripts |
| `262c21a` | `docs: add KILO-HANDOFF.md for Codex` | `KILO-HANDOFF.md` |

## Is `96a2fdd` an appropriate Milestone 2 baseline?

**No.**

Reasons:
1. It is an intermediate Start-screen commit, not a complete or accepted baseline.
2. It is 9 commits behind the current Kilo redesign HEAD and lacks later correctness fixes to the ASCII integration.
3. It predates the luminescent white physical-keypress styling required by the current product direction.
4. It contains no M2 muscular-system data, assets, viewer architecture, curriculum, or acceptance work.
5. It is not checked out in the designated Kilo worktree.

## Baseline candidates now observed

| Candidate | Assessment |
|---|---|
| `3bf452c` | Preserved functional integration baseline. Safe for integration history, but lacks ASCII Magic, current key styling, and M2 work. |
| `96a2fdd` | Rejected as an M2 baseline: intermediate and superseded. |
| `bac619e` | Known-good Start-screen/M1 prerequisite verified by Bot6; typecheck/build passed. Not an approved M2 baseline containing muscular work. |
| `262c21a` | Current Kilo HEAD. Contains `KILO-HANDOFF.md` and a partial muscular chapter. Bot6 **REJECTED** it as the M2 baseline prerequisite. |

## Partial M2 work at current Kilo HEAD

`6478e05` adds:
- `chapter2Lessons` with `muscle-upper`, `muscle-lower`, and `muscle-core`;
- empty `structureIds` for all three lessons;
- `ChapterGrid` unlock for chapter 2;
- several helper scripts (`fix2.cjs`, `fix3.cjs`, `fix4.cjs`, `fix5.cjs`, `patch.cjs`, `patch.js`, `patch.py`).

Source inspection shows `App.handleChapterSelect` still handles only `id === 1` in current Kilo `src/App.tsx`, so the
newly unlocked chapter 2 is not reachable through the chapter grid. This is an incomplete slice and a defect, not an
accepted M2 baseline feature.

## Bot6 gate

Bot6 was independently asked to verify the Start screen and 22 ASCII Magic animations. Because the Kilo branch moved
during the handoff, the verification scope was extended from `bac619e` to current `262c21a`. The verdict is recorded
in `docs/integration/M2-BASELINE-VERDICT.md`: current HEAD `262c21a` is **REJECTED** as the M2 baseline prerequisite;
`96a2fdd` is also rejected; `bac619e` is the known-good Start-screen/M1 baseline prerequisite. If the M2 baseline
must already include the muscular chapter, none of the three SHAs qualifies yet. No role worktree should be created
until Bot6 approves a corrected candidate.

## Build/test caveat

Historical reports of passing builds, typechecks, or E2E suites are not sufficient to establish functional correctness.
They do not prove route reachability, real Start-screen rendering, all 22 animations being used, anatomy accuracy,
visual acceptance, or progress-compatibility after reload. Acceptance requires source evidence, behavioral tests,
visual review, measured performance, and independent QA.
