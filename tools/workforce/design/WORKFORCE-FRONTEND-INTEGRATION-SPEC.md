# AN-ATOMIZED Workforce — Frontend Integration Requirements

Status: consultation deliverable. No Codex application files modified. No competing interface started. Engine and `WORKFORCE-GUI-SPEC.md` preserved.
Purpose: define how an existing open-source frontend could connect to the current Python engine, Electron shell, persistent agent data, and operational controls — so Codex can evaluate adoption without rework.

---

## 1. Current application integration surface (verified read-only)

The app at `checkout/ Workforce\desktop\resources\app` is a **plain HTML/CSS/JS renderer** (no framework, no bundler) inside Electron. The contract an adopted frontend must satisfy is fixed by these files:

### 1.1 Electron shell (`main.cjs`)
- Serves the renderer from a custom `workforce://desk/` protocol with a **strict CSP**: `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`.
- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`.
- Exposes a **fixed IPC allowlist** (only these five):
  - `workforce:snapshot` → `workforce.snapshot()`
  - `workforce:start` → `workforce.start(value)`
  - `workforce:control` → `workforce.control(action)`
  - `workforce:details` → `workforce.describe(row)`
  - `workforce:open-evidence` → opens the evidence folder
- Any adopted frontend must speak **only** through these five IPC calls (via `preload.cjs` `window.workforce`), or Codex must extend the allowlist deliberately.

### 1.2 Preload bridge (`preload.cjs`)
`window.workforce` is frozen and exposes exactly: `snapshot()`, `start(value)`, `control(action)`, `details(id)`, `openEvidence(id)`. No arbitrary IPC, no `fetch` to the engine from the renderer.

### 1.3 Engine bridge (`service.cjs`)
- Spawns `setup/python/Scripts/python.exe engine/desktop_run.py <runDir>` per shift (one owned child at a time).
- Reads/writes **file-based run records** under `data/runs/<32-hex-id>/`: `run.json`, `request.json`, `outcome.json`, `plan.json`, `checks.json`, `runtime/latest-heartbeat.json`, `runtime/checkpoints.sqlite`, `activity.ndjson`, `launcher.log`.
- `snapshot()` returns the whole UI state: `{ current, history, archives, agents, ready, provider, resources, baseline }`.
- Inference probe is **hardcoded** to `http://127.0.0.1:11434/api/tags` and `provider.model = 'qwen2.5-coder:14b'`.
- Agent roster is read from `history/specialists.json`; archives from `history/gameplay-acceptance.json`.

### 1.4 Renderer contract (`renderer.js`)
- Calls `window.workforce[operation](value)` and expects `{ ok, value }` / `{ ok:false, error }`.
- Polls `snapshot()` and re-renders; all state is derived from the snapshot, not from direct engine access.

**Consequence:** the engine is **not** an HTTP server the frontend can call. It is a file/IPC contract. Any adopted open-source UI must be adapted to this contract, not the reverse.

---

## 2. What an adopted open-source interface must provide

A candidate frontend (e.g., a lightweight dashboard/agent-console) must be evaluated against these hard requirements:

1. **Framework-agnostic build output.** Must produce static `index.html` + `style.css` + `renderer.js` servable from `workforce://` under the strict CSP (no remote scripts, no inline eval, no external fonts/CDN).
2. **Adapter layer, not a rewrite.** Must allow a thin adapter that maps its data model to the five IPC calls. If it assumes REST/WebSocket, an adapter must bridge IPC↔its transport without adding a server.
3. **No new runtime dependency in the sandbox.** Renderer runs sandboxed; the adapter must use only `window.workforce`.
4. **State model compatible with `snapshot()`.** Its views (agents, tasks, activity, evidence, controls) must map onto `snapshot.current/history/agents/archives/provider/resources`.
5. **Evidence viewer compatibility.** Must render the file-based evidence (`plan.json`, `checks.json`, `outcome.json`, `activity.ndjson`) and defer folder-open to `openEvidence`.
6. **License and zero-cost.** Open-source, no paid service, no telemetry that phones home (CSP already blocks it).
7. **Accessibility parity.** Must keep the existing ARIA/roles and keyboard behavior the current renderer has.

---

## 3. Connection design (preserving engine + GUI spec)

```
Adopted OSS frontend (static build)
        │  (adapter: view-model → IPC)
        ▼
preload.cjs  window.workforce {snapshot,start,control,details,openEvidence}
        │
        ▼
main.cjs  IPC allowlist (unchanged)
        │
        ▼
service.cjs  (unchanged)  ──spawn──▶ engine/desktop_run.py
        │                                   │
        └── file records (data/runs/*) ◀────┘
```

- **Persistent agent data:** `history/specialists.json` (read-only source), `data/runs/*/runtime/checkpoints.sqlite` (per-run). The frontend reads agents via `snapshot.agents`; it must not write these directly.
- **Operational controls:** `start` / `control(pause|resume|stop)` only. The adapter maps UI buttons to these; no new control surface.
- **Model/availability data:** currently `snapshot.provider` (Ollama 11434 + hardcoded model). Per `WORKFORCE-INFERENCE-SPEC.md`, this should be extended by Codex to a richer `/models` shape; the adapter must tolerate both the current and extended shapes (defensive mapping).

---

## 4. Required Codex decisions (integration contract)

To let an adopted frontend land without rework, Codex should confirm:
1. **Renderer framework policy:** keep plain JS, or allow a bundled static build (still `script-src 'self'`)? This determines whether an OSS UI can be dropped in or must be re-built to plain JS.
2. **IPC allowlist extension:** will Codex add read-only endpoints (e.g., `models`, `agents` detail) to `main.cjs`, or must the adapter live entirely within the five existing calls?
3. **`snapshot()` shape ownership:** confirm the adapter may read but not mutate the snapshot; confirm the extended `provider`/models shape from the inference spec.
4. **Evidence schema stability:** confirm `plan.json`/`checks.json`/`outcome.json`/`activity.ndjson` field names are frozen for the frontend.
5. **CSP constraints:** confirm no external assets are permitted (they are not, per current CSP), so the OSS UI must be fully self-hosted.

---

## 5. Evaluation checklist for Codex's candidates

For each open-source interface Codex researches, score:
- Static-build + CSP compatibility (blocker if fails).
- Adapter size to the five IPC calls (smaller is better).
- View coverage vs. GUI spec §4 (Overview/Agents/Tasks/Activity/Models/Evidence/Archive/Controls).
- License + zero-cost + no telemetry.
- Accessibility parity.
- No new orchestration framework or server.

---

## 6. My role and non-overlap

I own the **GUI specification** (`WORKFORCE-GUI-SPEC.md`) and the **view-model/adapter contract** (§2–§3 above). I will not implement a competing interface. Once Codex selects a candidate and publishes the framework/IPC decision (§4), I will map the GUI spec's sections onto the chosen frontend's components and define the adapter. No engine, credential, or Codex app file will be modified by me.
