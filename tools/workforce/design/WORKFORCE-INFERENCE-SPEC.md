# AN-ATOMIZED Workforce — Inference Availability & Model Routing Specification

Status: consultation deliverable. No Codex application files modified. No credentials changed. No charges incurred. No provider restrictions circumvented. No orchestration framework added.
Scope: inventory (secrets never reproduced), zero-cost determination, misconfiguration/quota findings, role suitability, automatic switching design, and engine-capability assessment with integration requirements.

---

## 1. Inventory of authorized inference resources (secrets redacted)

### 1.1 Local models (Ollama, port 11434 — verified live)
| Model | Size | Context | Capabilities | Source |
|---|---|---|---|---|
| `qwen2.5-coder:14b` | 9.0 GB | 32768 | completion, tools, insert | `ollama list` + `/api/tags` |
| `qwen2.5-coder:7b` | 4.7 GB | 32768 | completion, tools, insert | same |
| `qwen3:4b` | 2.5 GB | 262144 | completion, tools, thinking | same |

All three are local, free, and require no network. This is the only **guaranteed zero-additional-cost** inference available right now.

### 1.2 Cloud "free" models referenced by the engine
`engine/workflow.py:31` — `FREE_MODELS = {big-pickle, iceman-free, seaglass-alpha-free, tidepool-alpha-free}`. These are OpenRouter `:free` tier models used by the specialists. They are zero-cost but **not guaranteed available** (free-tier rate limits, shared quota, and the owner-reported exhaustion of the free OpenCode allowance).

### 1.3 Provider configuration present
- Root `opencode.json`: `model = openrouter/particle-ai/particle-1:free` (a free-tier cloud model).
- Global `~/.config/opencode/opencode.json`: defines two Ollama providers — `ollama` at `127.0.0.1:11435` (models `qwen3.6:35b-a3b*`) and `ollama-11434` at `127.0.0.1:11434` (models `qwen2.5-coder:14b`, `qwen3:4b`).
- `engine/cloud-opencode.json`: Ollama-only profile pinned to `ollama/qwen2.5-coder:7b` at `127.0.0.1:11434`, with a deny-by-default policy allowing only the `ollama` provider and integration.

### 1.4 Credentials
- No provider API keys found in environment variables (checked names only).
- No `auth.json` present in either standard OpenCode auth location.
- **Security finding (not a secret value):** `~/.config/opencode/service.json` contains a plaintext `password` field. I did not reproduce it. Recommend the owner rotate it and move it to a secret store; the GUI must never display it.

---

## 2. Genuinely zero-additional-cost automated inference

| Resource | Zero-cost? | Automated? | Notes |
|---|---|---|---|
| Ollama local (3 models) | **Yes** | **Yes** | No network, no quota, no key. The dependable floor. |
| OpenRouter `:free` tier | Yes (free tier) | Yes, but rate-limited | Subject to shared quota + exhaustion; not dependable alone. |
| Any paid provider | No | — | Excluded by owner constraint. |

**Conclusion:** Only the local Ollama tier is *unconditionally* zero-cost and automatable. Cloud free-tier is a bonus when available, never the dependency.

---

## 3. Configuration errors, unavailable models, quota, shared limits

1. **Port mismatch / unavailable models.** Global config advertises `qwen3.6:35b-a3b` and `qwen3.6:35b-a3b-16k` on `127.0.0.1:11435`, but **port 11435 is unreachable** and those models are **not installed** (`ollama list` shows only the three on 11434). Any route to `11435` or `qwen3.6:*` will fail. This is a confirmed configuration error.
2. **Shared free-tier quota.** `big-pickle`, `iceman-free`, `iceman-free`, `seaglass-alpha-free`, `tidepool-alpha-free` are shared across all 11 specialists. Concurrent use exhausts the shared allowance (the owner-reported failure). The engine already detects HTTP 429 and backs off (`workflow.py` `provider-backoff`), but there is no cross-agent quota budget.
3. **Model/agent mismatch.** `specialists.json` shows most specialists bound to `big-pickle`/`iceman-free` (cloud free-tier) with `availability: failed`, while the dependable local models sit unused as fallback. The routing is inverted: it prefers the unreliable tier.
4. **Plaintext service credential** (see §1.4) — security misconfiguration.
5. **No `gh` CLI, no cloud auth** — cloud provider verification cannot be automated from this shell; treat cloud availability as observed-at-runtime only.

---

## 4. Role suitability

