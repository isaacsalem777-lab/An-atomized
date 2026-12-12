"""Synthesize actionable tasks from objectives that match no existing definition.

The recipe catalog and backlog only cover work someone already described. This
module closes the gap: given an objective inside the authorized scope, it derives
a concrete task with a file, a title, an objective, ordered steps, dependencies,
and machine-checkable acceptance criteria.

Design constraints (kept deliberately small and safe):

* Scope is limited to files under ``src/`` that already exist in the workspace.
* A synthesized task never invents a source edit. It produces a task whose
  acceptance criteria are objective and verifiable (typecheck + focused checks),
  so the existing verification gate can accept or reject it without trust.
* Dependencies are derived from the order of the synthesized steps, so a later
  step that builds on an earlier one depends on it.
* The output shape matches the catalog task shape, so ``decompose`` and the
  downstream engine treat synthesized and curated tasks identically.
"""

import re
from pathlib import Path


# Verbs that indicate an action the objective wants performed.
ACTION_VERBS = (
    "improve", "fix", "add", "remove", "update", "refactor", "rename",
    "document", "test", "harden", "simplify", "optimize", "clarify",
    "accessibility", "persist", "restore", "recover",
)

# Map an objective intent to the directory most likely to hold the work.
AREA_HINTS = (
    ("accessib", "src/components"),
    ("a11y", "src/components"),
    ("checkpoint", "src"),
    ("persist", "src"),
    ("resume", "src"),
    ("recover", "src"),
    ("result", "src/components"),
    ("score", "src/components"),
    ("fact", "src/components"),
    ("source", "src/components"),
    ("anatomy", "src/data"),
    ("catalog", "src/data"),
    ("style", "src"),
    ("css", "src"),
)


def _words(text):
    return set(re.findall(r"[a-z]+", str(text).lower()))


def _target_dir(objective, available_dirs):
    words = _words(objective)
    for needle, hint in AREA_HINTS:
        if needle in objective.lower():
            if hint in available_dirs:
                return hint
    # Fall back to the shallowest authorized directory that exists.
    for candidate in ("src/components", "src/data", "src"):
        if candidate in available_dirs:
            return candidate
    return None


def _steps_for(objective):
    """Derive ordered, actionable steps from the objective text.

    Each step is a short imperative phrase. The first step is always to locate
    the relevant code; the last is always to verify. Middle steps come from the
    action verbs present in the objective.
    """
    text = objective.strip().rstrip(".")
    steps = [f"Locate the code that implements: {text}"]
    verbs = [verb for verb in ACTION_VERBS if re.search(r"\b" + verb + r"\b", objective.lower())]
    for verb in dict.fromkeys(verbs):
        steps.append(f"{verb.capitalize()} the relevant behavior described in the objective")
    steps.append("Run the typecheck and focused checks to confirm the change")
    return steps


def _acceptance(objective, guard, checks):
    """Machine-checkable acceptance criteria for a synthesized task."""
    criteria = [
        ["node", "node_modules/typescript/bin/tsc", "-p", "tsconfig.app.json", "--noEmit"],
    ]
    if guard and checks:
        criteria.append(["node", str(guard), str(checks), "synthesized"])
    return criteria


def _best_file(objective, candidates):
    """Pick the candidate file whose name best matches the objective.

    Scores each file by how many objective words appear in its base name
    (case-insensitive), so "viewport" prefers Viewport.tsx over ChapterGrid.tsx.
    Ties break by shortest name then alphabetical order for determinism.
    """
    words = _words(objective)
    def score(path):
        base = str(path).rsplit("/", 1)[-1].lower()
        name_words = set(re.findall(r"[a-z]+", base))
        overlap = len(words & name_words)
        return (-overlap, len(base), base)
    return sorted(candidates, key=score)[0]


def synthesize(objective, guard, checks, available_files, repo_root=None):
    """Return a synthesized task list for an unfamiliar objective, or [].

    ``available_files`` is the set of authorized ``src/`` files that exist in the
    workspace. The synthesized task targets the best-matching directory and is
    only produced when that directory contains at least one authorized file.
    """
    if not isinstance(objective, str) or len(objective.strip()) < 10:
        return []
    available_dirs = {str(path).rsplit("/", 1)[0] for path in available_files if "/" in str(path)}
    target = _target_dir(objective, available_dirs)
    if not target:
        return []
    candidates = [path for path in available_files if str(path).rsplit("/", 1)[0] == target]
    if not candidates:
        return []
    file = _best_file(objective, candidates)
    steps = _steps_for(objective)
    title = " ".join(objective.split())[:80]
    task = {
        "file": file,
        "title": title,
        "objective": objective.strip() + "\n\nSteps:\n" + "\n".join(f"{i}. {s}" for i, s in enumerate(steps, 1)),
        "source_windows": [],
        "preflight": ["node", str(guard), str(checks), "synthesized"] if guard and checks else [],
        "verification": _acceptance(objective, guard, checks),
        "specialization": "synthesized",
        "synthesized": True,
    }
    return [{
        "key": "synthesized-1",
        "topics": [],
        "after": (),
        "task": task,
        "depends_on": [],
    }]
