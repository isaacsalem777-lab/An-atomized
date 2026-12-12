"""Drive the copied LangGraph engine and trusted product checks from the desktop app."""

import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import socket
import subprocess
import sys
import time
from urllib.request import ProxyHandler, build_opener

from muscular_objective import assignments
from windows_job import contain_current_process

ROOT = Path(__file__).resolve().parent.parent
BASE_REPO = ROOT / "workspaces" / "an-atomized"
BASE = "f94f859a3af6e8b21b84e5856fa57d20f08320d8"
ENGINE = ROOT / "engine"
MODEL = "qwen2.5-coder:14b"
LOCAL_MODELS = frozenset((MODEL, "qwen2.5-coder:7b", "qwen3:4b"))
BASELINE_CHECKS = [
    ("TypeScript typecheck", ["node", "node_modules/typescript/bin/tsc", "-p", "tsconfig.app.json", "--noEmit"]),
    ("Muscular checkpoint rules", ["node", "scripts/verify-bot3-checkpoint-keys.mjs"]),
    ("Catalog and anatomy identity tests", ["node", "node_modules/playwright/cli.js", "test",
                                           "--config=playwright.bot1-catalog.config.ts", "--workers=1"]),
]


def reviewed_assignments(objective, receipt, base=None):
    tasks = assignments(objective, ENGINE / "verify-local-replacement.cjs", receipt, trusted=True, focused=True,
                        backlog=[ENGINE / "muscular-backlog.json"], repo_root=BASE_REPO)
    if not tasks or any(
        not task.get("preflight") or not task.get("verification")
        or (task["title"] != "Show the completed score after storage failure without granting mastery"
            and not task.get("trusted_regions") and not task.get("synthesized"))
        for task in tasks
    ):
        raise ValueError("This objective does not have a reviewed muscular assignment.")
    def source(file):
        return subprocess.run(["git", "-C", str(BASE_REPO), "show", f"{base or checked_base()}:{file}"],
                              timeout=12, check=True, capture_output=True, text=True,
                              encoding="utf-8", creationflags=CREATE_NO_WINDOW).stdout

    records = {}
    accepted_indices = {}
    reviewed = []
    for index, task in enumerate(tasks, 1):
        file = task["file"]
        if file not in records:
            records[file] = source(file)
        original = records[file]
        if task.get("synthesized"):
            # A synthesized task has no source anchors; it is accepted when its
            # target file exists at the pinned baseline. Its objective-specific
            # acceptance criteria (typecheck + focused gate) still must pass.
            anchors_match = bool(original.strip())
        else:
            anchors_match = all(original.count(start) == 1 and
                                original.find(end, original.index(start) + len(start)) >= 0
                                for start, end in task["source_windows"])
        if anchors_match and all(dep in accepted_indices for dep in task["depends_on"]):
            accepted_indices[index] = len(reviewed) + 1
            reviewed.append({**task, "depends_on": [accepted_indices[dep] for dep in task["depends_on"]]})
    if not reviewed:
        raise ValueError("No reviewed source windows match the pinned project snapshot.")
    return reviewed


def checked_base():
    pointer = ENGINE / "verified-baseline.txt"
    return pointer.read_text(encoding="ascii").strip() if pointer.is_file() else BASE


def baseline_plan():
    return [{"title": title, "dependsOn": [index] if index else [], "verification": [command]}
            for index, (title, command) in enumerate(BASELINE_CHECKS)]


def pilot_plan(tasks):
    return [{"title": task["title"], "dependsOn": task["depends_on"], "file": task["file"],
             "objective": task["objective"], "sourceWindows": task["source_windows"],
             "verification": task["verification"]} for task in tasks]


def preview():
    try:
        value = json.load(sys.stdin)
        objective = value.get("objective", "")
        if not isinstance(objective, str) or not 10 <= len(objective.strip()) <= 1200:
            raise ValueError("Enter an objective between 10 and 1,200 characters.")
        if value.get("kind") == "verify":
            plan = baseline_plan()
        elif value.get("kind") == "pilot":
            plan = pilot_plan(reviewed_assignments(objective, Path("runtime/protected-transformations.json")))
        else:
            raise ValueError("Select a valid shift type.")
        print(json.dumps({"plan": plan}))
    except (ValueError, TypeError, AttributeError, OSError, subprocess.SubprocessError) as error:
        print(json.dumps({"error": str(error)[:340]}))
