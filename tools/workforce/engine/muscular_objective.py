"""Trusted changes that the offline muscular trial may propose and verify."""

import json
import re
from pathlib import Path

from objective import decompose


CHECKPOINTS = "src/muscularLessonResume.ts"
LESSON = "src/components/LessonView.tsx"
RESULT = "src/components/MuscularLessonView.tsx"
FACTS = "src/components/MuscularFactPanel.tsx"
SYNC = "playwright.bot3-checkpoint-keys.config.ts"

RECIPES = (
    (
        "resume-session", ("muscular", "checkpoint", "resume", "persistence"),
        "Recover a session checkpoint when local storage reads are blocked", CHECKPOINTS,
        (
            (
                "    const raw = localStorage.getItem(key) ?? sessionStorage.getItem(key)",
                "    if (!raw) return undefined",
                """    let raw: string | null = null
    try {
      raw = localStore()?.getItem(key) ?? null
    } catch {
      // A blocked local store must not hide a readable session checkpoint.
    }
    raw ??= sessionStore()?.getItem(key) ?? null""",
            ),
        ), SYNC,
    ),
    (
        "restore-clock", ("muscular", "checkpoint", "resume", "persistence"),
        "Use the original assessment start after reopening a muscular lesson", LESSON,
        (
            (
                "  const sessionStartedAtRef = useRef<number>",
                "  const completionRecordedRef =",
                "  const sessionStartedAtRef = useRef<number>(checkpoint?.startedAt ?? Date.now() - (checkpoint?.elapsedMs ?? 0))",
            ),
            (
                "      elapsedMs: Date.now() - sessionStartedAtRef.current,",
                "    })\n  }, [checkpointKey",
                """      startedAt: sessionStartedAtRef.current,
      elapsedMs: Math.max(0, Date.now() - sessionStartedAtRef.current),""",
            ),
        ), SYNC,
    ),
    (
        "scoped-session", ("muscular", "checkpoint", "resume", "persistence"),
        "Recover the scoped lesson checkpoint from available session storage", CHECKPOINTS,
        (
            (
                "    const raw = local?.getItem(key) ?? session?.getItem(key)",
                "    if (raw !== undefined && raw !== null)",
                """    let raw: string | null | undefined
    try {
      raw = local?.getItem(key)
    } catch {
      // Session storage can still be readable when local storage is denied.
    }
    raw ??= session?.getItem(key)""",
            ),
        ), SYNC,
    ),
    (
        "fact-sources", ("muscular", "anatomy", "sources", "accessibility"),
        "Give the muscle fact source disclosures distinct accessible names", FACTS,
        (
            (
                "        <details>\n          <summary>Sources</summary>",
                "      </div>\n    ))}",
                """        {column.length > 0 && <details>
          <summary aria-label={`Sources for ${column.map(fact => fact.field).join(', ')}`}>Sources</summary>
          {column.map(fact => <FactSources key={fact.field} fact={fact}/>)}
        </details>}""",
            ),
        ), None,
    ),
    (
        "unsaved-result", ("muscular", "progress", "persistence", "results"),
        "Show the completed score after storage failure without granting mastery", RESULT,
        (
            (
                "  const [storageError, setStorageError]",
                "  function finishIdentification",
                """  const [storageError, setStorageError] = useState(false)
  const [unsavedIdentification, setUnsavedIdentification] = useState<StageResult>()""",
            ),
            (
                "      setStorageError(true)",
                "      // The quiz has finished.",
                """      setStorageError(true)
      setUnsavedIdentification(result)""",
            ),
            (
                "    setStorageError(false)\n    setGuidedTyping(true)",
                "    setPhase('challenge')",
                """    setStorageError(false)
    setUnsavedIdentification(undefined)
    setGuidedTyping(true)""",
            ),
            (
                "  const mastery = isMuscularLessonMastered(progress)",
                "  if (showResult",
                """  const mastery = isMuscularLessonMastered(progress)
  const displayedResult = unsavedIdentification ?? progress.identification""",
            ),
            (
                "            <p>Identification {progress.identification",
                "            {!mastery &&",
                """            <p>Identification {displayedResult ? displayedResult.correct + ' / ' + displayedResult.total : 'incomplete'}</p>""",
            ),
        ), SYNC,
    ),
)


def _source_windows_match(file_path, source_windows):
    try:
        original = Path(file_path).read_text(encoding="utf-8")
    except Exception:
        return False
    for window in source_windows or []:
        if not isinstance(window, (list, tuple)) or len(window) != 2:
            return False
        start, end = window
        if not isinstance(start, str) or not isinstance(end, str):
            return False
        start_at = original.find(start)
        if start_at < 0 or original.count(start) != 1:
            return False
        if original.find(end, start_at + len(start)) < 0:
            return False
    return True


