"""Loopback-only executive controls for the approved standalone shift."""

from datetime import datetime
from http.server import BaseHTTPRequestHandler, HTTPServer
import argparse
import json
import os
from pathlib import Path
import runpy
import secrets
import subprocess
import sys
import time

from workflow import DEFAULT_RUNTIME, runtime_lock
from muscular_objective import assignments


ROOT = Path(os.environ.get("ANATOMIZED_WORKFORCE", DEFAULT_RUNTIME)).resolve()
WORKFLOW = Path(__file__).with_name("workflow.py").resolve()
PORT = int(os.environ.get("ANATOMIZED_EXECUTIVE_PORT", "4420"))
HOST = f"127.0.0.1:{PORT}"
ORIGIN = "http://" + HOST
TOKEN = secrets.token_urlsafe(24)
ENV = {**os.environ, "ANATOMIZED_WORKFORCE": str(ROOT), "PYTHONIOENCODING": "utf-8"}
worker = None
OBJECTIVE = os.environ.get("ANATOMIZED_EXECUTIVE_OBJECTIVE", "Approved workforce assignment")
PAGE = """<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="request-token" content="@TOKEN@"><title>AN-ATOMIZED workforce</title>
<style>
:root{color-scheme:dark;font:16px system-ui;background:#0e1116;color:#e6ecf5}
main{max-width:720px;margin:8vh auto;padding:0 24px}h1{font-size:1.7rem}h2{font-size:1rem}
section{border:1px solid #2c3848;padding:20px;margin:20px 0;border-radius:8px}
output,li{overflow-wrap:anywhere}button{padding:8px 12px;margin:4px;border:1px solid #56718e;border-radius:5px}
button:disabled{opacity:.55}button:focus-visible{outline:2px solid #a3d6ff}
</style>
<main><h1>AN-ATOMIZED workforce</h1>
<section><h2>Approved assignment</h2><p id="objective"></p>
<label id="assignment" hidden>Executive objective <input id="assignment-text" maxlength="360"></label>
<div><button data-action="start">Start</button><button data-action="pause">Pause</button>
<button data-action="resume">Resume</button><button data-action="stop">Stop</button></div>
<p id="status" role="status"></p><p id="task"></p><p id="deadline"></p></section>
<section><h2>Accepted commits</h2><ul id="commits"></ul></section>
<output id="error" role="alert"></output></main>
<script>
const token=document.querySelector('meta[name=request-token]').content;
const error=document.querySelector('#error');
async function refresh(){
  try {
    const response=await fetch('/status',{cache:'no-store'});
    if(!response.ok)throw Error('Unable to read the shift checkpoint.');
    const state=await response.json();
    document.querySelector('#objective').textContent=state.objective;
    const assignment=document.querySelector('#assignment');
    assignment.hidden=!state.canSubmitObjective;
    const input=document.querySelector('#assignment-text');
    if(!input.value&&state.canSubmitObjective)input.value=state.objective;
    const statusText=state.state==='unavailable'?'Status unavailable':state.state;
    if(document.querySelector('#status').textContent!==statusText){
      document.querySelector('#status').textContent=statusText;
    }
    document.querySelector('#task').textContent=state.task?'Current task: '+state.task:'';
    document.querySelector('#deadline').textContent=state.deadline?'Deadline '+new Date(state.deadline).toLocaleString():'Eight-hour window';
    document.querySelector('#commits').replaceChildren(...state.commits.map(sha=>{
      const row=document.createElement('li');row.textContent=sha;return row;
    }));
    document.querySelectorAll('button').forEach(button=>{
      button.disabled=!state.actions.includes(button.dataset.action);
    });
  } catch(problem) {error.textContent=problem.message;}
}
document.querySelectorAll('button').forEach(button=>button.addEventListener('click',async()=>{
  error.textContent='';
  try {
    const options={method:'POST',headers:{'X-Shift-Token':token}};
    if(button.dataset.action==='start'&&!document.querySelector('#assignment').hidden){
      options.headers['Content-Type']='application/json';
      options.body=JSON.stringify({objective:document.querySelector('#assignment-text').value});
    }
    const response=await fetch('/action/'+button.dataset.action,options);
    if(!response.ok)throw Error((await response.json()).error);
  } catch(problem) {error.textContent=problem.message;}
  await refresh();
}));
refresh();setInterval(refresh,5000);
</script></html>"""


