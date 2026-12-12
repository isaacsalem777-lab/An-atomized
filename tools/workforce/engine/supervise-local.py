"""Run a scoped muscular objective with the existing offline LangGraph worker."""

import ctypes
import json
import os
from pathlib import Path
import secrets
import shutil
import socket
import subprocess
import sys
import time

from desktop_run import pilot_plan, reviewed_assignments
from muscular_objective import RECIPES, assignments, specialization_for
from agent_memory import context as memory_context, record as memory_record


ROOT = Path(os.environ["ANATOMIZED_WORKFORCE"]).resolve()
WORKFLOW = Path(__file__).resolve().parent
OPEN = Path(os.environ["APPDATA"]) / "npm/node_modules/@opencode/cli/bin/opencode.exe"
TRIAL = json.loads((ROOT / "trial.json").read_text(encoding="utf-8"))
MODEL = TRIAL.get("model", "qwen2.5-coder:14b") if TRIAL.get("desktop_features") else "qwen2.5-coder:14b"
if MODEL not in {"qwen2.5-coder:14b", "qwen2.5-coder:7b", "qwen3:4b"}:
    raise ValueError("That model is outside the approved local model list.")
LOCAL_MODELS = {"qwen2.5-coder:14b", "qwen2.5-coder:7b", "qwen3:4b"}
APPROVED = tuple(TRIAL.get("local_models", sorted(LOCAL_MODELS))) if TRIAL.get("operational") else (MODEL,)
if not APPROVED or MODEL not in APPROVED or not set(APPROVED) <= LOCAL_MODELS:
    raise ValueError("The shift local model policy is invalid.")
WORKTREE = Path(TRIAL["worktree"]).resolve()
PORT = TRIAL["opencode_port"]
HOST = f"http://127.0.0.1:{PORT}"
ENV = os.environ.copy()


def call(args, timeout=35):
    reply = subprocess.run(args, cwd=WORKTREE, env=ENV, text=True, encoding="utf-8",
                           capture_output=True, timeout=timeout, check=False)
    if reply.returncode:
        print(reply.stderr[-2500:], file=sys.stderr, flush=True)
        raise RuntimeError(f"{Path(args[0]).name} {args[1:3]} exited {reply.returncode}")
    return reply.stdout.strip()


def api(method, route, body=None):
    argv = [str(OPEN), "api", "--server", HOST, method, route]
    if body is not None:
        argv += ["--data", json.dumps(body)]
    data = call(argv)
    return json.loads(data)["data"] if data else None