RUN_ROOT = ROOT / "data" / "runs"
CREATE_NO_WINDOW = subprocess.CREATE_NO_WINDOW


class Stopped(Exception):
    pass


class Expired(Exception):
    pass


def read(path, default=None):
    try:
        return json.loads(path.read_text(encoding="utf-8-sig"))
    except FileNotFoundError:
        return default


def write(path, value):
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False), encoding="utf-8")
    temp.replace(path)


class Run:
    def __init__(self, directory):
        self.dir = directory.resolve(strict=True)
        if self.dir.parent != RUN_ROOT.resolve(strict=True) or not re.fullmatch(r"[a-f0-9]{32}", self.dir.name):
            raise ValueError("The selected run is outside the application.")
        self.meta = read(self.dir / "run.json")
        if self.meta["id"] != self.dir.name or self.meta["kind"] not in ("verify", "pilot"):
            raise ValueError("The run record is invalid.")
        self.operational = self.meta.get("operational") is True and self.meta["kind"] == "pilot"
        self.base = self.meta.get("base", BASE)
        if not re.fullmatch(r"[a-f0-9]{40}", self.base) or self.base not in {BASE, checked_base()}:
            raise ValueError("The shift does not identify a trusted local baseline.")
        self.model = self.meta.get("model", MODEL)
        self.local_models = self.meta.get("localModels", sorted(LOCAL_MODELS))
        if self.meta["kind"] == "pilot" and (not isinstance(self.local_models, list) or not self.local_models
                or any(not isinstance(model, str) or model not in LOCAL_MODELS for model in self.local_models)
                or self.model not in self.local_models):
            raise ValueError("The run does not have an approved local model policy.")
        self.deadline = self.meta["deadline"] / 1000
        self.workspace = ROOT / "workspaces" / ("shift-" + self.panel_id)
        self.runtime = self.dir / "runtime"
        self.runtime.mkdir(exist_ok=True)
        self.env = os.environ.copy()
        self.env.update({
            "ANATOMIZED_WORKFORCE": str(self.runtime), "PYTHONIOENCODING": "utf-8",
            "PYTHONDONTWRITEBYTECODE": "1", "OLLAMA_NO_CLOUD": "1", "CI": "true",
            "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
            "GIT_AUTHOR_NAME": "AN-ATOMIZED Workforce", "GIT_COMMITTER_NAME": "AN-ATOMIZED Workforce",
            "GIT_AUTHOR_EMAIL": "workforce@an-atomized.invalid", "GIT_COMMITTER_EMAIL": "workforce@an-atomized.invalid",
        })
        for var in ("GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR", "GIT_OBJECT_DIRECTORY",
                    "GIT_ALTERNATE_OBJECT_DIRECTORIES", "OPENCODE_CONFIG", "OPENCODE_CONFIG_CONTENT",
                    "OPENCODE_CONFIG_DIR", "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "OPENROUTER_API_KEY",
                    "OPENCODE_API_KEY", "OLLAMA_API_KEY", "CLOUDFLARE_API_TOKEN", "CF_API_TOKEN",
                    "CLOUDFLARE_API_KEY", "CF_API_KEY", "CLOUDFLARE_ACCOUNT_ID", "CF_ACCOUNT_ID",
                    "LANGSMITH_API_KEY", "LANGCHAIN_TRACING_V2"):
            self.env.pop(var, None)
        self.env["LANGSMITH_TRACING"] = "false"

    @property
    def panel_id(self):
        return self.dir.name

    def event(self, title, detail="", kind="info"):
        with (self.dir / "activity.ndjson").open("a", encoding="utf-8") as out:
            out.write(json.dumps({"time": int(time.time() * 1000), "title": title, "detail": detail,
                                  "kind": kind}, ensure_ascii=False) + "\n")

    def mode(self):
        return read(self.dir / "request.json", {}).get("mode", "running")

    def guard(self, wait_when_paused=True):
        while True:
            mode = self.mode()
            if mode in ("stopped", "interrupted", "emergency-stop"):
                raise Stopped()
            if time.time() >= self.deadline:
                raise Expired()
            if mode != "paused" or not wait_when_paused:
                return
            time.sleep(.2)

    def recipe(self):
        return reviewed_assignments(self.meta["objective"], self.runtime / "protected-transformations.json", self.base)

    def capture(self, args, cwd, timeout=35):
        return subprocess.run(args, cwd=cwd, env=self.env, creationflags=CREATE_NO_WINDOW,
                              text=True, encoding="utf-8", errors="replace", capture_output=True,
                              stdin=subprocess.DEVNULL, timeout=timeout, check=True).stdout.strip()

    def git(self, *args):
        return self.capture(["git", *args], BASE_REPO)

    def provision(self):
        self.guard()
        if not (BASE_REPO / ".git").is_dir() or (BASE_REPO / ".git" / "objects" / "info" / "alternates").exists():
            raise ValueError("The app's independent project snapshot is missing.")
        if self.git("remote"):
            raise ValueError("The app workspace must have no Git remotes.")
        if not (BASE_REPO / "node_modules" / "typescript" / "bin" / "tsc").is_file():
            raise ValueError("The app's project dependencies are missing.")
        if self.workspace.exists() and self.workspace.resolve().parent != BASE_REPO.parent.resolve():
            raise ValueError("The shift workspace is outside the application.")
        if not self.workspace.exists():
            self.event("Preparing the isolated workspace", "Project snapshot " + self.base[:7])
            self.git("worktree", "add", "-b", "codex/workforce-app-" + self.panel_id, str(self.workspace), self.base)
        common = self.capture(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], self.workspace)
        if Path(common).resolve() != (BASE_REPO / ".git").resolve():
            raise ValueError("The shift is not attached to the app's independent snapshot.")
        if self.meta["kind"] == "verify" and self.capture(["git", "rev-parse", "HEAD"], self.workspace) != self.base:
            raise ValueError("The baseline no longer matches its pinned commit.")
        if self.capture(["git", "status", "--porcelain"], self.workspace):
            raise ValueError("The shift contains uncommitted work. Its files have been preserved.")
        modules = self.workspace / "node_modules"
        if not modules.exists():
            self.capture(["node", "-e",
                          "require('node:fs').symlinkSync(process.argv[1], process.argv[2], 'junction')",
                          str(BASE_REPO / "node_modules"), str(modules)], self.workspace)
        if modules.resolve() != (BASE_REPO / "node_modules").resolve():
            raise ValueError("The workspace dependency path is outside the app.")

    def process(self, args, log, sync_control=False, timeout=180):
        self.guard()
        until = min(self.deadline, time.time() + timeout)
        with (self.dir / log).open("ab") as file:
            child = subprocess.Popen(args, cwd=self.workspace, env=self.env,
                                     creationflags=CREATE_NO_WINDOW, stdin=subprocess.DEVNULL,
                                     stdout=file, stderr=subprocess.STDOUT)
            try:
                while child.poll() is None:
                    self.guard(wait_when_paused=False)
                    if time.time() > until:
                        raise TimeoutError("A work step reached its time limit.")
                    check = self.runtime / "control.txt"
                    if sync_control and (self.runtime / "job.json").exists():
                        wanted = self.mode()
                        if not check.exists() or check.read_text(encoding="utf-8").strip() != wanted:
                            pending = check.with_name("control.desktop.tmp")
                            pending.write_text(wanted, encoding="utf-8")
                            try:
                                pending.replace(check)
                            except PermissionError:
                                pass
                    time.sleep(.2)
            finally:
                if child.poll() is None:
                    child.kill()
                    child.wait(timeout=5)
        return child.returncode

    def verify(self):
        write(self.dir / "plan.json", baseline_plan())
        checks = BASELINE_CHECKS
        evidence = read(self.dir / "checks.json", [])
        completed = {row["title"] for row in evidence if row["exit"] == 0}
        for index, (title, command) in enumerate(checks, 1):
            self.guard()
            if title in completed:
                continue
            self.event(title, "Check started.", "checking")
            log = "check-" + str(index) + ".log"
            exit_code = self.process(command, log)
            evidence = [row for row in evidence if row["title"] != title]
            with (self.dir / log).open("rb") as artifact:
                digest = hashlib.file_digest(artifact, "sha256").hexdigest()
            evidence.append({"title": title, "exit": exit_code, "log": log, "command": command, "sha256": digest})
            write(self.dir / "checks.json", evidence)
            self.event(title, "Passed." if exit_code == 0 else "Failed. See the saved check output.",
                       "pass" if exit_code == 0 else "error")
            if exit_code:
                return {"status": "failed", "detail": title + " failed on the pinned baseline."}
        return {"status": "completed", "detail": "All three baseline checks passed."}

    def pilot_prerequisites(self):
        if not shutil.which("git") or not shutil.which("node"):
            raise ValueError("Windows Git and Node must be available to the app.")
        opencode = Path(self.env["APPDATA"]) / "npm" / "node_modules" / "@opencode" / "cli" / "bin" / "opencode.exe"
        if not opencode.is_file():
            raise ValueError("The local OpenCode CLI is unavailable.")
        try:
            http = build_opener(ProxyHandler({}))
            with http.open("http://127.0.0.1:11434/api/tags", timeout=4) as response:
                models = json.load(response)["models"]
        except (OSError, ValueError, KeyError) as error:
            raise ValueError("Ollama did not answer on this computer.") from error
        if not any(row.get("name") == self.model and row.get("size", 0) > 0 and row.get("digest") for row in models):
            raise ValueError("The selected local Ollama model is unavailable.")

    def pilot(self):
        tasks = self.recipe()
        write(self.dir / "plan.json", pilot_plan(tasks))
        self.event("Reviewed assignments matched", str(len(tasks)) + " scoped muscular assignments.")
        if not self.operational:
            self.pilot_prerequisites()
        self.guard()
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", 0))
            port = probe.getsockname()[1]
        write(self.runtime / "trial.json", {"worktree": str(self.workspace), "base": self.base,
              "branch": "codex/workforce-app-" + self.panel_id, "objective": self.meta["objective"],
              "opencode_port": port, "trusted": True, "deadline": self.deadline,
              "desktop_features": True, "model": self.model, "local_models": self.local_models,
              "operational": self.operational,
              "concurrency": self.meta.get("concurrency", 1), "workspace_id": self.panel_id})
        settings = self.runtime / "config.json"
        if (self.runtime / "job.json").exists():
            saved = read(settings)
            if not saved or not saved.get("ollama_only") or Path(saved["patch_worktree"]).resolve() != self.workspace:
                raise ValueError("The existing checkpoint no longer matches its app workspace.")
            if not self.operational or not saved.get("operational"):
                return {"status": "blocked", "detail": "The legacy checkpoint remains available for review."}
            self.event("Restoring checkpoint", "Reopening the same private worker sessions and operating window.")
        self.event("Starting local LangGraph", "Private OpenCode session using Ollama " + self.model)
        exit_code = self.process([sys.executable, "-B", str(ENGINE / "supervise-local.py")],
                                 "worker.log", sync_control=True, timeout=max(1, int(self.deadline - time.time())))
        if exit_code:
            return {"status": "failed", "detail": "The private LangGraph process ended before completion. See worker.log in the run evidence."}
        heartbeat = read(self.runtime / "latest-heartbeat.json", {})
        accepted = heartbeat.get("accepted", [])
        terminal = heartbeat.get("outcome")
        if terminal == "completed" and accepted:
            return {"status": "completed", "detail": "Verified commits are ready for review.", "accepted": accepted}
        return {"status": "blocked", "detail": heartbeat.get("reason") or
                "The pilot ended with no completed shift. Inspect its checkpoint and proposed work.", "accepted": accepted}


def main():
    run = Run(Path(sys.argv[1]))
    try:
        job = contain_current_process()
        run.guard()
        if run.meta["kind"] == "pilot":
            run.recipe()
        run.provision()
        outcome = run.verify() if run.meta["kind"] == "verify" else run.pilot()
    except Stopped:
        outcome = {"status": "stopped", "detail": "The shift was stopped. Its workspace and records were preserved."}
    except Expired:
        outcome = {"status": "expired", "detail": "The operating window ended. Pending work was preserved."}
    except (ValueError, OSError, subprocess.SubprocessError, TimeoutError) as error:
        outcome = {"status": "blocked", "detail": str(error)[:340]}
    run.event("Shift " + outcome["status"], outcome["detail"], "pass" if outcome["status"] == "completed" else "warning")
    write(run.dir / "outcome.json", outcome)


if __name__ == "__main__":
    if len(sys.argv) == 2 and sys.argv[1] == "--preview":
        preview()
    else:
        main()
