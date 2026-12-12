# BOT8 handoff — Codex effects adaptation

Branch `bot8/codex-effects-adaptation` is a role-local contribution based on the approved foundation `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`. It adapts only a narrow API-only subset of the historical BOT8 effects for Codex's current architecture.

Full contract, module verdicts, integration instructions, and verification notes: `docs/BOT8_EFFECTS_HANDOFF.md`.

## Summary

- Delivered: subscriber-only `EffectClock`, explicit effect resource ledger, explicit reduced-motion/tier policy, static selection outline, reviewed-data-gated attachment/action factories, narrow barrel, module-level verification, and handoff docs.
- Excluded: hologram, scan sweep, atmosphere, glow shell, muscle surface material, layer crossfade, anatomical-uniform highlight, technical scan, isolation transition, and old standalone preview pages/barrels.
- No Codex, Bot4, Bot10, anatomy-data, viewer, CSS, or product test file was edited. No merge or push.
- Anatomy markers/action arrows remain data-gated no-ops: `e03d321` has no reviewed muscle coordinate dataset. Test fixtures use non-canonical `fixture:*` sentinels only to prove pass-through; they are not anatomy IDs, muscle subdivisions, or action tokens. Callers must supply canonical IDs from the anatomy data owners.
- Verification: `npm run typecheck` exit 0; `npm run build` exit 0; `npx playwright test --config=playwright.bot8.config.ts` → 7 passed. The scoped config is module-level only: no browser, browser server, URL override, or port binding.
- Teardown: when a selection outline is attached to a source mesh, remove BOT8 effect children before viewer-owned recursive disposal; dispose only BOT8-owned resources and unsubscribe from the clock.
- Bot4 mount acceptance, Bot1/Bot2 reviewed data, Bot10 integration, and Bot6/Bot9 verdicts remain pending. No final M2 acceptance is claimed.