def worker(role):
    title = f"AN-ATOMIZED offline muscular {role}"
    directory = WORKTREE
    agent_id = None
    if TRIAL.get("operational"):
        identity = {
            "author": ("3", "Bot3 GODSEEKER", "implementation"),
            "independent reviewer": ("10", "Bot10 SOVERIGNSPUNISHMENT", "integration review"),
            "independent QA": ("6", "Bot6 JUDGEMAN", "independent QA"),
        }
        agent_id, title, role_label = identity[role]
        if role != "author":
            directory = WORKTREE.with_name(WORKTREE.name + ("-review" if role == "independent reviewer" else "-qa"))
            if not directory.exists():
                call(["git", "worktree", "add", "--detach", str(directory), TRIAL["base"]])
            if directory.resolve() != directory or call(["git", "-C", str(directory), "status", "--porcelain"]):
                raise RuntimeError("The independent review workspace changed.")
            git_root = call(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"])
            review_root = call(["git", "-C", str(directory), "rev-parse", "--path-format=absolute", "--git-common-dir"])
            if git_root != review_root or call(["git", "-C", str(directory), "rev-parse", "HEAD"]) != TRIAL["base"]:
                raise RuntimeError("The independent review workspace does not match the approved snapshot.")
    session = api("post", "/api/session", {"title": title, "location": {"directory": str(directory)}})
    sid = session["id"]
    model = {"providerID": "ollama", "id": MODEL}
    api("post", f"/api/session/{sid}/model", {"model": model})
    api("post", f"/api/session/{sid}/agent", {"agent": "build"})
    current = api("get", f"/api/session/{sid}")
    if any((current.get("model") or {}).get(key) != value for key, value in model.items()) or current.get("agent") != "build":
        raise RuntimeError("The local OpenCode session did not select the required model and profile")
    info = {"name": title, "session": sid, "worktree": str(directory)}
    if agent_id:
        info.update({"agentId": agent_id, "role": role_label})
        # Persistent identity memory: replay accumulated context into the new
        # session so the specialist keeps its knowledge across model changes.
        seed = memory_context(ROOT, agent_id)
        if seed:
            info["memory"] = seed
            memory_record(ROOT, agent_id, {
                "turn": "activate", "model": MODEL, "role": role_label,
                "objective": TRIAL.get("objective", ""),
                "text": f"Activated {role_label} on model {MODEL}.",
            })
    return info


def cli(*args, timeout=35):
    return call([sys.executable, "-B", str(WORKFLOW / "workflow.py"), *args], timeout)


def run_slice(seconds, timeout):
    reply = subprocess.run(
        [sys.executable, "-B", str(WORKFLOW / "workflow.py"), "run", "--slice-seconds", str(seconds)],
        cwd=WORKTREE, env=ENV, stdin=subprocess.DEVNULL, timeout=timeout, check=False,
    )
    if reply.returncode:
        raise RuntimeError(f"LangGraph work slice exited {reply.returncode}")

def write_json(path, value):
    pending = path.with_suffix(".tmp")
    pending.write_text(json.dumps(value), encoding="utf-8")
    pending.replace(path)


def prepare():
    if call(["git", "rev-parse", "HEAD"]) != TRIAL["base"] or call(["git", "status", "--porcelain"]):
        raise RuntimeError("The trusted muscular worktree changed before starting")
    protected = ROOT / "protected-transformations.json"
    protected_regions = {key: {"file": file, "regions": regions} for key, _, _, file, regions, _ in RECIPES}
    backlog_file = WORKFLOW / "muscular-backlog.json"
    if backlog_file.is_file():
        backlog = json.loads(backlog_file.read_text(encoding="utf-8"))
        for item in backlog.get("tasks", []) if isinstance(backlog, dict) else []:
            key = item.get("key")
            file = item.get("file")
            regions = [[start, end] for start, end in item.get("source_windows", [])]
            if isinstance(key, str) and isinstance(file, str) and regions:
                protected_regions[key] = {"file": file, "regions": regions}
    write_json(protected, protected_regions)
    desktop = TRIAL.get("desktop_features") is True
    tasks = reviewed_assignments(TRIAL["objective"], protected, TRIAL["base"]) if desktop else assignments(
        TRIAL["objective"], WORKFLOW / "verify-local-replacement.cjs", protected,
        trusted=TRIAL.get("trusted", False))
    valid = []
    for task in tasks:
        if task.get("synthesized") and not task.get("source_windows"):
            # Synthesized tasks carry no source anchors; accept them when the
            # target file exists at HEAD. Acceptance is enforced by the gate.
            valid.append(task)
            continue
        original = call(["git", "show", f"HEAD:{task['file']}"])
        if all(original.count(start) == 1 and original.find(end, original.index(start) + len(start)) >= 0
               for start, end in task["source_windows"]):
            valid.append(task)
        elif desktop:
            raise RuntimeError("A reviewed source window changed before private dispatch")
        else:
            print(json.dumps({"skipped": task["title"], "reason": "source window no longer matches HEAD"}), flush=True)
    tasks = valid
    if not tasks:
        write_json(ROOT / "latest-heartbeat.json", {
            "observed": time.time(), "id": None, "mode": "blocked",
            "outcome": "blocked", "task": 0, "accepted": [],
            "planned": [], "parked": {}, "deadline": TRIAL.get("deadline"),
            "reason": "No valid muscular assignments matched the current worktree state.",
        })
        print(json.dumps({"outcome": "blocked", "reason": "no valid assignments"}), flush=True)
        raise SystemExit(0)
    replenish = [sys.executable, "-B", str(WORKFLOW / "muscular_objective.py"), "replenish",
                 "--guard", str(WORKFLOW / "verify-local-replacement.cjs"),
                 "--checks", str(protected)]
    if TRIAL.get("trusted", False):
        replenish.append("--trusted")
    if desktop:
        replenish.append("--focused")
    for backlog in TRIAL.get("backlog") or []:
        replenish.extend(["--backlog", str(backlog)])
    settings = {
        "opencode": str(OPEN), "opencode_server": HOST, "ollama_only": True, "copilot_fallback": True, "local_fallback": MODEL,
        "patch_worktree": str(WORKTREE), "patch_branch": TRIAL["branch"],
        "allowed_files": sorted({item["file"] for item in tasks}),
        "implementer": worker("author"), "reviewer": worker("independent reviewer"),
        "verification": [["node", "node_modules/typescript/bin/tsc", "-p", "tsconfig.app.json", "--noEmit"]],
        "replenish_command": replenish, "replenish_min_seconds": 600,
        **({"backlog": TRIAL["backlog"]} if TRIAL.get("backlog") else {}),
        "increments": tasks,
    }
    if TRIAL.get("desktop_features"):
        settings["desktop_conversations"] = True
    if TRIAL.get("operational"):
        settings["operational"] = True
        settings["review_concurrency"] = TRIAL.get("concurrency", 2)
        settings["local_models"] = list(APPROVED)
        settings["peer"] = worker("independent QA")
        settings["verification"].extend([
            ["node", "scripts/verify-bot3-checkpoint-keys.mjs"],
            ["node", "node_modules/playwright/cli.js", "test", "--config=playwright.bot1-catalog.config.ts", "--workers=1"],
        ])
        write_json(ROOT / "operational-agents.json", {key: settings[key] for key in ("implementer", "reviewer", "peer")})
    write_json(ROOT / "config.json", settings)
    if desktop:
        write_json(ROOT.parent / "plan.json", pilot_plan(tasks))
    inherited_deadline = TRIAL.get("deadline")
    if inherited_deadline and inherited_deadline <= time.time():
        raise RuntimeError("The original trial window has expired")
    print(cli("submit", TRIAL["objective"], "--minutes", "480"), flush=True)
    if inherited_deadline:
        job_path = ROOT / "job.json"
        job = json.loads(job_path.read_text(encoding="utf-8"))
        write_json(job_path, {**job, "deadline": min(job["deadline"], inherited_deadline)})
    run_slice(1, timeout=120)


def checkpoint_loop():
    while True:
        value = json.loads(cli("status"))
        result = value.get("result") or {}
        status = {
            "observed": time.time(), "id": value["id"], "mode": value["mode"],
            "outcome": result.get("outcome"), "task": result.get("increment"),
            "accepted": result.get("integrated", []), "planned": result.get("planned_increments", []),
            "parked": result.get("parked_reasons", {}), "deadline": value["deadline"],
            "next": value.get("next", []), "correction": result.get("correction", 0),
        }
        if TRIAL.get("desktop_features"):
            accepted_tasks = result.get("accepted_increments", [])
            if len(accepted_tasks) == len(status["accepted"]):
                status["acceptedTasks"] = dict(zip(accepted_tasks, status["accepted"]))
            engine_settings = ROOT / ("settings-" + value["id"] + ".json")
            if engine_settings.is_file():
                engine_tasks = json.loads(engine_settings.read_text(encoding="utf-8"))["increments"]
                plan = pilot_plan(engine_tasks)
                plan_file = ROOT.parent / "plan.json"
                if not plan_file.exists() or json.loads(plan_file.read_text(encoding="utf-8")) != plan:
                    write_json(plan_file, plan)
        write_json(ROOT / "latest-heartbeat.json", status)
        print(json.dumps(status), flush=True)
        if value["mode"] in {"stopped", "emergency-stop"} or time.time() >= value["deadline"]:
            return
        if result.get("outcome") in {"completed", "blocked"} and not value.get("next"):
            return
        if value["mode"] == "running":
            run_slice(30 if TRIAL.get("operational") else 110, timeout=320)
        time.sleep(1 if TRIAL.get("operational") else 5)


def reconnect():
    job = json.loads((ROOT / "job.json").read_text(encoding="utf-8"))
    if job["deadline"] > TRIAL["deadline"] + .01:
        raise RuntimeError("Recovery cannot expand the original operating window.")
    for file in (ROOT / "config.json", ROOT / ("settings-" + job["id"] + ".json")):
        settings = json.loads(file.read_text(encoding="utf-8"))
        if not settings.get("operational") or not settings.get("ollama_only") or Path(settings["patch_worktree"]).resolve() != WORKTREE:
            raise RuntimeError("Saved settings do not match the owned run.")
        for role in ("implementer", "reviewer", "peer"):
            worker_info = settings[role]
            session = api("get", "/api/session/" + worker_info["session"])
            if session["id"] != worker_info["session"] or Path(session["location"]["directory"]).resolve() != Path(worker_info["worktree"]):
                raise RuntimeError("Saved worker session no longer matches its isolated workspace.")
        settings["opencode_server"] = HOST
        write_json(file, settings)
    (ROOT / "control.txt").write_text("running", encoding="utf-8")
    print(json.dumps({"desktop": "checkpoint-reconnected", "job": job["id"], "time": time.time()}), flush=True)


def run():
    if os.environ.get("OLLAMA_NO_CLOUD") != "1":
        raise RuntimeError("Ollama must be configured to disable cloud features")
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", PORT))
    config_dir = ROOT / "opencode-config/opencode"
    (config_dir / "agents").mkdir(parents=True, exist_ok=True)
    shutil.copyfile(WORKFLOW / "tool-denied.md", config_dir / "agents/anatomized-patch.md")
    config = json.loads((WORKFLOW / "cloud-opencode.json").read_text(encoding="utf-8"))
    config["model"] = "ollama/" + MODEL
    config["providers"]["ollama"]["models"] = {model: {"name": model} for model in APPROVED}
    (config_dir / "opencode.json").write_text(json.dumps(config), encoding="utf-8")
    ENV.update({
        "XDG_CONFIG_HOME": str(config_dir.parent), "XDG_DATA_HOME": str(ROOT / "opencode-data"),
        "XDG_STATE_HOME": str(ROOT / "opencode-state"), "XDG_CACHE_HOME": str(ROOT / "opencode-cache"),
        "OPENCODE_PASSWORD": secrets.token_urlsafe(32), "PYTHONIOENCODING": "utf-8", "CI": "true",
    })
    keep_awake = ctypes.windll.kernel32.SetThreadExecutionState
    if not keep_awake(0x80000001):
        raise OSError("Windows refused the temporary awake request for the active shift")
    try:
        for attempt in range(3 if TRIAL.get("operational") else 1):
            server = subprocess.Popen([str(OPEN), "serve", "--hostname", "127.0.0.1", "--port", str(PORT)],
                                      cwd=WORKTREE, env=ENV, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            write_json(ROOT / "gateway.json", {"pid": server.pid, "port": PORT, "attempt": attempt,
                                               "observed": time.time()})
            try:
                for _ in range(25):
                    if server.poll() is not None:
                        break
                    try:
                        models = set(call([str(OPEN), "models", "--server", HOST], 8).splitlines())
                        if "ollama/" + MODEL in models and models <= {"ollama/" + model for model in APPROVED}:
                            break
                    except (RuntimeError, subprocess.TimeoutExpired):
                        pass
                    time.sleep(1)
                else:
                    raise RuntimeError("OpenCode did not expose the approved Ollama-only provider.")
                if server.poll() is not None:
                    raise RuntimeError("The private inference gateway ended during startup.")
                if not (ROOT / "job.json").exists():
                    prepare()
                elif TRIAL.get("operational"):
                    reconnect()
                if attempt:
                    print(json.dumps({"desktop": "gateway-recovered", "time": time.time(),
                                      "attempt": attempt}), flush=True)
                checkpoint_loop()
                return
            except (RuntimeError, subprocess.TimeoutExpired):
                if server.poll() is None or not TRIAL.get("operational") or attempt >= 2:
                    raise
                print(json.dumps({"desktop": "gateway-outage", "time": time.time(),
                                  "attempt": attempt, "exit": server.returncode}), flush=True)
                time.sleep(2 * (attempt + 1))
            finally:
                if server.poll() is None:
                    server.terminate()
                    server.wait(timeout=10)
    finally:
        keep_awake(0x80000000)


if __name__ == "__main__":
    run()