def load_backlog(backlog_path, guard, checks, trusted=False, allowed_files=None, repo_root=None):
    path = Path(backlog_path)
    if not path.is_file():
        return []
    try:
        items = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return []
    if isinstance(items, dict):
        items = items.get("tasks", [])
    if not isinstance(items, list):
        return []
    root = Path(repo_root) if repo_root else Path.cwd()
    allowed = set(allowed_files or [])
    candidates = []
    for index, item in enumerate(items, 1):
        if not isinstance(item, dict):
            continue
        file = item.get("file")
        title = item.get("title")
        objective = item.get("objective") or title
        source_windows = item.get("source_windows")
        verification = item.get("verification")
        preflight = item.get("preflight")
        topics = item.get("topics") or ["muscular"]
        key = item.get("key") or f"backlog-{index}"
        if not isinstance(file, str) or not file.startswith("src/"):
            continue
        if allowed and file not in allowed:
            continue
        if not isinstance(title, str) or not title.strip():
            continue
        if not isinstance(objective, str) or not objective.strip():
            continue
        if not isinstance(source_windows, list) or not source_windows:
            continue
        if not isinstance(verification, list) or not verification:
            continue
        if preflight is None:
            preflight = ["node", str(guard), str(checks), key]
        if not isinstance(preflight, list) or not preflight:
            continue
        if not _source_windows_match(root / file, source_windows):
            continue
        task = {
            "key": key,
            "file": file,
            "title": title.strip(),
            "objective": objective.strip(),
            "source_windows": source_windows,
            "preflight": preflight,
            "verification": verification,
        }
        trusted_regions = item.get("trusted_regions")
        if trusted and isinstance(trusted_regions, list) and len(trusted_regions) == len(source_windows):
            task["trusted_regions"] = trusted_regions
        candidates.append({"key": key, "topics": topics, "task": task})
    return candidates


def desktop_scope(objective):
    words = set(re.findall(r"[a-z]+", objective.lower()))
    checkpoint_terms = {"checkpoint", "checkpoints", "resume", "persistence", "timer"}
    keys = set()
    if words & checkpoint_terms or {"session", "storage"} <= words:
        keys.update(("resume-session", "restore-clock", "scoped-session"))
    if words & {"disclosure", "disclosures"} or words & {"fact", "facts"} and words & {"source", "sources"}:
        keys.add("fact-sources")
    if words & {"results", "result", "score", "mastery"} and words & {"storage", "save", "saving", "unsaved"}:
        keys.add("unsaved-result")
    return keys, words


# Map a task key to the specialization that should activate it. This lets the
# supervisor route a goal to a specialist identity instead of a fixed role.
SPECIALIZATION = {
    "resume-session": "persistence",
    "restore-clock": "persistence",
    "scoped-session": "persistence",
    "fact-sources": "accessibility",
    "unsaved-result": "results",
}


def derive_goals(objective, catalog):
    """Derive the goal keys for an objective without relying only on keywords.

    The focused keyword scope stays authoritative for the desktop recipes, but
    when it yields nothing the objective is matched against each task's own
    words (key + title). This is the autonomous path: an objective that names a
    capability the recipes cover, phrased in any way, still decomposes.
    """
    keys, words = desktop_scope(objective)
    if keys:
        return keys
    stop = {"the", "a", "an", "to", "of", "and", "or", "for", "with", "in", "on", "is", "are", "be"}
    words -= stop
    derived = set()
    objective_lower = objective.lower()
    exact = set()
    for item in catalog:
        key = item["key"]
        title = str(item["task"].get("title", "")).lower()
        if title and title in objective_lower:
            exact.add(key)
    if exact:
        return exact
    for item in catalog:
        key = item["key"]
        title = str(item["task"].get("title", "")).lower()
        task_words = set(re.findall(r"[a-z]+", (key + " " + title).lower())) - stop
        overlap = words & task_words
        generic = {"muscular", "lesson", "results", "result", "score", "progress"}
        if overlap - generic:
            derived.add(key)
    return derived


def specialization_for(key):
    return SPECIALIZATION.get(key, "general")


def _authorized_files(allowed_files, repo_root):
    """List existing src/ files the shift is allowed to touch."""
    root = Path(repo_root) if repo_root else Path.cwd()
    if allowed_files:
        return [f for f in allowed_files if (root / f).is_file()]
    src = root / "src"
    if not src.is_dir():
        return []
    return [str(p.relative_to(root)).replace("\\", "/") for p in src.rglob("*") if p.is_file()]


