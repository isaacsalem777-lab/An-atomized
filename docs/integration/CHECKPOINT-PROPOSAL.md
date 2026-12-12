# Exact checkpoint proposal — Codex product delta only

Prepared: 2026-11-25  \nRole: Bot10, Chief Integration Architect  \nStatus: **AUTHORIZED by product director on 2026-11-25; EXECUTED by the delegated Codex owner**. Bot10 did not stage or commit.

Result: clean checkpoint commit `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`, parent
`0b8dd332698f3e6928eadbaf35ab65c2f9484221`, subject `Checkpoint Codex title and skeletal challenge polish`. Bot10
independently re-read `HEAD`, parent, commit paths, and clean `git status`; all matched the proposal.

A 2026-11-25 re-inspection under the mandatory foundation directive found the Codex worktree clean at that moment: no
modified, staged, or untracked entries; `git diff` and `git diff --cached` were empty. A later read-only check during
fresh Bot6 verification observed untracked QA artifacts `playwright.bot6foundation.config.ts`,
`playwright.bot6targeted.config.ts`, and `tests/bot6-codex-targeted.temp.spec.ts`. They are not product source and are
excluded from the 9 committed paths below. No further Codex product mutation is authorized by this document.

This is the reproducible checkpoint proposal for foundation stabilization. It preserves the complete Codex visual and
gameplay direction and includes **only reviewed Codex product changes**. Temporary QA artifacts and all side-contribution
work are excluded.

## 1. Candidate and current observed state

```text
Worktree: research-inputs/worktrees/an-atomized-p0\An-Atomized
Branch:   codex/an-atomized-p0
HEAD:     0b8dd332698f3e6928eadbaf35ab65c2f9484221
Subject:  Checkpoint the redesigned Skeleton challenges
```

`git status --porcelain=v1 --untracked-files=all` on 2026-11-25 returned exactly **9 entries**:

```text
 M public/assets/visual/ASSET_MANIFEST.md
 M src/App.tsx
 M src/components/ChapterGrid.tsx
 M src/components/SkullChallenge.tsx
 M src/data/skeletalLessons.ts
 M src/styles.css
 M tests/skeletal-regions.spec.ts
 M tests/ui-audit.spec.ts
?? public/assets/visual/title-skull.webp
```

The previously observed untracked `playwright.bot6verify.config.ts` is **no longer present**. It was a temporary QA
config targeting port `4192` and is explicitly excluded. `test-results/**`, `dist/**`, and `node_modules/**` are ignored
runtime artifacts and are also excluded.

`git diff --no-ext-diff --stat` of the 8 modified files:

```text
public/assets/visual/ASSET_MANIFEST.md |   4 +
src/App.tsx                            |  30 ++++++-
src/components/ChapterGrid.tsx         |   7 +-
src/components/SkullChallenge.tsx      |  51 ++++++------
src/data/skeletalLessons.ts            |  24 +++++-
src/styles.css                         | 141 ++++++++++++++++++++-------------
tests/skeletal-regions.spec.ts         |  33 +++++++-
tests/ui-audit.spec.ts                 |  13 +++
8 files changed, 210 insertions(+), 93 deletions(-)
```

## 2. Exact file identity

These hashes were recomputed on 2026-11-25 and match the prior identity record. No file changed between the two surveys.

| Path | Git blob | SHA-256 |
|---|---|---|
| `public/assets/visual/ASSET_MANIFEST.md` | `832b722e20b7b15e0ef9f657c465cc27a978b7aa` | `86088369c6b00df5bf3e17dd68ceb653019ce7051b5e246d3f1c1680d72a4134` |
| `src/App.tsx` | `463b477166004d88ff0f2fbc38b3aef54864a46d` | `8b9616b9194c0fa720ee77e568046c8c2713e4830c2473afb7dd819056437e49` |
| `src/components/ChapterGrid.tsx` | `ee070f835bb8bfb2bf8f2d7a3efa59990074b99b` | `ed529e6f204b8bb8cbcfcdc9ba0ac8fd3906d36e5110abf1e8f9e1f235444992` |
| `src/components/SkullChallenge.tsx` | `259f74ec67ac82f447b3d1127badf0b2f3066e80` | `7d20be24c53d90ee2ad7b5ef76d260a07c5eead28e6198b516e681834e94f9e0` |
| `src/data/skeletalLessons.ts` | `ed58256bfd6979f03b464e0bcfb7df07702e6bb2` | `c071cd5f8c43baf5f3b1414c52f7b3f2c315b2d96feda8d6c66710aea07feb49` |
| `src/styles.css` | `ffb0f762cccf559b41f0af42e40de3fad9fa15a6` | `f8d276d22a2491e1d8a0d763a6e226a79f764f522ff1a63f34f52c4149b33420` |
| `tests/skeletal-regions.spec.ts` | `333089cac5ff4ae396987ff541ea019165669bb8` | `b8a931465f1733866f471ad17300cd206e24c2a8c2aa3e99291bfec53d523381` |
| `tests/ui-audit.spec.ts` | `5ccc0859df0c7d33f68829969ac6ce87f264e822` | `2526c8e1086fc087a8ba475d72b7853669735f2302b239e67bcf01170276c496` |
| `public/assets/visual/title-skull.webp` | `d72ffaab1b27e9cd34203c330a9639d7521303df` | `7a05ab4815cf3fb82e14e277ee96b05b90b23c7d5ea0263ce1e94ce76660aa46` |

