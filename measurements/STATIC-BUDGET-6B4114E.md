**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

# Bot9 static byte and triangle budget audit - 6b4114e

Browser-free implementation increment for the Bot9 performance assignment. No browser, server, install, rebuild, candidate edit, merge or push was performed.

## Exact target and environment

| Item | Value |
| --- | --- |
| Official target | `integration/terminal-candidate` |
| Target HEAD | `6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd` |
| Checkout inspected read-only | `research-inputs/worktrees/an-atomized-terminal/m3-head-neck-integration` |
| Auditor | `scripts/audit-static-budget.mjs` v1.0.0, SHA-pinned target via `git rev-parse HEAD` |
| Node | v26.13.1, Windows |
| Run mode | unconstrained (no approved budgets exist yet), zero warnings |
| Raw JSON | `measurements/static-budget-6b4114e.json` |

## Measured totals

| Metric | Value |
| --- | ---: |
| Production `dist` files hashed | 159 |
| Production `dist` bytes | 79,234,667 |
| Entry chunk | `dist/assets/index-CAlL9LdK.js` |
| Entry chunk bytes | 937,751 |
| Entry chunk SHA-256 | `88597261513622e2a234b9a8b62066aaf472b42ee65e6077b4ec1f7d525096bd` |
| Source muscular GLB files parsed | 32 |
| Source muscular GLB bytes | 70,249,616 |
| Source muscular GLB triangles | 1,006,798 |
| Largest GLB | `muscular.glb`, 21,973,952 bytes, 304,936 triangles |

Triangles are counted from each GLB's embedded glTF JSON (indexed/non-indexed TRIANGLES divided by three, strips/fans use count minus two). No geometry is decompressed, split, mirrored or synthesized.

## Verification

- `node --test scripts/audit-static-budget.test.mjs`: 5 pass / 0 fail. Covers indexed and non-indexed triangle counts, strips/fans and ignored modes, malformed GLB rejection, production entry resolution from `dist/index.html`, and deterministic budget evaluation with null actuals failing.
- The auditor never launches a browser or server; it reads files and invokes `git rev-parse` only.
- The earlier M2 harness report (`measurements/BOT9-MEASUREMENT-REPORT.md`) was measured at candidate `d3a3800`. Its 300,608-byte title-JS transfer figure is **not comparable** to this 937,751-byte uncompressed entry-chunk file size at `6b4114e`; keep the SHAs distinct.

## Scope and next step

This is static evidence, not acceptance and not a budget verdict. Ordinary budget thresholds were not invented. When ONE ABOVE ALL / KILO / JUDGEMAN confirm the terminal entry contract and the single-browser slot is released to Bot9, rerun the adapted `scripts/measure-performance.mjs` already present at the target against a pinned SHA and compare like-for-like transfer bytes, frames and heap. No runtime, coverage, geometry, curriculum, CSS or visual component was changed by this increment.
