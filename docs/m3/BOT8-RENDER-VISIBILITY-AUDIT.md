# Bot8 — MYSTERIO: Head/Neck Render & Visibility Audit

## Scope and isolation

- Original audit checkpoint: `e74940d96bedf76737811b6889f5e59fcc10f33c`; original evidence branch `bot8/render-visibility-audit` at `fc25b7bc2b824c989e06798acf905153829af2c5` is preserved.
- Current terminal-target worktree: `research-inputs/worktrees/m3-bot8-render-terminal`, branch `bot8/render-contract-terminal`, based on verified `integration/terminal-candidate` `6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd`.
- The muscular wireframe fix was independently integrated upstream at `1257754 Apply MYSTERIO muscular wireframe fix from fc25b7b`; this branch adds portable verification only, not a duplicate patch.
- Browser spec uses one worker and an authorized shared preview (default `http://127.0.0.1:4318`, overridable with `BOT8_BASE_URL`). The config starts and stops no server. No browser slot was claimed by this static pass.
- No placement, selection, identity, geometry, manifest, CSS, theme or visual component was edited. No merge, push, runtime adoption or milestone closure was performed.

## Verified rendering defect and patch

### Defect

The global wireframe toggle applied to `Bone` materials but was never passed to `Muscle` or applied to muscular materials. In assessment mode on the muscular layer, skeleton meshes are excluded (`Viewport.tsx` `sceneMeshes`), so the toggle produced no WebGL change at all.

Evidence, with UI chrome hidden and only the canvas sampled:

- Pre-patch baseline → after toggle: `0` changed pixels of `487,680` (`0%`).
- Pre-patch before → baseline: `0` changed pixels, confirming a stable scene under `reducedMotion: 'reduce'`.

### Patch

`src/components/Viewport.tsx` only:

- Added `wire: boolean` to `MuscleProps`.
- Destructured `wire` in `Muscle`.
- Applied `material.wireframe = wire` with `needsUpdate` in the muscle material effect, mirroring `Bone`.
- Passed `wire={wire}` from `SceneModel` to every `<Muscle>`.

### Explicit X-ray overlay decision

`useOccludedHighlight` overlays intentionally remain solid. The X-ray overlay is a highlight visibility aid, and its existing behavior is identical for bone and muscle; changing it would alter highlight readability beyond the verified wireframe defect.

### Post-patch evidence

- After toggle: `11,919` changed pixels of `487,680` (`2.444%`), bounded to `x=584–695`, `y=68–293` — the rendered model region, with `meanChannelDelta 0.7152` and `maxChannelDelta 170`.
- `npm run typecheck`: passed.
- `npx playwright test --config=playwright.bot8-render-audit.config.ts`: `6 passed` with one worker on port `4186`.

## Visual verification results

Clean WebGL-only captures were taken for five head/neck targets. Highlight-color pixel counts (`b > 90`, `b > r + 35`, `b > g + 15`):

| Target | Highlight pixels | Percent of canvas |
| --- | ---: | ---: |
| deep-cervical | 948 | 0.194% |
| longissimus-cervicis | 869 | 0.178% |
| transverse-arytenoid | 667 | 0.136% |
| oblique-arytenoid-left | 661 | 0.135% |
| oblique-arytenoid-right | 660 | 0.135% |

Target-specific pairwise differences confirm the X-ray highlight tracks the seeded target rather than painting a constant region:

- deep-cervical vs longissimus-cervicis: `669` changed pixels (`0.137%`), bounded to `x=640–656`, `y=137–212`.
- transverse-arytenoid vs oblique-arytenoid-left: `40` changed pixels (`0.008%`), bounded to `x=636–642`, `y=152–160`.
- oblique-arytenoid-left vs oblique-arytenoid-right: `61` changed pixels (`0.012%`), concentrated around `x=637–642`, `y≈156–160`, with minor antialias noise elsewhere.

Conclusions:

