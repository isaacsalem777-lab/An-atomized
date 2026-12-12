"""Persistent agent identity memory that survives model and session changes.

The workforce keeps specialist identities (Bot3 GODSEEKER, Bot10 SOVERIGNSPUNISHMENT,
Bot6 JUDGEMAN, ...) independent of the inference model bound to them. This module
stores a small, append-only memory per agent id so accumulated knowledge is
replayed into a new session when the agent is activated again, even after a model
switch or a fresh shift.

Storage is a single JSON file under the run runtime directory. Writes are atomic
and bounded so a long-running installation cannot grow without limit.
"""

import json
import os
from pathlib import Path


MAX_ENTRIES = 200
MAX_TEXT = 4000


def _path(root):
    return Path(root) / "agent-memory.json"


def _read(path):
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return value if isinstance(value, dict) else {}


def _write(path, value):
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False), encoding="utf-8")
    os.replace(temp, path)


def record(root, agent_id, entry):
    """Append one memory entry for an agent and return the updated memory list."""
    if not isinstance(agent_id, str) or not agent_id:
        raise ValueError("An agent id is required to record memory.")
    if not isinstance(entry, dict):
        raise ValueError("A memory entry must be an object.")
    text = str(entry.get("text", ""))[:MAX_TEXT]
    item = {
        "turn": entry.get("turn"),
        "model": entry.get("model"),
        "role": entry.get("role"),
        "objective": str(entry.get("objective", ""))[:200],
        "text": text,
    }
    path = _path(root)
    store = _read(path)
    entries = store.get(agent_id, [])
    entries.append(item)
    store[agent_id] = entries[-MAX_ENTRIES:]
    _write(path, store)
    return store[agent_id]


def recall(root, agent_id):
    """Return the retained memory entries for an agent (oldest first)."""
    if not isinstance(agent_id, str) or not agent_id:
        raise ValueError("An agent id is required to recall memory.")
    return _read(_path(root)).get(agent_id, [])


def context(root, agent_id, limit=8):
    """Return a compact context block to seed a newly activated session."""
    entries = recall(root, agent_id)[-limit:]
    if not entries:
        return ""
    lines = []
    for item in entries:
        label = item.get("role") or item.get("model") or "prior"
        lines.append(f"- [{label}] {item.get('text', '')}")
    return "Accumulated memory for this identity:\n" + "\n".join(lines)