def supervisor_alive():
    if worker is not None and worker.poll() is None:
        return True
    if not (ROOT / "supervise.py").is_file():
        return False
    with runtime_lock(ROOT / "executive.supervisor.lock") as acquired:
        return not acquired


def status():
    current = subprocess.run([sys.executable, "-B", str(WORKFLOW), "status"], env=ENV,
                             capture_output=True, text=True, encoding="utf-8", timeout=10, check=True)
    value = json.loads(current.stdout)
    result = value.get("result") or {}
    alive = supervisor_alive()
    mode = value["mode"]
    outcome = result.get("outcome")
    trial = ROOT / "trial.json"
    assignment = json.loads(trial.read_text(encoding="utf-8")) if trial.is_file() else {}
    task = result.get("increment")
    if task and value.get("id"):
        settings = ROOT / ("settings-" + value["id"] + ".json")
        if settings.is_file():
            increments = json.loads(settings.read_text(encoding="utf-8")).get("increments", [])
            if 0 < task <= len(increments):
                task = increments[task - 1].get("title", task)
    actions = []
    if not value["id"]:
        if not (ROOT / "supervise.py").is_file():
            state = "assignment setup required"
        else:
            state = "starting" if alive else "ready"
            actions = [] if alive else ["start"]
    elif mode in {"stopped", "emergency-stop"}:
        state = "stopping" if alive else "stopped"
    elif outcome in {"completed", "blocked"} and not value.get("next"):
        state = outcome
    elif value.get("deadline") and time.time() >= value["deadline"]:
        state = "expiring" if alive else "expired"
    elif mode == "paused":
        state, actions = "paused", ["resume", "stop"]
    elif alive:
        state, actions = "running", ["pause", "stop"]
    else:
        state, actions = "interrupted", ["resume", "stop"]
    return {
        "state": state, "actions": actions, "objective": result.get("objective", assignment.get("objective", OBJECTIVE)),
        "shiftId": value["id"], "task": task if state == "running" else None,
        "deadline": datetime.fromtimestamp(value["deadline"]).astimezone().isoformat()
                    if value.get("deadline") else None,
        "commits": result.get("integrated", []),
        "canSubmitObjective": bool(assignment) and state == "ready",
    }


def launch():
    global worker
    with (ROOT / "supervisor.out.log").open("ab") as out, (ROOT / "supervisor.err.log").open("ab") as err:
        worker = subprocess.Popen([sys.executable, "-B", str(Path(__file__).resolve()), "--supervise"], cwd=ROOT,
                                  env=ENV, stdout=out, stderr=err)


