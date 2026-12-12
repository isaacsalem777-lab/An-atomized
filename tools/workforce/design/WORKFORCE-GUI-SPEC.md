# AN-ATOMIZED Workforce — Owner-Facing Design & Interaction Specification

Status: consultation deliverable. No Codex application files were modified.
Audience: Codex (application structure owner) + owner (final acceptance).
Binding: this spec targets the existing Electron shell at `checkout/ Workforce\desktop` and the loopback engine API in `engine/executive.py`. It introduces no new orchestration framework and no paid dependency.

---

## 1. Design thesis

The owner should open one window and understand the entire workforce in under five seconds, then act on it without a terminal. The interface is the product; the engine is its backend. Every panel maps to a real engine capability that already exists (specialists, backlog, objective decomposition, loopback control, verification), so the GUI is a composed view, not a mockup.

Three promises the UI must keep at all times:
1. **Legible** — current state is visible without reading reports.
2. **Controllable** — start / pause / resume / stop are always one click away.
3. **Honest** — verified, simulated, and failed states are visually distinct and never conflated.

---

## 2. Visual language

Reuse the established AN-ATOMIZED "Astral Chain" dark palette already shipped in `src/styles.css` so the command center feels native to the product the owner already knows.

### 2.1 Color tokens (from product, do not redefine)
| Token | Value | Use |
|---|---|---|
| `--void` | `#05070a` | App background |
| `--base` | `#0b111a` | Base panels |
| `--surface` | `#121a26` | Cards, rows |
| `--surface-raised` | `#192432` | Hover, active |
| `--structure` | `#273344` | Borders, dividers |
| `--text` | `#e8eaed` | Primary text |
| `--secondary` | `#9aa7b5` | Secondary text |
| `--quiet` | `#6b7a8c` | Muted labels |
| `--electric` | `#00d4ff` | Accent, active, focus |
| `--cyan` | `#4ed7e5` | Secondary accent, gradients |
| `--signal` | `#4caf50` | Verified / success |
| `--warning` | `#ff2d2d` | Failed / destructive |

### 2.2 Typography
- Font: `Manrope, system-ui, sans-serif` (matches product).
- Scale: display 1.7rem / title 1.1rem / body 0.95rem / label 0.8rem uppercase tracked.

### 2.3 Shape & motion
- Radius: 8px cards, 5px controls (matches product).
- Elevation via border + subtle gradient, not heavy shadows.
- Motion 120–180ms ease; respect `prefers-reduced-motion`.
- Status is never color-only: every state pairs color with icon + text.

---

## 3. Information architecture

Single window, left rail navigation, top status bar, main workspace, optional right inspector.

```
┌────────────────────────────────────────────────────────────┐
│ TOP BAR: objective summary · run state · model · clock · ⌂  │
├──────────┬──────────────────────────────────┬──────────────┤
│ LEFT RAIL│            WORKSPACE             │  INSPECTOR   │
│          │                                  │  (contextual)│
│ Overview │  (varies by section)             │              │
│ Agents   │                                  │              │
│ Tasks    │                                  │              │
│ Activity │                                  │              │
│ Models   │                                  │              │
│ Evidence │                                  │              │
│ Archive  │                                  │              │
│ Controls │                                  │              │
└──────────┴──────────────────────────────────┴──────────────┘
```

Left rail sections map 1:1 to required capabilities. Inspector is contextual: agent profile, task detail, model detail, or evidence viewer.

---

## 4. Sections (each bound to real engine data)

### 4.1 Overview (default landing)
- **Objective card**: current objective text (from `engine/muscular_objective.py` / submitted objective), decomposition status, progress bar (tasks done / total).
- **Org hierarchy** (compact): Supervisor node → specialist nodes (from `history/specialists.json`), each with availability dot (succeeded/failed/idle).
- **Live activity ticker**: last N events from engine status.
- **Run controls** (persistent): Start / Pause / Resume / Stop.
- Empty state: "No objective yet — submit one" with primary CTA.

### 4.2 Objective submission
- Single textarea (max 360 chars, matching `executive.py` `maxlength=360`), primary "Submit objective" button.
- On submit: POST to engine action endpoint; show decomposition result as a task list preview before commit.
- Validation errors shown inline in plain language (e.g., "Objective does not match an approved assignment scope" surfaced from `objective.decompose`).
- Operating-period control: start/stop time pickers (bounded autonomy), default 8h.

