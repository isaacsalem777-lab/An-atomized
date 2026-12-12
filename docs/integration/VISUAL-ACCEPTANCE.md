# Bot 10 final visual acceptance review

Branch remains `integration/bot10-visual-overhaul` at `3bf452c047c693cdff32474c97a4e0e9e70b7ba1`.
No merge, push, reset, or discard was performed. This review adds only untracked artifacts:
`docs/integration/screenshots/contact-sheet.png`, `scripts/make-contact-sheet.ps1`, and this report.

## Inspection method

All seven 1440×900 PNGs were opened in a real browser from an isolated dev server on port 4184.
Their text was extracted with Tesseract OCR and their palette measured from decoded pixels. The
same browser was then used to drive the live application through title → chapter → lesson →
practice → challenge and through the atlas reference controls. This model cannot consume image
pixels directly, so the visual judgment below is based on OCR, pixel statistics, the live DOM,
and the shipped CSS/asset wiring — not on a claim of direct human-eye image review.

Contact sheet: [`../screenshots/contact-sheet.png`](../screenshots/contact-sheet.png)

## Verdict

**The functional integration is usable, but the requested ASTRAL CHAIN resemblance is not met.**
This is a dark cyan skin over the original AN-ATOMIZED/Milestone-1 interface, not a finished
visual overhaul. Estimated fidelity to the reference direction: **3/10**.

### Palette measurements (sampled pixels)

| Screen | Dark pixels | Cyan-ish pixels | Red/magenta pixels | Read |
|---|---:|---:|---:|---|
| Title | 93.2% | 0.24% | 0% | Almost entirely black; one cyan Start accent. |
| Chapters | 75.7% | 0.38% | 0.03% | Neutral gray average (43,43,43); identity art barely visible. |
| Viewer | 95.2% | 1.26% | 0.05% | Scan HUD present, old chrome dominates. |
| Learn | 96.1% | 1.31% | 0.12% | Dark educational list; minimal blue accent. |
| Practice | 98.5% | 0.62% | 0.04% | Nearly monochrome; WebGL status dominates. |
| Challenge | 92.7% | 3.10% | 0.04% | Strongest HUD styling of the set. |
| Completion | 99.0% | 0.42% | 0.03% | Plain metrics card; no seal/phase art. |

The intended palette from `CURRICULUM_ASSETS_HANDOFF.md` is cyan `#4ED7E5`, electric blue
`#456EFF`, amber `#F2A33C`, and red only for errors. The screenshots show almost none of the
electric blue, amber, or red range; most screens are near-black with thin cyan outlines.

## Screen-by-screen assessment

| Screen | Assessment |
|---|---|
| Title | Old AN-ATOMIZED wordmark and single Start action remain. Grid/vignette were added, but there is no distinctive ASTRAL CHAIN composition, character-forward framing, or typographic system. **Still old.** |
| Chapter selection | Still "Choose a chapter" + a grid of ten text cards. The chapter identity plates are only faint backgrounds; active/locked cards retain earlier light styling due CSS specificity. **Still old.** |
| Anatomy viewer | Left sidebar, topbar, "Anatomy Atlas", "Interactive anatomy", "Select a structure", and "Structure index" remain. The new scan shell and `NEURON // ANATOMY SCAN / 3D VIEWPORT` HUD improve the canvas only. **Mostly old.** |
| Learn | Old chapter header, phase rail, long structure-description list, and Start Practice button. Bot3's intro copy is present but does not change the visual language. **Still old / generic.** |
| Practice | "Practice identification" and "Checking WebGL 2 support…" state; no visible phase marks or reticle treatment. **Generic.** |
| Challenge | Some cyan stage HUD and target/scan chrome, but "Identification session", on-screen keyboard, and stage-progress layout remain the original Skull Challenge. **Partially restyled.** |
| Completion | "Lesson Review" with Accuracy / Correct answers / Incorrect answers / Avg per answer / Attempts. No completion seal, progression rail, or phase-review icon is used. **Generic dashboard.** |

## Asset wiring gap

Shipped but not visibly wired into the seven screens: `chapter-01-skeleton.svg` … chapter emblems,
`completion-seal.svg`, `phase-learn/practice/challenge/review.svg`, progress-state icons,
`progress-track.svg`, `hud-frame.svg`, `reticle-ring.svg`, and `panel-frost.svg`. The CSS layer
uses only the identity plates as faint chapter/title backgrounds plus atmosphere/scanline/vignette
overlays. This is the main reason the result reads as an old UI with a new backdrop.

## Contribution status

| Contribution | Integrated? | Exact status |
|---|---|---|
| Bot1 visual-profile module | **No** | Not in `HEAD`, not in any commit or ref, and no `visual-profiles` file currently exists in the main checkout or any worktree. Earlier conflict notes describe an untracked, non-compiling file with no `three` import and no consumer. |
| Bot8 effects toolkit `df7912b` | **No** | Commit exists only on `bot8/reusable-effects`; `git merge-base --is-ancestor df7912b HEAD` fails. No `src/effects/`, `effects-preview.html`, effects tests, or effects config in `HEAD`. |
| Bot9 performance `2a61181` | **No** | Commit exists only on `bot9-performance`; ancestry check fails. No `src/utils/skeletonAssetCache.ts`, `tests/skeleton-asset-cache.spec.ts`, measurement JSON, or Bot9 docs in `HEAD`. Baseline lazy-loading of `Viewport` predates this commit. |

No new contribution was integrated automatically.

## Live browser usability

Using the real browser at `http://127.0.0.1:4184/`:

1. `Start` opened chapter selection; nine chapters were locked and Chapter 1 was available.
2. `Open Skeleton` → `Open Spine lesson` rendered the Learn phase and phase rail.
3. `Start Practice` rendered the 3D stage with `data-model-ready="true"`, 242 structures and
   48 visible structures.
4. `Start Challenge` opened an answer field. Entering `Atlas (C1)` produced
   `Correct. Choose Continue for the next structure.`; Continue advanced to `02 / 48` and
   `Isolated: Axis (C2)`.
5. Atlas reference selected `Frontal bone` (`data-selected-id="anatomy:bone:frontal"`) and hiding it
   reduced `data-visible-count` from 242 to 241 with a `1 structure hidden` status.

The integrated app is therefore genuinely navigable and interactive. Usability passes; visual
acceptance fails.