| Role | Recommended model | Rationale |
|---|---|---|
| **Supervision** (decompose, schedule, route) | `qwen2.5-coder:14b` (local) | Largest local context (32k), tool-capable, dependable; must never depend on free-tier. |
| **Implementation** | `qwen2.5-coder:14b` primary; `qwen2.5-coder:7b` for small scoped patches | Code-specialized, tool+insert capable. |
| **Research** | `qwen3:4b` (local, 262k context) | Huge context for source ingestion; thinking capability. |
| **Independent review** | `qwen2.5-coder:7b` on a *different* model than the implementer | Independence requires model diversity; reviewer must not share the implementer's model. |
| **Burst / overflow** | OpenRouter `:free` (`big-pickle` etc.) | Only when local tier is saturated and quota is confirmed available; never a dependency. |

Rule: **supervisor and reviewer must be on different models** to preserve review independence.

---

## 5. Automatic model switching design (identity- and context-preserving)

### 5.1 What already exists (assessed, not proposed)
`engine/workflow.py` already implements a substantial routing layer:
- `FREE_MODELS` / `LOCAL_FALLBACKS` sets and `local_model()` selection.
- `select_worker(role, turn)` with persisted `.route.json` (session affinity), idle/occupied detection, and alternate candidates.
- `ask(...)` with `provider_attempt` escalation (0 = primary cloud, 2 = local fallback), 429 backoff with `retryAfterMs`, `provider-fallback` event, and profile restore (`restore_profile`).
- `ollama_only` mode that hard-pins to an approved loopback Ollama server and rejects other models.

**Assessment:** the engine can already switch models on 429/failure and preserve the session. What is missing is (a) performance-based routing, (b) a shared quota budget, (c) specialization-aware primary selection, and (d) GUI-surfaced transition records.

### 5.2 Recommended routing policy (to add, not replace)
1. **Primary by role** (§4 table), not a single global model.
2. **Availability gate before dispatch:** probe the chosen endpoint (`/api/tags` for Ollama) and skip models that are unreachable or not installed (fixes §3.1).
3. **Quota budget:** a per-provider token bucket for free-tier shared across agents; when exhausted, route to local before the free tier, not after.
4. **Escalation ladder:** primary(role) → alternate(role) → local fallback → park task (never infinite retry). Reuse existing `provider_attempt` mechanism.
5. **Performance tracking:** record per-model success rate, latency, and 429 rate in a rolling table (new `model-stats.json`); supervisor uses it to demote chronically failing models.
6. **Identity/context preservation:** switching updates only the model binding on the persistent agent record and the session's model field (`/model` POST already used in `workflow.py:380`); agent id, memory, and conversation history are untouched. The `.route.json` session affinity is retained across switches.
7. **Transition record:** every switch emits a structured event `{from_model, to_model, reason, agent, request}` for the GUI timeline (the engine already emits `provider-fallback`; extend with `from_model` and `reason`).

### 5.3 What NOT to add
- No new orchestration framework. LangGraph + the existing OpenCode session API is sufficient.
- No paid provider. No credential changes. No circumvention of free-tier limits (backoff and budget, not evasion).

---

## 6. Integration requirements (contract with Codex)

The GUI (per `WORKFORCE-GUI-SPEC.md` §4.6 Models, §4.5 Activity) needs:
1. **Read-only model status endpoint** exposing: provider, model id, role, availability (reachable/installed), quota state, rolling success rate, avg latency. Source: extend `executive.py /status` or add `/models`.
2. **Transition feed:** the structured switch events from §5.2.7 surfaced in the activity stream.
3. **Read-only stats file contract:** `model-stats.json` schema (model → {success, latency_ms, rate_429, last_ok}) owned by the engine; GUI reads only.
4. **Confirmation of the Ollama port** the engine will standardize on (11434 is live; 11435 is dead and its models are absent). Recommend the engine drop 11435/`qwen3.6:*` until those models are actually installed.
5. **Security:** GUI must never render `service.json` or any secret; the plaintext credential should be rotated by the owner and moved out of the config tree.

I am best suited to own the routing-policy logic (§5.2) and the model-status/transition data contract (§6.1–6.3). Implementation is deferred until Codex publishes the integration contract (endpoint names, stats schema, port decision).

---

## 7. Acceptance evidence
- A task whose primary model is unreachable is routed to an installed local model with a visible transition record.
- No agent loses identity, memory, or conversation when its model changes.
- Free-tier exhaustion triggers local routing *before* the free tier, with a quota-budget event.
- Supervisor and reviewer are never on the same model.
- No paid call is ever made; no secret is displayed; no provider limit is evaded.
- `qwen3.6:*` / port 11435 are not routed to until installed and reachable.
