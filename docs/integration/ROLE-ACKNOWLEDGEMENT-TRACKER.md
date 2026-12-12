# Role acknowledgement tracker

Prepared: 2026-11-25  
Role: Bot10 integration coordination  
Status: **historical role-acknowledgement record; final owner approval and Bot6 consolidation ACCEPT are recorded separately**.

> **2026-11-25 consolidation addendum:** The product owner granted final approval for exact application commit
> `225f42b3c098c13f3e3cd467200784dc695fc4b1` and reported Bot6 consolidation `ACCEPT` with 94/94 relevant tests.
> The product owner also delegated Bot5/Bot6 coordination and authorized `development` as the sole authoritative branch.
> See `BOT6-CONSOLIDATION-VERDICT.md`, `BOT5-CONSOLIDATION-INVENTORY.md`, and `PROJECT-STATE.md`.

This tracker records the formal acknowledgement gates required before any role worktree is created from the shared
foundation `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`. Chat assent alone is not sufficient; each owner must record
date, role, exact contract documents reviewed, and any objections.

## 1. Contract documents requiring acknowledgement

| Document | Purpose |
|---|---|
| `M2-CONTRACTS.md` | Frozen interfaces and acceptance contracts. Includes the 2026-11-25 Bot5 correction to side-terminal muscle ID grammar. |
| `M2-ANATOMY-VERIFICATION.md` | Authoritative 13 paired muscles, 26 selectable parent IDs, FMA/reference IDs, and no-invented-subdivision policy. |
| `PHASE2-OWNERSHIP-AND-CONTRACTS.md` | Role boundaries, file ownership, and freeze checklist. |
| `STABILIZATION-PLAN.md` | Ordered stabilization and integration plan. |
| `BOT5-FOUNDATION-COORDINATION.md` | Exact foundation, isolated worktree plan, selective adaptation rules, and gate criteria. |
| `BOT6-FAILURE-CLASSIFICATION.md` | Classification evidence and the 11 unresolved contract-coverage items. |

## 2. Per-role acknowledgement state