### 4.3 Agents (org hierarchy + profiles)
- Full org tree: Supervisor at root; specialists grouped by specialization (geometry, QA, integration, persistence, rendering, performance, curriculum, coordination, usability).
- Each node: name (e.g., "Bot2 HEPHESTUS"), specialization, provider badge (opencode/ollama), model badge, availability state.
- Click node → Inspector shows persistent profile: identity, specialization, configured role, session id, location (worktree path), model history, accumulated memory summary, conversation history.
- Identity is independent of model: changing model updates a field, never the identity.

### 4.4 Tasks (management + dependency DAG)
- Task list from decomposed objective (`depends_on` indices from `objective.py`).
- Each task: key, title, status (queued / granted / running / verifying / verified / failed), assignee, verification command.
- Dependency visualization: simple layered DAG (prereq → dependent), not a force graph.
- Grant discipline surfaced: a task cannot start without a grant; release precedes next grant (reuse LangGraph-worktree protocol semantics already in engine).
- Click task → Inspector: objective text, source windows, trusted regions, verification steps, result evidence link.

### 4.5 Activity (live development)
- Streaming log view (engine status + worker output), filterable by agent/task.
- Auto-scroll with pause-on-hover; "jump to latest".
- Errors rendered with plain-language explanation + expandable technical detail (accessible error explanations requirement).

### 4.6 Models (availability + routing)
- Table of models: provider, model id, role (supervisor/worker), availability, quota state, rolling success rate, avg latency.
- Supervisor model (local Ollama default) pinned at top.
- Automatic transition record: when routing fails over, a timeline entry shows from→to model with reason (outage / quota / performance).
- No paid usage: quota-exhausted models greyed with "free allowance exhausted" label.

### 4.7 Evidence (verification)
- Per verified task: verification command, exit status, artifact hash (SHA-256, matching existing receipt style), reviewer verdict (JUDGEMAN/peer).
- Clear badge taxonomy: **Verified** (green, real test passed) vs **Simulated** (amber, dry-run) vs **Failed** (red). Never conflate.
- Link to build artifact path.

### 4.8 Archive
- Repository of past objectives + outcomes: objective text, date, task count, verified count, final state.
- Read-only; restore is not implied.

### 4.9 Controls (operational)
- Start / Pause / Resume / Stop (also persistent in top bar).
- Operating period config.
- Concurrency setting (default 1–2, resource-aware; upper bound shown, not promised).
- Bounded retries / execution limits display.
- Destructive/external actions require explicit confirmation (scoped authorization, not disabled security).

---

## 5. Key interactions

| Action | Result |
|---|---|
| Submit objective | Engine decomposes → task DAG preview → commit |
| Click agent | Inspector: profile + memory + conversation |
| Click task | Inspector: scope + verification + evidence |
| Start/Pause/Resume/Stop | Immediate engine control, state reflected in top bar |
| Model failover | Timeline entry + toast, non-blocking |
| Verification complete | Evidence card updates, badge changes to Verified |
| Destructive action | Confirmation dialog naming the action and scope |

No routine action requires a terminal, JSON, or script.

---

## 6. Honest-state rules (non-negotiable)

1. Simulated success is amber and labeled; never shown as verified.
2. Failed worker output is red with explanation; never silently retried into "success".
3. Model capacity is shown as measured, never as promised (concurrency upper bound is advisory).
4. Owner acceptance is the only path to "workforce complete"; the app never self-declares completion.

---

## 7. Coordination contract with Codex

- This spec is read-only with respect to `checkout/ Workforce`. Implementation of the GUI is deferred until Codex publishes the application structure (Electron main/renderer split, IPC or loopback binding, data directory).
- Requested from Codex to unblock GUI work:
  1. Confirm renderer framework (plain HTML/JS vs React) and asset location.
  2. Confirm whether the renderer talks to `executive.py` via loopback HTTP (preferred, already token-protected) or via Electron IPC.
  3. Confirm the data directory for `specialists.json`, `muscular-backlog.json`, history, and checkpoints so panels bind to real files.
  4. Confirm the action endpoint names under `/action/<name>` for start/pause/resume/stop/submit.
- GUI responsibilities I am best suited to own: Sections 4.1–4.9 renderer, visual system (§2), interaction spec (§5), honest-state rules (§6). I will not modify engine, data, or Codex app files.

---

## 8. Acceptance evidence (how the owner will judge)

- Owner launches app → sees Overview with real objective + org chart within 5s.
- Owner submits objective → sees decomposition → one task completes end-to-end with Verified evidence.
- Owner pauses/resumes/stops → state changes immediately, no terminal.
- Owner inspects any agent → persistent identity + history, model change does not reset identity.
- Owner sees model failover recorded with reason.
- No simulated state is ever displayed as verified.