- X-ray highlight visibility is functional for all five targets; no rendering-side highlight defect was found.
- Deep cervical occlusion is handled: the deep target produces a distinct visible highlight band.
- Small laryngeal structures render and are highlighted, but their target footprints are nearly coincident at this scale. The small inter-target differences reflect source geometry placement, not a renderer failure.
- Material consistency is preserved apart from the corrected wireframe behavior; no additional rendering defect was verified.

## Read-only finding for Bot4 — SIX-SIDED-PRISM (placement/selection)

No Bot4 files were modified. These are report-only placement/topology observations.

- `m3-head-neck-batch6.manifest.json` records both oblique arytenoid meshes as source-backed whole muscles with `crossingMidline: true`. Runtime centers are near-midline:
  - left: `-0.0004125232808291912, 1.4720032811164856, -0.013214556034654379`
  - right: `0.00035293353721499443, 1.472027063369751, -0.013233770616352558`
- Both oblique bounds cross `x = 0`; laterality is sourced from the side-labelled BodyParts3D concept labels/FMA IDs, not from centroid side.
- `transverse-arytenoid.glb` is one connected midline shell (`anatomy:muscle:transverse-arytenoid:unpaired`), center `-0.0016, 1.4947, 0.0064`, bounds `-0.0193, 1.4871, 0.0027` to `0.0161, 1.5022, 0.0101`. No bilateral split is authorized.
- Visual consequence: transverse and oblique arytenoid highlight footprints overlap heavily, producing only ~40–61 pixel differences between targets. Please evaluate whether this is acceptable source-backed placement or needs a Bot4-owned decision; Bot8 made no geometry or identity change.

## Read-only finding for Bot2 — HEPHESTUS (runtime metadata)

No Bot2 files were modified. This is a report-only metadata observation.

- In `public/assets/anatomy/muscular/m3-head-neck-batch6.manifest.json`, the right oblique arytenoid mesh has `runtimeSignedCenterX: -0.00035293353721499443`, while the actual runtime center X is `+0.00035293353721499443`. The sign is inconsistent.
- The left mesh's `runtimeSignedCenterX: -0.0004125232808291912` matches its runtime center.
- The manifest already records `crossingMidline: true` for both meshes; the requested review is limited to the right-side sign field.

## Audit artifacts

- Scoped spec: `tests/bot8-render-audit.spec.ts`.
- Scoped config: `playwright.bot8-render-audit.config.ts`.
- Diagnostics: `scripts/compare-png.mjs`, `scripts/analyze-png.mjs`, `scripts/audit-render-geometry.mjs`, `scripts/audit-node-transform.mjs`.
- Browser-free contract verifier: `scripts/verify-bot8-render-contract.mjs` (`npm run verify:bot8-render`).
- Browser-free gesture compatibility verifier: `scripts/verify-bot8-gesture-compat.mjs` (`npm run verify:bot8-gesture`).
- Captures: `test-results/bot8-render-audit/*.png` (produced only when the scoped browser spec is run under a granted slot).

## Terminal-target port (6b4114e)

- The scoped browser spec now enters through the approved terminal contract: document title `AN-ATOMIZED` and button `Unseal archive`; all resume, highlight, layer and wireframe assertions are unchanged.
- The browser config no longer starts a second preview. It consumes an authorized shared preview and preserves the one-worker restriction.
- The new browser-free verifier guards the integrated fix by checking the wireframe contract, `Muscle` material `wireframe` handling, `SceneModel` and `Viewport` forwarding, the `aria-pressed` toggle state, and the intentionally solid X-ray overlay. It is suitable for repeated static checks during the terminal visual extension.
- The gesture compatibility verifier checks `codex/terminal-gesture-compat@99c2f95` without applying it: gesture hover augments pointer hover, bone and muscle wireframe forwarding survives, assessment selection stays disabled in both viewer and challenge, assessment isolation is not bypassed, and the X-ray overlay remains solid. Result: `9/9 PASS`; no browser or gesture-branch edit was used.