| Role | Required scope | Status | Exact acknowledgement evidence |
|---|---|---|---|
| Bot1 | Anatomical IDs, profiles, 13×2 scope, catalog tests, no UI/progress edits. | **Acknowledged** with patch `b378ced3dbca8468a1dad6896e224066924d4bf8` | Bot1 acknowledged the frozen contracts in its patch report: exactly 13 paired muscles / 26 selectable parents; side-terminal ID grammar; rotator cuff scope; mesh-backed subdivisions only; no out-of-scope muscles; unique FMA/reviewed HTTPS provenance; unchanged 242-structure skeleton; pure metadata profiles; no Codex consumer/progress/challenge edits. No final M2 claim or merge/push authorization. |
| Bot2 | Runtime manifest/assets, licensed meshes, `meshAssociationsById`, no skeleton edits. | **Acknowledged** with patch `9ffb13607e32581fe1427928e6b367f89f792d14` | Bot2 acknowledged all frozen asset contracts: 26 Bot1 parent IDs; no unmeshed selectable subdivisions; real licensed meshes; unique non-colliding `sourceMeshId`; manifest fields and nodePath contract; `meshAssociationsById` discovery; no `assetsById` dependency; retryable failed loads; explicit license/attribution/hashes; no proprietary ASTRAL CHAIN assets; no forbidden Codex/Bot1/consumer edits. No final M2 acceptance or merge/push authorization. |
| Bot3 | Curriculum types, seven intro concepts, source IDs, all 13 muscles, no provisional content. | **Acknowledged** with patch `826e968bd40c36395c13fa1926ae4c0e1c43d8cd` | Bot3 acknowledged M2-CONTRACTS.md §3.1/§3.2, the verified 13-muscle scope, canonical Bot1 grammar with zero subdivisions, Bot2/Bot7 asset boundaries, frozen Codex title/skeletal identity, additive `getStructureLearningContent`, reviewed source IDs for every displayed fact, and no final M2 acceptance, merge, push, or destructive operation. |
| Bot4 | Additive viewer API, Codex props/attrs preserved, mounting decision, reduced motion. | **Acknowledged** with patch `4f6c935de7c5fd288d7049d274178bcc768a69ea` | Bot4 explicitly acknowledged §2.2 loader contract, §4.1 additive `M2ViewportProps`/E2E attrs, §4.2 Bot8 boundary, frozen Codex identity, no forbidden UI restoration, no destructive operations, ports `4185+` only with `4173` untouched, and no final M2 claim. |
| Bot7 | Additive curriculum graphics only, manifest/file match, no source/routing changes. | **Acknowledged** with patch `6dfccfe358adebb505c449b72b50b57c82c634d5` | Bot7 explicitly acknowledged `public/assets/curriculum/**` ownership, exact 16 diagram refs/manifest consistency with Bot3, reviewed provenance, no src/scripts/tests/package/title/Bot1–Bot4/Bot8/progress/challenge/CSS/obsolete-UI edits, no port binding with `4173` untouched, no destructive operations, and no final M2 claim. |
| Bot8 | Effects API only, one viewer-owned clock, no base-material mutation or app/viewer/CSS edits. | **Acknowledged** with final patch range `e03d321..a39f7d8` | Bot8 explicitly acknowledged §4.2 additive API boundary, shared `EffectClock`, reduced-motion/low-tier policy, effect-owned disposal without double-disposal, no base-material mutation, canonical IDs, no port binding with `4173` untouched, no destructive operations, and no final M2 claim. The original patch was REJECT-reviewed because its configs introduced a browser server/baseURL/port binding; Bot8 then published rework `a39f7d8` and explicitly acknowledged removal of all server/baseURL/port/URL coupling, a module-level spec with no browser/page/navigation, ports `4185+` only with `4173` untouched, no forbidden edits, no destructive operations, and no final M2 claim. Re-review returned ACCEPT and the range was applied as `9f784c`/`8768c2`/`5cde8c`. |
| Bot9 | Measurement harness, five raw runs, ports `4185+`, no estimated or premature muscular metrics. | **Acknowledged** with patch `e8f0ce7131c905984ea2909b3fb67b6d63d3a253`; ACCEPT-reviewed and applied as `225f42b3c098c13f3e3cd467200784dc695fc4b1` | Bot9 explicitly acknowledged exact `d3a3800` rebuild, byte-identical harness for `e03d321` and `d3a3800`, five raw runs with harness SHA and guards, ports `4187`/`4188` with `4173`/`4174`/`4184` untouched, no `webServer`/`baseURL`, no estimates or null-to-zero conversion, honest budget failures/no-claim items, Bot9-only surfaces, API-only cache with no runtime plumbing, no destructive operations, and no final M2 claim. |
| Kilo | Consumer patch rebuilt from Codex `e03d321`; Codex title/shell/skeletal source/tests preserved. | **Acknowledged** with final range `e03d321..a48c594` | Kilo explicitly acknowledged foundation rebuild, frozen Codex identity and chapter 1 direct entry, no obsolete UI restoration, Bot3-by-lessonId curriculum with Bot7 refs/sources, unchanged ChallengePhase/progress semantics, Bot4 muscular layer with no Bot8 mounting, lazy chapter-2 UI/curriculum with no static title-entry Three.js path, controlled layer state with `onLayerChange`, no port binding with `4173` untouched, no destructive operations, and no final M2 claim. The original `ea6869f` was REJECT-reviewed; rework `a48c594` returned ACCEPT and the full range was applied as `d04f2fc`/`d3a3800`. |
| Codex owner | Static-title/visual direction preserved; no restoration of obsolete ASCII/navigation. | Pending | None recorded. |
| Product owner/user | Final browser/visual acceptance at exact integrated SHA. | **Final approval recorded** | Reviewed `http://127.0.0.1:4186/` for `225f42b3c098c13f3e3cd467200784dc695fc4b1`, reported “all approved,” accepted disclosed D46/D47/D48 budget findings, and explicitly waived any separate Bot6 verdict artifact. |
| Bot10 | Integration evidence, destructive-review record, no merge/push/destructive operations. | **Acknowledged** through integration bridge `b1246cf6b71dc80b37ff8ec58102782e43c8d4f7` | Bot10 applied Bot1/Bot2 by provenance-preserving cherry-pick, wired mesh associations, reconciled D43, preserved Bot2 license bytes with `.gitattributes`, and recorded all source/destination SHAs in `ROLE-PATCH-STATUS.md`. No branch merge, remote push, reset, clean, stash, deletion, branch switch, or worktree removal was performed. No final M2 acceptance is claimed. |

Bot5 is advisory only; neither Bot5 nor Bot6 receives an implementation worktree. Bot6 Gate 0 approved the foundation.
The final QA gate was closed by explicit product-owner approval at exact HEAD
`225f42b3c098c13f3e3cd467200784dc695fc4b1`, with a separate Bot6 verdict artifact explicitly waived.

## 3. Gate statement

Role worktree creation is blocked until:

1. **Done:** Bot6 issued Gate 0 exact-SHA `APPROVE` for `e03d321` in `M2-BASELINE-VERDICT-CODEX.md`.
2. The 11 unresolved progress contract-coverage failures are dispositioned through product decision, amended tests, or
   module-level proof before final M2 acceptance.
3. Every role listed above records acknowledgement of the applicable frozen contracts.
4. No product director replacement foundation is announced.

Final QA gate closed: product owner granted final approval for exact HEAD
`225f42b3c098c13f3e3cd467200784dc695fc4b1` and explicitly waived any separate Bot6 verdict artifact.

Isolated role worktrees were assigned after Gate 0 approval; see `WORKTREE-ASSIGNMENTS.md`. Worktree assignment is not
patch acceptance. No patch may be applied to the integration candidate and no muscular integration may begin until the
remaining conditions are true and each patch is accepted by Bot10.
