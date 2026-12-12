# Product-owner amendment — static title replaces 22 ASCII animations

Decision date: 2026-11-24  \nDecision maker: product owner (user)  \nRecorded by: Bot10, Chief Integration Architect  \nStatus: **recorded; Bot6 Gate 0 `APPROVE` issued for the checkpointed foundation**.

> **2026-11-25 scope extension:** The authorized delta was checkpointed as
> `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` (parent `0b8dd332698f3e6928eadbaf35ab65c2f9484221`) with exactly the
> reviewed 9 product paths. The static-title waiver carries to that exact commit because its files are byte-identical
> to the accepted `0b8dd33` working delta. Bot6 independently confirmed this scope in
> `M2-BASELINE-VERDICT-CODEX.md`. The waiver remains limited to this Codex foundation lineage; it does not extend to
> Kilo `262c21a`, later commits, or any generic dashboard redesign.

## 1. Decision

Asked: Codex HEAD `0b8dd332698f3e6928eadbaf35ab65c2f9484221` deleted `src/components/AsciiScene.tsx` and
`src/ascii-art.d.ts` and replaced the 22-animation title with a static `title-skull.webp` specimen and telemetry. The
standing product constraints required preserving all 22 ASCII Magic animations. Bot10 asked whether to require
restoration or authorize a waiver.

**Product-owner answer: `Authorize static-title waiver`.**

Therefore, for the exact Codex foundation named below, the all-22 ASCII Magic animation requirement is explicitly
waived and superseded by the Codex static-title identity.

## 2. Exact scope of waiver

Authorized foundation:

```text
Worktree: research-inputs/worktrees/an-atomized-p0\An-Atomized
Branch:   codex/an-atomized-p0
HEAD:     0b8dd332698f3e6928eadbaf35ab65c2f9484221
Parent:   936fd4dc82efabc973f758d7a54140ad35b37769
Base:     3bf452c047c693cdff32474c97a4e0e9e70b7ba1
```

Accepted replacement identity:

- The title uses the untracked `public/assets/visual/title-skull.webp` three-quarter skull render.
- `src/App.tsx` renders a 12-entry `.title-telemetry` backdrop.
- The atom-in-“O” treatment remains.
- There is exactly one primary `aria-label="Start"` action, visible as `Initialize`.
- The asset is attributed to BodyParts3D / DBCLS under CC BY-SA 2.1 JP in `public/assets/visual/ASSET_MANIFEST.md`
  and in the title figcaption.

The waiver applies only to this foundation and its accepted delta. It does not authorize Kilo `262c21a`, does not
reopen the historical Bot6 rejection, and does not permit a generic dashboard redesign.

## 3. Documents amended

The following contracts are amended by reference to this decision:

| Document | Amendment |
|---|---|
| `M2-CONTRACTS.md` | The all-22 ASCII requirement is waived for the exact Codex foundation; the static-title identity is frozen instead. Bot6 verifies the replacement identity. |
| `M2-ACCEPTANCE.md` | A1/G1/I6 no longer require 22 ASCII scenes for this foundation. They require the static specimen, telemetry, single Start action, attribution, and destructiveness evidence. |
| `M2-PLAN.md` | Guardrail 3 and Gate 0 are amended for this foundation only. `3bf452c` remains preserved, not automatically restored. |
| `PRODUCT-REQUIREMENTS-STATUS.md` | The Codex candidate row changes from blocking conflict to product-owner-waived, pending Bot6 verification. |
| `PHASE2-OWNERSHIP-AND-CONTRACTS.md` | Visual identity section records the waiver. |
| `OUTSTANDING-DEFECTS-AND-TECH-DEBT.md` | D32 becomes product-waived but still requires Bot6 verification and destructiveness record. |

## 4. Destructiveness record

Files removed by `0b8dd33` relative to parent `936fd4d`:

- `src/components/AsciiScene.tsx` — 76 lines; 22-scene ASCII title animation component.
- `src/ascii-art.d.ts` — 14 lines; ESM module declaration for `.txt` ASCII art assets.

Tests changed to reflect the replacement:

- `tests/skeletal-regions.spec.ts` asserts `ascii-art` count 0 in the committed version.
- `tests/ui-audit.spec.ts` was amended in the committed delta and further amended in the working delta to assert the
  specimen image, telemetry animation, and atom centering.

This removal is now product-authorized. It is still recorded so that no deletion is hidden. Bot6 must verify the
replacement evidence rather than assume the animation contract passed.

## 5. What is not waived

- No M2 baseline approval or integration is authorized by this waiver.
- Bot6 must still issue a fresh `APPROVE`/`REJECT` against an exact SHA or named patch baseline.
- The exact working tree remains uncommitted. See `PATCH-BASELINE-IDENTITY.md` for the 10 observed entries and hashes.
- Stale tests that still drive `Atlas reference`/`Progress` in `tests/ui-audit.spec.ts:75,90,100,158,185` must be
  openly amended or explicitly accepted as failures; they must not be silently deleted.
- `tests/milestone-1.spec.ts:32,61` still expects `Chapter 1 — Skeleton` while current `src/App.tsx` renders
  `Skeleton`; this is a stale-test conflict requiring open amendment.
- The progress/challenge contracts, one Start action, direct identification navigation, black technical-grid HUD,
  upper model / lower keyboard split, white physical-key highlighting, no skeletal regression, typecheck/build/tests,
  desktop/mobile usability, and Bot6 final gate remain active.