These 9 paths are the complete checkpoint set.

## 3. Proposed commit

Authorized owner: Codex owner, not Bot10. Proposed branch: `codex/an-atomized-p0`. Proposed parent: `0b8dd33`.

Proposed subject:

```text
Checkpoint Codex title and skeletal challenge polish
```

Proposed body:

```text
Preserve the authorized Codex visual and gameplay direction.

- Add title telemetry and the attributed BodyParts3D skull specimen.
- Refine locked chapter presentation.
- Preserve right/left hand identification order in the skeletal challenge.
- Update scoped tests for the static title, full-viewport canvas, and hand targets.

Product-owner static-title waiver: docs/integration/PRODUCT-OWNER-AMENDMENT.md.
No temporary QA artifacts are included.
```

Execution was authorized and completed exactly as proposed on 2026-11-25. The only mutation was a commit on
`codex/an-atomized-p0` containing exactly the 9 paths in Section 2. Bot10 did not stage or commit them.

## 4. Reproducible pre-commit verification

Run from the Codex worktree. All commands are read-only until the optional staging line, which remains unauthorized.

```powershell
$wt = 'research-inputs/worktrees/an-atomized-p0/An-Atomized'
git -C $wt status --porcelain=v1 --untracked-files=all
git -C $wt diff --no-ext-diff --stat
git -C $wt diff --no-ext-diff --check
git -C $wt rev-parse HEAD

# Required result before any commit:
# HEAD = 0b8dd332698f3e6928eadbaf35ab65c2f9484221
# status = exactly the 9 entries listed in Section 1
# no playwright.bot6verify.config.ts entry

# Verify each working file hash before staging:
git -C $wt hash-object -- <path>
Get-FileHash -LiteralPath (Join-Path $wt '<path>') -Algorithm SHA256
```

If any hash differs, this proposal is void and the identity table must be regenerated.

## 5. Explicit exclusions

The checkpoint must not include:

- `playwright.bot6verify.config.ts` — temporary Bot6 QA config, already absent.
- `test-results/**`, `dist/**`, `node_modules/**` — ignored runtime/QA artifacts.
- Bot10 integration docs in `research-inputs/worktrees/bot10-integration`.
- Bot4 `135f49d`, Bot7 `6479959`, Bot8 `6ad5413`/`c4c04fb`, Bot9 `094dded`, Bot2/Bot1 registry work, and Kilo
  scaffolding. These remain isolated until interface reconciliation and baseline approval.
- Any change to `master`, `main`, remote refs, or any other worktree.
- Any restoration of the removed ASCII scene; the product owner waived it for this exact foundation.

## 6. Post-commit acceptance

After the owner creates the commit:

1. Record the new exact SHA in `M2-BASELINE-VERDICT.md` or a new bot10 baseline record.
2. Verify `git status --porcelain=v1 --untracked-files=all` contains no product entries; ignored artifacts may remain.
3. Verify the commit diff contains exactly the 9 paths and no QA artifact.
4. Re-run typecheck/build and the full Playwright suite against the new SHA using a port `4185+`.
5. Bot6 classifies the 45 pass / 37 fail run and issues a fresh `APPROVE`/`REJECT` against the new SHA.
6. Only then may contract freeze and isolated role integration begin. No merge or push is authorized.

## 7. Authorization request

Bot10 requests one of these decisions:

- **Authorize exact commit:** Codex owner creates the Section 3 commit from the 9 Section 2 paths after hash
  verification.
- **Keep named patch baseline:** no commit; Bot6 may evaluate the exact dirty delta defined by Section 2 hashes, with
  QA artifacts excluded.
- **Other:** name the exact paths/hashes to add or remove before any commit.

Bot10 will not choose, stage, commit, or modify the Codex worktree without that decision.