def assignments(objective, guard, checks, trusted=False, backlog=None, allowed_files=None, repo_root=None,
                focused=False):
    catalog = []
    keys, words = desktop_scope(objective) if focused else (None, ())
    if focused and not keys:
        # No curated keyword matched; derive goals from the objective text so an
        # objective beyond the predefined recipes still decomposes.
        probe = []
        for key, topics, title, file, regions, config in RECIPES:
            probe.append({"key": key, "topics": topics, "task": {"title": title}})
        for path in backlog or []:
            probe.extend(load_backlog(path, guard, checks, trusted=trusted,
                                      allowed_files=allowed_files, repo_root=repo_root))
        keys = derive_goals(objective, probe)
        if not keys:
            # Leave the catalog empty so the synthesis fallback below runs.
            keys = set()
    for key, topics, title, file, regions, config in RECIPES:
        if keys is not None and key not in keys:
            continue
        contract = "\n\n".join(f"Region {index}:\n{replacement}" for index, (_, _, replacement)
                               in enumerate(regions, 1))
        gate = ["node", str(guard), str(checks), key]
        verification = [gate]
        accessibility_check = Path(guard).with_name("verify-source-disclosures.cjs")
        if focused and key == "fact-sources" and accessibility_check.is_file():
            verification.append(["node", str(accessibility_check)])
        unsaved_check = Path(guard).with_name("verify-unsaved-result.cjs")
        if focused and key == "unsaved-result" and unsaved_check.is_file():
            verification.append(["node", str(unsaved_check)])
        if config:
            verification.append(["node", "node_modules/playwright/cli.js", "test", f"--config={config}", "--workers=1"])
        catalog.append({
            "key": key, "topics": words if focused else topics,
            "task": {
                "file": file, "title": title,
                "objective": title + ". Preserve the remaining source and the underlying assessment policy.\n\n" + contract,
                "source_windows": [[start, end] for start, end, _ in regions],
                "preflight": gate, "verification": verification,
                "specialization": specialization_for(key),
                **({"trusted_regions": [replacement for _, _, replacement in regions]}
                   if trusted and key != "unsaved-result" else {}),
            },
        })
    for path in backlog or []:
        backlog_tasks = load_backlog(path, guard, checks, trusted=trusted,
                                    allowed_files=allowed_files, repo_root=repo_root)
        catalog.extend(item for item in backlog_tasks if keys is None or item["key"] in keys)
    try:
        return decompose(objective, catalog)
    except ValueError:
        # Genuinely unfamiliar objective (no curated or derived match): synthesize
        # an actionable task with dependencies and acceptance criteria in scope.
        from synthesize import synthesize
        available = _authorized_files(allowed_files, repo_root)
        fresh = synthesize(objective, guard, checks, available, repo_root=repo_root)
        if fresh:
            return decompose(objective, fresh, goal=[fresh[0]["key"]])
        raise


def replenish(payload, guard, checks, trusted=False, backlog=None, allowed_files=None, repo_root=None, focused=False):
    objective = payload.get("objective", "")
    existing = {
        json.dumps((task.get("file"), task.get("source_windows"), task.get("title")), sort_keys=True)
        for task in payload.get("increments", [])
    }
    backlog_paths = list(backlog or [])
    payload_backlog = payload.get("backlog") or []
    if isinstance(payload_backlog, str):
        payload_backlog = [payload_backlog]
    if isinstance(payload_backlog, list):
        backlog_paths.extend([p for p in payload_backlog if isinstance(p, str)])
    allowed = allowed_files or payload.get("allowed_files")
    root = repo_root or Path.cwd()
    try:
        candidates = assignments(objective, guard, checks, trusted=trusted, backlog=backlog_paths,
                                 allowed_files=allowed, repo_root=root, focused=focused)
    except ValueError:
        candidates = []
    fresh = []
    for task in candidates:
        key = json.dumps((task.get("file"), task.get("source_windows"), task.get("title")), sort_keys=True)
        if key in existing:
            continue
        if not _source_windows_match(root / task["file"], task.get("source_windows", [])):
            continue
        fresh.append(task)
    return fresh


if __name__ == "__main__":
    import argparse
    import sys

    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["replenish"])
    parser.add_argument("--guard", required=True)
    parser.add_argument("--checks", required=True)
    parser.add_argument("--trusted", action="store_true")
    parser.add_argument("--focused", action="store_true")
    parser.add_argument("--backlog", action="append", default=[])
    parser.add_argument("--allowed-file", action="append", default=[])
    args = parser.parse_args()
    payload = json.loads(sys.stdin.read() or "{}")
    if args.action == "replenish":
        json.dump(replenish(payload, args.guard, args.checks, trusted=args.trusted,
                            backlog=args.backlog, allowed_files=args.allowed_file or None, focused=args.focused), sys.stdout)