def action(name, payload=None):
    current = status()
    if name not in current["actions"]:
        raise ValueError("This action is unavailable for the current shift.")
    if name == "start":
        if payload is not None:
            objective = payload.get("objective") if isinstance(payload, dict) else None
            if not current["canSubmitObjective"] or not isinstance(objective, str) or not 10 <= len(objective.strip()) <= 360:
                raise ValueError("Enter a bounded executive objective for the available assignment.")
            trial_path = ROOT / "trial.json"
            assignments(objective, Path("unused"), Path("unused"))
            trial = json.loads(trial_path.read_text(encoding="utf-8"))
            pending = ROOT / "trial.executive.tmp"
            pending.write_text(json.dumps({**trial, "objective": objective.strip()}), encoding="utf-8")
            pending.replace(trial_path)
        launch()
        return
    mode = {"pause": "paused", "resume": "running", "stop": "stopped"}[name]
    pending = ROOT / "control.executive.tmp"
    pending.write_text(mode, encoding="utf-8")
    pending.replace(ROOT / "control.txt")
    if name == "resume" and not supervisor_alive():
        launch()


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, data, content_type="application/json"):
        output = (json.dumps(data) if content_type == "application/json" else data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", content_type + "; charset=utf-8")
        self.send_header("Content-Length", str(len(output)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(output)

    def do_GET(self):
        if self.headers.get("Host") != HOST:
            return self.reply(403, {"error": "Loopback only."})
        if self.path == "/":
            return self.reply(200, PAGE.replace("@TOKEN@", TOKEN), "text/html")
        if self.path == "/status":
            try:
                return self.reply(200, status())
            except (OSError, subprocess.SubprocessError, ValueError, KeyError):
                return self.reply(503, {"error": "Shift status is unavailable."})
        return self.reply(404, {"error": "Unknown route."})

    def do_POST(self):
        if (self.headers.get("Host") != HOST or self.headers.get("Origin") != ORIGIN
                or not secrets.compare_digest(self.headers.get("X-Shift-Token", ""), TOKEN)):
            return self.reply(403, {"error": "This request did not originate from the executive interface."})
        if not self.path.startswith("/action/"):
            return self.reply(404, {"error": "Unknown route."})
        try:
            name = self.path.removeprefix("/action/")
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 <= length <= 2048 or (length and name != "start"):
                raise ValueError("Invalid executive control request.")
            action(name, json.loads(self.rfile.read(length)) if length else None)
            return self.reply(202, {"ok": True})
        except ValueError as error:
            return self.reply(409, {"error": str(error)})
        except (OSError, subprocess.SubprocessError):
            return self.reply(503, {"error": "Shift control is unavailable."})


def cli():
    parser = argparse.ArgumentParser(description="AN-ATOMIZED workforce terminal interface")
    parser.add_argument("command", nargs="?", choices=["serve", "status", "submit", "pause", "resume", "stop", "recover"],
                        default="serve")
    parser.add_argument("objective", nargs="?")
    parser.add_argument("--minutes", type=int, choices=[30, 60, 480], default=480)
    parser.add_argument("--supervise", action="store_true")
    args = parser.parse_args()
    if args.supervise:
        with runtime_lock(ROOT / "executive.supervisor.lock") as acquired:
            if not acquired:
                raise SystemExit("This shift already has a supervisor.")
            runpy.run_path(str(ROOT / "supervise.py"), run_name="__main__")
        return
    if args.command == "serve":
        print(f"Executive controls: http://127.0.0.1:{PORT}", flush=True)
        HTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
        return
    if args.command == "status":
        try:
            print(json.dumps(status(), indent=2, ensure_ascii=False))
        except Exception as error:
            print(json.dumps({"state": "unavailable", "error": str(error)[:300], "runtime": str(ROOT)}, indent=2))
            raise SystemExit(1)
        return
    if args.command == "recover":
        result = subprocess.run([sys.executable, "-B", str(WORKFLOW), "recover"], env=ENV,
                                capture_output=True, text=True, encoding="utf-8", timeout=60, check=False)
        sys.stdout.write(result.stdout)
        if result.returncode:
            sys.stderr.write(result.stderr)
        raise SystemExit(result.returncode)
    if args.command == "submit":
        objective = (args.objective or os.environ.get("ANATOMIZED_EXECUTIVE_OBJECTIVE", "")).strip()
        if not 10 <= len(objective) <= 360:
            raise SystemExit("Provide a bounded objective of 10 to 360 characters.")
        trial_path = ROOT / "trial.json"
        if not trial_path.is_file():
            raise SystemExit("trial.json is required in the workforce runtime directory.")
        trial = json.loads(trial_path.read_text(encoding="utf-8"))
        assignments(objective, Path("unused"), Path("unused"))
        trial["objective"] = objective
        trial["deadline"] = time.time() + args.minutes * 60
        pending = ROOT / "trial.executive.tmp"
        pending.write_text(json.dumps(trial), encoding="utf-8")
        pending.replace(trial_path)
        # Reset job/control for a fresh submission if previous run is terminal.
        current = subprocess.run([sys.executable, "-B", str(WORKFLOW), "status"], env=ENV,
                                 capture_output=True, text=True, encoding="utf-8", timeout=10, check=False)
        if current.returncode == 0:
            value = json.loads(current.stdout)
            result = value.get("result") or {}
            terminal = result.get("outcome") in {"completed", "blocked"} and not value.get("next")
            if terminal or not value.get("id"):
                for name in ("job.json", "control.txt"):
                    p = ROOT / name
                    if p.exists():
                        p.unlink()
        launch()
        print(json.dumps({"submitted": objective, "minutes": args.minutes, "runtime": str(ROOT)}))
        return
    # pause/resume/stop
    mode = {"pause": "paused", "resume": "running", "stop": "stopped"}[args.command]
    save_control = ROOT / "control.txt"
    pending = ROOT / "control.executive.tmp"
    pending.write_text(mode, encoding="utf-8")
    pending.replace(save_control)
    if args.command == "resume" and not supervisor_alive():
        launch()
    print(json.dumps({"action": args.command, "mode": mode}))


if __name__ == "__main__":
    import argparse
    cli()
