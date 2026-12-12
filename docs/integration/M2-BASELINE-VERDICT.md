# Bot6 Milestone 2 baseline verdict

Verdict date: 2026-11-24. Source: independent Bot6 read-only verification of the designated Kilo worktree
`checkout/-Kilo-Learn`, branch `kilo-learn-redesign`.

> **Phase 2 amendment:** This verdict remains historical evidence against Kilo `262c21a` only. The product director
> subsequently authorized Codex `0b8dd332698f3e6928eadbaf35ab65c2f9484221` as the development foundation, and the
> product owner explicitly waived the all-22 ASCII requirement for that exact foundation in
> `PRODUCT-OWNER-AMENDMENT.md`. A **fresh Bot6 verdict is required** for the Codex SHA or named patch baseline;
> exact working-entry hashes are in `PATCH-BASELINE-IDENTITY.md`. Everything below is retained as historical evidence,
> not as approval of the Codex candidate.
>
> **2026-11-25 checkpoint amendment:** The Codex working delta is now the clean commit
> `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` (parent `0b8dd33`, exactly 9 product paths, clean status). Bot6's prior
> 45 passed / 37 failed run used the same file contents. Bot6 has now classified all 37 failures: 19 obsolete, 7
> intentionally superseded, 0 genuine regressions, 0 environmental, 11 unresolved progress contract-coverage items
> (`BOT6-FAILURE-CLASSIFICATION.md`). A fresh verdict has now been issued: Gate 0 **APPROVE** for exact `e03d321` in
> `M2-BASELINE-VERDICT-CODEX.md`. It is foundation approval only, not final M2 acceptance, and does not approve the
> historical Kilo `262c21a` verdict below.

## Verdict

**REJECT `262c21add68e4dfc63b34bc865f3e10854b877bc` as the current M2 baseline prerequisite.**

Bot6 also concluded:

- **Do not use `96a2fdd18959c9b04dd6e4bfc8900470efec57b6`** as an M2 baseline.
- **Use `bac619ee00c5ce4b72419a756d9b69e23cee0d45` as the known-good Start-screen/M1 baseline prerequisite** if the
  next step is to branch clean UI/M1 work.
- If “M2 baseline” must already include the muscular chapter, **none of `96a2fdd`, `bac619e`, or `262c21a`
  qualifies yet**; `262c21a` is the intended candidate but is blocked by the defects below.

No integration, merge, push, reset, clean, worktree change, branch change, or port change was performed. Earlier,
with explicit permission, a build was run at `bac619e`; that regenerated ignored `dist/`. The follow-up verification
used read-only commands and no-incremental TypeScript checks.

## Start screen and 22-animation verification

At current HEAD `262c21a`, the title screen is rendered inline in `src/App.tsx`, not by a separate StartScreen
component:

- `src/App.tsx:1` imports `AsciiScene`.
- `src/App.tsx:269-297` is the title-screen early return.
- `src/App.tsx:284-286` is the only title-screen button: `aria-label="Start"`, visible text `Initialize_`, and
  `onClick={() => setView('chapter-grid')}`.
- `src/App.tsx:294` renders `<AsciiScene />`.
- `src/main.tsx:3,6-8` mounts `App` at the root.

`src/components/AsciiScene.tsx` is byte-identical between `bac619e` and `262c21a`. It contains exactly 22 unique
piece IDs at `src/components/AsciiScene.tsx:3-26`, injects `ascii.js` as a module at `:35-38`, cycles one scene every
5 seconds with a 600 ms fade at `:50-61`, and renders one `<ascii-art>` with a remount key at `:66-69`.

Remote verification found HTTP 200 and valid `meta.name` for all 22 current piece modules. The old `edge-orbit`
ID returns HTTP 404; commit `4177e49` correctly changed it to `orbital-gravity`.

Why `96a2fdd` is rejected:

- `AsciiScene.tsx:21-24` at that commit created a classic script while remote `ascii.js` starts with an ES import and
  uses `import.meta.url`; commit `2ea6a22` added `s.type = 'module'`.
- That commit had 8 scenes showing 3 pieces at once, not the current one-at-a-time 22-scene rotation.
- It still contained the invalid `edge-orbit` ID.

## Compile evidence

At `bac619e`:

- `npm run typecheck` → exit 0.
- `npm run build` → exit 0 (`vite v6.4.6`, 2180 modules, 11.52 s; only the pre-existing chunk-size warning).

At `262c21a`, with no-incremental read-only checks:

- `npx tsc --project tsconfig.app.json --noEmit --incremental false --pretty false` → exit 0.
- `npx tsc --project tsconfig.node.json --noEmit --incremental false --pretty false` → exit 0.
- `git status --porcelain=v1` remained empty.

E2E was not run because `playwright.config.ts:17-22` starts Vite on reserved port 4173. Build/compile success does
not establish functional correctness or visual acceptance.

## Blocking conflicts at `262c21a`

1. Chapter 2 is enabled but unreachable: `src/components/ChapterGrid.tsx:38` allows chapter 2 and `:44-46` calls
   `onChapterSelect(2)`, but `src/App.tsx:256-261` handles only `id === 1`.
2. `tests/ui-audit.spec.ts:26-31` expects Muscular System to be disabled; `ChapterGrid.tsx:38` no longer locks it.
3. Muscle lessons have empty `structureIds` (`src/App.tsx:105-109,120-124`) and fall back to all skull structures
   (`src/components/LessonView.tsx:65-70,376-377`). This is anatomically wrong if the lessons were reachable.
4. `src/App.tsx:316` hardcodes the lesson-grid heading as `Chapter 1 — Skeleton` for every chapter, and
   `ChapterGrid.tsx:33` still says only Chapter 1 is available.
5. No muscle-specific tests exist. Grep found only `tests/ui-audit.spec.ts:26,31`, which still expects muscular to be
   locked.
6. `KILO-HANDOFF.md` is stale and partly contradicted by source: `:6` reports HEAD `6478e05`; `:34` claims chapter-2
   routing was updated; `:100` records UI-audit failures; `:139-140` contain `PYEOF` and `Write-Host "Written"`
   residue.
7. Helper scripts added by `6478e05` (`scripts/fix2.cjs`, `fix3.cjs`, `fix4.cjs`, `fix5.cjs`, `patch.cjs`,
   `patch.js`, `patch.py`) are not runtime-relevant but are one-off source-rewrite technical debt with duplicated and
   stale logic.

## What `6478e05` did and did not change

Commit `6478e0531cbc202557733178a6e418c32973288c` changed only:

- chapter-2 lesson data/functions in `src/App.tsx:105-132`;
- chapter availability in `src/components/ChapterGrid.tsx`;
- helper scripts;
- trailing blank lines at EOF.

It did not alter the title JSX at `src/App.tsx:269-297`, `src/components/AsciiScene.tsx`, `src/styles.css`,
`index.html`, or `src/main.tsx`.

## Direct skeletal identification entry

The direct skeletal path remains intact at `262c21a`:

- `src/App.tsx:262-267` puts `skull`, `spine`, `ribs-limbs`, `pelvis`, `hands`, and `feet` directly into
  `phase: 'challenge'`.
- `src/App.tsx:345-353` renders `SkullChallenge` with `autoStart` for `lesson.id === 'skull' && phase !== 'learn'`.
- No diff in `6478e05` touched those lines.

This preserves the skull direct-entry requirement, though non-skull skeletal IDs still lack the dedicated direct
challenge renderer.

## Gate consequence

Gate 0 of `M2-PLAN.md` has **failed for `262c21a`**. No role worktree should be created from it, and no M2
implementation should start, until the blockers are corrected and Bot6 issues a new explicit `APPROVE` with an exact
baseline SHA.
