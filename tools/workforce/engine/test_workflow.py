from contextlib import closing
import hashlib
import json
import sqlite3
import struct
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
import time
import unittest
from unittest.mock import patch

from artifacts import artifact_path, validate_artifact
from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.types import Command
from workflow import (Workflow, WorkerUnavailable, implementation_gate_guidance, nearby_source_context,
                      parse_implementation_verdict, next_ready, provider_deadline, request_id,
                      resume_command, runtime_lock, source_patch, source_segments, verify_check_command)


def block(region, text):
    return f"```typescript{region}\n{text}\n```\n"


class SourcePatchTests(unittest.TestCase):
    def setUp(self):
        self.source = "before\nfirst\n\nprotected\nsecond\n\nafter"
        self.segments = source_segments(self.source, [("first", "protected"), ("second", "after")])

    def test_disjoint_replacements_preserve_all_other_bytes(self):
        reply = block(" 2", "new second") + block(" 1", "new first")
        self.assertEqual(source_patch(self.source, self.segments, reply),
                         "before\nnew first\n\nprotected\nnew second\n\nafter")

    def test_repeated_end_anchor_closes_after_the_unique_start(self):
        source = "before\n</>\nowned\n</>\nprotected\n</>"
        segments = source_segments(source, [("owned", "</>")])
        self.assertEqual(source_patch(source, segments, block(" 1", "updated")),
                         "before\n</>\nupdated\n</>\nprotected\n</>")

    def test_single_region_accepts_plain_typescript_fence(self):
        self.assertEqual(source_patch(self.source, self.segments[:1], block("", "new first")),
                         "before\nnew first\n\nprotected\nsecond\n\nafter")

    def test_parses_region_number_on_first_line_of_fence(self):
        self.assertEqual(source_patch(self.source, self.segments, block("", "2:\nnew second")),
                         "before\nfirst\n\nprotected\nnew second\n\nafter")
        with self.assertRaises(ValueError):
            source_patch(self.source, self.segments, block(" 1", "2:\nnew second"))

    def test_rejects_ambiguous_incomplete_and_unowned_replacements(self):
        for reply in ("", block(" 3", "unowned"), block("", "ambiguous"),
                      block(" 1", "a") + block(" 1", "b"), block(" 1", "first"),
                      block(" 1", "x" * 3601), "```typescript 1\nno closing fence"):
            with self.subTest(reply=reply[:60]), self.assertRaises(ValueError):
                source_patch(self.source, self.segments, reply)

    def test_rejects_ambiguous_and_overlapping_source_windows(self):
        for windows in ([("e", "after")], [("first", "after"), ("second", "after")],
                        [("second", "after"), ("first", "protected")]):
            with self.subTest(windows=windows), self.assertRaises(ValueError):
                source_segments(self.source, windows)


class OperationalGuardTests(unittest.TestCase):
    def test_implementation_verdict_requires_one_unambiguous_marker(self):
        self.assertEqual(parse_implementation_verdict("IMPLEMENT: PASS"), "pass")
        self.assertEqual(parse_implementation_verdict("IMPLEMENT: FAIL\nConcrete defect: missing guard"), "fail")
        self.assertIsNone(parse_implementation_verdict("I think pass"))
        self.assertIsNone(parse_implementation_verdict("IMPLEMENT: PASS\nIMPLEMENT: FAIL"))

    def test_nearby_source_context_includes_existing_mastery_declaration(self):
        source = ("x\n" * 20) + "const mastery = isMuscularLessonMastered(progress)\n" + ("y\n" * 20)
        segments = [(source.index("const mastery"), len(source))]
        context = nearby_source_context(source, segments)
        self.assertIn("const mastery =", context)

    def test_replay_gate_uses_existing_mastery_variable(self):
        guidance = implementation_gate_guidance({"key": "muscular-results-retry-label"})
        self.assertIn("mastery", " ".join(guidance))
        self.assertIn("do not introduce", " ".join(guidance).lower())

    def test_resume_command_maps_multiple_pending_interrupt_ids(self):
        class Pending:
            def __init__(self, id):
                self.id = id

        single = resume_command([Pending("single")])
        self.assertTrue(single.resume)
        multiple = resume_command([Pending("interrupt-a"), Pending("interrupt-b")])
        self.assertEqual(multiple.resume, {"interrupt-a": True, "interrupt-b": True})

    def test_runtime_lock_excludes_a_second_worker_and_reopens_after_exit(self):
        with TemporaryDirectory() as directory:
            path = Path(directory) / "process.lock"
            with runtime_lock(path) as acquired:
                self.assertTrue(acquired)
                with runtime_lock(path) as competing:
                    self.assertFalse(competing)
            with runtime_lock(path) as recovered:
                self.assertTrue(recovered)

    def test_finished_runner_slice_replays_from_a_separate_sqlite_copy(self):
        with TemporaryDirectory() as directory:
            runtime = Path(directory)
            job = {"id": "slice-test", "deadline": time.time() + 60, "objective": "Test a portable shift"}
            job_file = runtime / "job.json"
            control = runtime / "control.txt"
            job_file.write_text(json.dumps(job), encoding="utf-8")
            control.write_text("running", encoding="utf-8")
            settings = {"patch_worktree": directory, "allowed_files": [],
                        "implementer": {"session": "write"}, "reviewer": {"session": "review"}}
            thread = {"configurable": {"thread_id": job["id"]}}
            deadline = job["deadline"]

            class SlicedWorkflow(Workflow):
                def plan(self, state):
                    self.control()
                    return {"outcome": "completed"}

            with patch("workflow.JOB", job_file), patch("workflow.CONTROL", control):
                with closing(sqlite3.connect(runtime / "runner-one.sqlite", check_same_thread=False)) as first:
                    first.execute("PRAGMA journal_mode=WAL")
                    flow = SlicedWorkflow(settings, job)
                    flow.slice_deadline = time.monotonic() - 1
                    graph = flow.graph(SqliteSaver(first))
                    graph.invoke({"objective": job["objective"]}, thread, durability="sync")
                    self.assertEqual([item.value for item in graph.get_state(thread).interrupts],
                                     [{"mode": "runner-slice"}])
                    with closing(sqlite3.connect(runtime / "runner-two.sqlite", check_same_thread=False)) as second:
                        first.backup(second)
                        resumed = SlicedWorkflow(settings, job).graph(SqliteSaver(second))
                        output = resumed.invoke(Command(resume=True), thread, durability="sync")
                        self.assertEqual(output["outcome"], "completed")
                        self.assertEqual(output["objective"], job["objective"])
                        self.assertFalse(resumed.get_state(thread).next)
                        self.assertEqual(job["deadline"], deadline)

    def test_copilot_fallback_preserves_identity_context_and_budget(self):
        with TemporaryDirectory() as directory:
            runtime = Path(directory)
            worker = {"session": "writer", "name": "Bot3 GODSEEKER", "agentId": "3",
                      "role": "implementation", "worktree": directory, "memory": "Prior implementation context"}
            flow = Workflow({"patch_worktree": directory, "allowed_files": [], "implementer": worker,
                             "reviewer": {"session": "review"}, "copilot_fallback": True,
                             "ollama_only": True, "local_fallback": "qwen2.5-coder:7b",
                             "opencode_server": "http://127.0.0.1:4410",
                             "increments": [{}]}, {"id": "copilot-test", "deadline": time.time() + 300})
            usage_file = runtime / "copilot-unused-usage.json"

            def completed(args, **kwargs):
                usage_index = args.index("--usage-output-file") + 1
                Path(args[usage_index]).write_text(json.dumps({
                    "aiCreditsStatus": "complete",
                    "totalNanoAiu": 100000000,
                    "currentModel": "mai-code-2-flash",
                }))
                return subprocess.CompletedProcess(args, 0, "COPILOT TURN PASS\n", "")

            with patch("workflow.RUNTIME", runtime), patch("workflow.shutil.which", return_value="copilot.exe"), \
                 patch("workflow.subprocess.run", side_effect=completed):
                reply = flow.ask_copilot("implementer", "patch-1-0", "Make the isolated change.", worker=worker)
            self.assertEqual(reply, "COPILOT TURN PASS")
            budget = json.loads((runtime / "copilot-budget.json").read_text())
            self.assertEqual(budget["spentAic"], 0.1)
            self.assertTrue(budget["noPaidOverage"])
            routing_log = (runtime / "provider-routing.ndjson").read_text()
            self.assertIn('"provider": "copilot"', routing_log)
            self.assertIn("mai-code-2-flash", routing_log)

    def test_copilot_fallback_rejects_usage_over_limit(self):
        with TemporaryDirectory() as directory:
            runtime = Path(directory)
            worker = {"session": "writer", "name": "Bot3 GODSEEKER", "worktree": directory}
            (runtime / "copilot-budget.json").write_text(json.dumps({"spentAic": 30.0}))
            flow = Workflow({"patch_worktree": directory, "allowed_files": [], "implementer": worker,
                             "reviewer": {"session": "review"}, "copilot_fallback": True,
                             "ollama_only": True, "local_fallback": "qwen2.5-coder:7b",
                             "opencode_server": "http://127.0.0.1:4410",
                             "increments": [{}]}, {"id": "copilot-limit-test", "deadline": time.time() + 300})
            with patch("workflow.RUNTIME", runtime):
                with self.assertRaisesRegex(WorkerUnavailable, "included-usage"):
                    flow.ask_copilot("implementer", "patch-1-0", "Should not run.", worker=worker)

    def test_provider_deadline_respects_original_limit_and_extension_cap(self):
        self.assertEqual(provider_deadline({"deadline": 1000}, 2000), 1000)
        job = {"deadline": 1000, "provider_deadline_cap": 40000}
        self.assertEqual(provider_deadline(job, 900), 1000)
        self.assertEqual(provider_deadline(job, 2000), 30800)
        self.assertEqual(provider_deadline(job, 39000), 40000)

    def test_provider_cooldown_prioritizes_local_and_reopens_only_once(self):
        with TemporaryDirectory() as directory:
            runtime = Path(directory)
            (runtime / "opencode-backoff.json").write_text('{"retry_at": 500}', encoding="utf-8")
            flow = Workflow({"patch_worktree": directory, "allowed_files": [],
                             "implementer": {"session": "writer"}, "reviewer": {"session": "review"},
                             "local_fallback": "qwen2.5-coder:14b",
                             "increments": [{"local_eligible": False},
                                            {"depends_on": [], "request_revision": "recovery", "reopen_reason": "prior 429"},
                                            {"depends_on": [1]}]}, {"id": "continuity-test"})
            with patch("workflow.RUNTIME", runtime), patch("workflow.time.time", return_value=100):
                following, scheduling = flow.next_task({}, [], [2], {"2": "prior 429"})
                self.assertEqual(following, 2)
                self.assertEqual(scheduling["reopened_increments"], [2])
                following, scheduling = flow.next_task(scheduling, [], [2], {"2": "prior 429"})
                self.assertEqual(following, 1)
                self.assertEqual(scheduling["parked_increments"], [2])
            self.assertNotEqual(flow.worker_request("implementer", "artifact-2-0", 0),
                                request_id(flow.job, "implementer", "artifact-2-0", 0))

    def test_occupied_primary_is_skipped_and_replay_stays_with_alternate(self):
        with TemporaryDirectory() as directory:
            primary = {"session": "occupied", "name": "Primary"}
            alternate = {"session": "idle", "name": "Alternate"}
            flow = Workflow({"patch_worktree": directory, "allowed_files": [],
                             "implementer": primary, "reviewer": {"session": "review"},
                             "increments": [{"alternates": {"implementer": [alternate]}}]}, {"id": "route-test"})
            def api(method, endpoint):
                if endpoint.endswith("/occupied/inbox"):
                    return [{"id": "unrelated"}]
                return []
            with patch("workflow.RUNTIME", Path(directory)), patch.object(flow, "api", side_effect=api):
                self.assertEqual(flow.select_worker("implementer", "patch-1-0"), alternate)
            with patch("workflow.RUNTIME", Path(directory)), patch.object(flow, "api") as remote:
                self.assertEqual(flow.select_worker("implementer", "patch-1-0"), alternate)
                remote.assert_not_called()

    def test_parking_keeps_dependencies_blocked_but_allows_independent_work(self):
        tasks = [{}, {"depends_on": [1]}, {"depends_on": []}, {"depends_on": [3]}]
        self.assertEqual(next_ready(tasks, [1, 2, 3, 4], [], [1]), 3)
        self.assertEqual(next_ready(tasks, [1, 2, 3, 4], [3], [1]), 4)
        self.assertEqual(next_ready(tasks, [1, 2, 3, 4], [3, 4], [1]), 0)
        self.assertEqual(next_ready(tasks, [2, 3, 4], [], []), 2)

    def test_ollama_only_starts_with_the_local_request_and_accepts_its_reply(self):
        with TemporaryDirectory() as directory:
            worker = {"session": "writer", "name": "Writer", "worktree": directory}
            model = {"providerID": "ollama", "id": "qwen2.5-coder:7b"}
            flow = Workflow({"patch_worktree": directory, "allowed_files": [],
                             "implementer": worker, "reviewer": {"session": "review"},
                             "ollama_only": True, "local_fallback": model["id"],
                             "opencode_server": "http://127.0.0.1:4410",
                             "increments": [{}]}, {"id": "offline-test", "deadline": 500})
            turn = "patch-1-0"
            request = flow.worker_request("implementer", turn, 2)
            dispatched = []
            session = {"model": model, "location": {"directory": directory}}
            reply = {"id": "reply", "type": "assistant", "finish": "stop", "agent": "anatomized-patch", "time": {"created": 100001},
                     "model": model, "content": [{"type": "text", "text": "local reply"}]}

            def api(method, endpoint, body=None):
                if method == "post":
                    self.assertEqual(endpoint, "/api/session/writer/prompt")
                    dispatched.append(body["id"])
                    return {"id": request}
                if endpoint.endswith("/writer"):
                    return session
                if "/message?" in endpoint and dispatched:
                    return [{"id": "idle", "type": "idle", "outcome": "succeeded", "time": {"created": 100002}},
                            reply, {"id": request, "type": "user", "time": {"created": 100000}}]
                return []

            with (patch("workflow.RUNTIME", Path(directory)), patch("workflow.time.time", return_value=100),
                  patch("workflow.time.sleep"), patch("workflow.free_memory", return_value=16 * 2**30),
                  patch.object(flow, "control"), patch.object(flow, "prepare_profile"),
                  patch.object(flow, "api", side_effect=api)):
                self.assertEqual(flow.ask("implementer", turn, "Bounded local task"), "local reply")
            self.assertEqual(dispatched, [request])
            self.assertNotEqual(request, flow.worker_request("implementer", turn, 0))

    def test_ollama_only_refuses_remote_model_before_and_after_profile_setup(self):
        with TemporaryDirectory() as directory:
            worker = {"session": "writer", "name": "Writer", "worktree": directory}
            approved = {"providerID": "ollama", "id": "qwen2.5-coder:7b"}
            remote = {"providerID": "opencode", "id": "big-pickle"}
            flow = Workflow({"patch_worktree": directory, "allowed_files": [],
                             "implementer": worker, "reviewer": {"session": "review"},
                             "ollama_only": True, "local_fallback": approved["id"],
                             "opencode_server": "http://127.0.0.1:4410",
                             "increments": [{}]}, {"id": "offline-test", "deadline": 500})

            for models, error in [([remote], "No verified Ollama model"),
                                  ([approved, remote], "Ollama model changed before dispatch")]:
                with self.subTest(error=error):
                    model_reads = iter(models)

                    def api(method, endpoint, body=None):
                        self.assertEqual(method, "get", f"Unexpected write to {endpoint}")
                        if endpoint.endswith("/writer"):
                            return {"model": next(model_reads), "location": {"directory": directory}}
                        return []

                    with (patch("workflow.RUNTIME", Path(directory)), patch("workflow.time.time", return_value=100),
                          patch("workflow.free_memory", return_value=16 * 2**30),
                          patch.object(flow, "control"), patch.object(flow, "prepare_profile"),
                          patch.object(flow, "api", side_effect=api)):
                        with self.assertRaisesRegex(RuntimeError, error):
                            flow.ask("implementer", "patch-1-0", "Bounded local task")

    def test_ollama_only_requires_an_explicit_loopback_worker_server(self):
        config = {"patch_worktree": Path.cwd(), "allowed_files": [],
                  "implementer": {"session": "writer"}, "reviewer": {"session": "review"},
                  "ollama_only": True, "local_fallback": "qwen2.5-coder:7b", "opencode": "opencode"}
        for address in (None, "https://models.example:4410", "http://127.0.0.1:4410@example.com"):
            with self.subTest(address=address), self.assertRaisesRegex(ValueError, "loopback OpenCode server"):
                Workflow({**config, "opencode_server": address}, {"id": "offline-test"})
        address = "http://127.0.0.1:4410"
        flow = Workflow({**config, "opencode_server": address}, {"id": "offline-test"})
        with patch("workflow.command", return_value='{"data": []}') as run:
            self.assertEqual(flow.api("get", "/api/session/active"), [])
        run.assert_called_once_with(["opencode", "api", "--server", address, "get", "/api/session/active"])


class ArtifactTests(unittest.TestCase):
    def test_artifact_stages_exact_git_blob_and_reconciles_a_replayed_import(self):
        with TemporaryDirectory() as folder:
            repo = Path(folder)

            def git(*args):
                return subprocess.check_output(["git", *args], cwd=repo, stderr=subprocess.PIPE, text=True).strip()

            git("init", "-q")
            git("config", "user.name", "Local test")
            git("config", "user.email", "local-test@example.invalid")
            git("commit", "--allow-empty", "-qm", "fixture base")
            base = git("rev-parse", "HEAD")
            git("switch", "-qc", "fixture-source")
            owned = "docs/report.json"
            (repo / "docs").mkdir()
            data = b'{"findings":["checkpoint sealed"]}'
            (repo / owned).write_bytes(data)
            git("add", owned)
            git("commit", "-qm", "fixture artifact")
            source = git("rev-parse", "HEAD")
            git("switch", "-qc", "fixture-worktree", base)
            digest = hashlib.sha256(data).hexdigest()
            spec = {"kind": "research", "commit": source, "sha256": digest, "required_fields": ["findings"],
                    "evidence": {"file": owned, "commit": source, "sha256": digest, "excerpts": ["checkpoint sealed"]}}
            config = {"patch_worktree": str(repo), "allowed_files": [owned],
                      "implementer": {"session": "writer"}, "reviewer": {"session": "reviewer"},
                      "peer": {"session": "peer"},
                      "increments": [{"artifact": spec, "file": owned, "title": "Stage fixture evidence",
                                      "objective": "Preserve checkpoint evidence", "verification": [["node", "unused.js"]]}]}
            flow = Workflow(config, {"id": "fixture"})
            state = {"base": base, "increment": 1, "correction": 0}
            with patch("workflow.RUNTIME", repo), patch.object(flow, "control"), \
                    patch.object(flow, "ask", return_value="ARTIFACT: PASS"):
                first = flow.import_artifact(state)
                replay = flow.import_artifact(state)
            self.assertEqual(first["commit"], replay["commit"])
            self.assertEqual(git("rev-list", "--count", f'{base}..{first["commit"]}'), "1")
            self.assertEqual(git("diff", "--name-only", base, "HEAD"), owned)
            self.assertEqual((repo / owned).read_bytes(), data)

    def test_only_owned_asset_and_document_formats_are_eligible(self):
        self.assertEqual(artifact_path("docs/m3/report.json", "research"), "docs/m3/report.json")
        for path, kind in (("docs/../package.json", "research"), ("tests/accept.json", "anatomy-data"),
                           ("public/assets/anatomy/a.gltf", "geometry"), ("C:/report.json", "research")):
            with self.subTest(path=path), self.assertRaises(ValueError):
                artifact_path(path, kind)

    def test_research_assertions_and_hash_are_mandatory(self):
        raw = b'{"results":["blocked"],"coverage":{"playable":187}}'
        spec = {"kind": "research", "file": "docs/m3/report.json",
                "sha256": hashlib.sha256(raw).hexdigest(), "required_fields": ["results"],
                "assertions": {"coverage.playable": 187}, "minimum_items": {"results": 1}}
        self.assertEqual(validate_artifact(spec, raw)["results"], 1)
        with self.assertRaises(ValueError):
            validate_artifact(spec, raw + b" ")
        with self.assertRaises(ValueError):
            validate_artifact({**spec, "assertions": {"coverage.playable": 188}}, raw)

    def test_glb_is_self_contained_and_requires_exact_node_names(self):
        def check(uri, names):
            document = {"asset": {"version": "2.0"}, "buffers": [{"byteLength": 4, **uri}],
                        "nodes": [{"mesh": 0, "name": "muscle:right"}],
                        "meshes": [{"primitives": [{"attributes": {"POSITION": 0}}]}]}
            raw = json.dumps(document).encode()
            raw += b" " * (-len(raw) % 4)
            data = (struct.pack("<4sIII4s", b"glTF", 2, 32 + len(raw), len(raw), b"JSON") + raw
                    + struct.pack("<I4s", 4, b"BIN\x00") + bytes(4))
            return validate_artifact({"kind": "geometry", "file": "public/assets/anatomy/model.glb",
                                      "sha256": hashlib.sha256(data).hexdigest(), "nodes": names}, data)

        self.assertEqual(check({}, ["muscle:right"])["binary_bytes"], 4)
        with self.assertRaises(ValueError):
            check({"uri": "https://example.org/model"}, ["muscle:right"])
        with self.assertRaises(ValueError):
            check({}, ["muscle:left"])

    def test_request_identity_is_stable_and_attempts_are_distinct(self):
        job = {"id": "example-job"}
        first = request_id(job, "implementer", "patch-1-0", 0)
        self.assertEqual(first, request_id(dict(job), "implementer", "patch-1-0", 0))
        self.assertNotEqual(first, request_id(job, "implementer", "patch-1-0", 2))
        self.assertNotEqual(first, request_id(job, "peer", "patch-1-0", 0))
        self.assertNotEqual(first, request_id(job, "implementer", "patch-1-1", 0))

    def test_playwright_is_capped_at_one_worker(self):
        command = ["node", "node_modules/@playwright/test/cli.js", "test"]
        verify_check_command(command + ["--workers=1"], True, set())
        for options in ([], ["--workers=2"], ["--workers=1", "-j2"]):
            with self.subTest(options=options), self.assertRaises(ValueError):
                verify_check_command(command + options, True, set())

    def test_legacy_check_cannot_execute_unowned_verifier(self):
        with self.assertRaises(ValueError):
            verify_check_command(["node", "unowned"], False, {"owned"})


class ReplenishmentTests(unittest.TestCase):
    def test_try_replenish_appends_valid_tasks_and_persists_settings(self):
        with TemporaryDirectory() as directory:
            runtime = Path(directory) / "runtime"
            runtime.mkdir()
            repo = Path(directory) / "repo"
            repo.mkdir()
            (repo / "src").mkdir()
            (repo / "src" / "a.ts").write_text("export const a = 1\n", encoding="utf-8")
            config = {
                "patch_worktree": str(repo), "allowed_files": ["src/a.ts"],
                "implementer": {"session": "writer"}, "reviewer": {"session": "reviewer"},
                "replenish_command": [sys.executable, "-c",
                                      "import json,sys; json.dump([{\"file\":\"src/a.ts\",\"title\":\"Add b\",\"objective\":\"Add b\",\"source_windows\":[[\"export const a = 1\",\"export const a = 1\"]],\"preflight\":[\"node\",\"-e\",\"process.exit(0)\"],\"verification\":[[\"node\",\"-e\",\"process.exit(0)\"]]}], sys.stdout)"],
                "increments": [{"file": "src/a.ts", "title": "Done", "objective": "done", "source_windows": [["x", "y"]]}],
            }
            job = {"id": "replenish-test", "deadline": time.time() + 3600, "objective": "muscular"}
            flow = Workflow(config, job)
            with patch("workflow.RUNTIME", runtime):
                result = flow.try_replenish({}, [1], [1], [], {})
            self.assertIsNotNone(result)
            self.assertEqual(result["outcome"], "continue")
            self.assertEqual(result["increment"], 2)
            self.assertEqual(len(flow.config["increments"]), 2)
            saved = json.loads((runtime / "settings-replenish-test.json").read_text(encoding="utf-8"))
            self.assertEqual(len(saved["increments"]), 2)

    def test_try_replenish_filters_duplicates_and_out_of_scope(self):
        with TemporaryDirectory() as directory:
            runtime = Path(directory) / "runtime"
            runtime.mkdir()
            repo = Path(directory) / "repo"
            repo.mkdir()
            (repo / "src").mkdir()
            (repo / "src" / "a.ts").write_text("export const a = 1\n", encoding="utf-8")
            config = {
                "patch_worktree": str(repo), "allowed_files": ["src/a.ts"],
                "implementer": {"session": "writer"}, "reviewer": {"session": "reviewer"},
                "replenish_command": [sys.executable, "-c",
                                      "import json,sys; json.dump(["
                                      "{\"file\":\"src/a.ts\",\"title\":\"Done\",\"objective\":\"done\",\"source_windows\":[[\"x\",\"y\"]],\"preflight\":[\"node\",\"-e\",\"process.exit(0)\"],\"verification\":[[\"node\",\"-e\",\"process.exit(0)\"]]},"
                                      "{\"file\":\"package.json\",\"title\":\"Bad\",\"objective\":\"bad\",\"source_windows\":[[\"a\",\"b\"]],\"preflight\":[\"node\",\"-e\",\"process.exit(0)\"],\"verification\":[[\"node\",\"-e\",\"process.exit(0)\"]]}"
                                      "], sys.stdout)"],
                "increments": [{"file": "src/a.ts", "title": "Done", "objective": "done", "source_windows": [["x", "y"]]}],
            }
            job = {"id": "replenish-filter", "deadline": time.time() + 3600, "objective": "muscular"}
            flow = Workflow(config, job)
            with patch("workflow.RUNTIME", runtime):
                result = flow.try_replenish({}, [1], [1], [], {})
            self.assertIsNone(result)
            self.assertEqual(len(flow.config["increments"]), 1)

    def test_integrate_continues_when_replenishment_adds_work(self):
        with TemporaryDirectory() as directory:
            runtime = Path(directory) / "runtime"
            runtime.mkdir()
            repo = Path(directory) / "repo"
            repo.mkdir()
            config = {
                "patch_worktree": str(repo), "allowed_files": ["src/a.ts"],
                "implementer": {"session": "writer"}, "reviewer": {"session": "reviewer"},
                "verification": [["node", "-e", "process.exit(0)"]],
                "replenish_command": ["unused"],
                "increments": [{"file": "src/a.ts", "title": "Done", "objective": "done", "source_windows": [["x", "y"]]}],
            }
            job = {"id": "replenish-continue", "deadline": time.time() + 3600, "objective": "muscular"}
            flow = Workflow(config, job)
            state = {
                "base": "base", "increment": 1, "commit": "head", "integrated": [],
                "accepted_increments": [], "planned_increments": [1],
                "parked_increments": [], "parked_reasons": {}, "next_step": "",
            }
            replenished = {"outcome": "continue", "increment": 2, "planned_increments": [1, 2],
                           "parked_increments": [], "parked_reasons": {}, "reopened_increments": [],
                           "correction": 0, "commit": "", "rejected_commit": "", "next_step": ""}

            def git(*args):
                if args[:2] == ("rev-parse", "HEAD"):
                    return "head"
                if args[:2] == ("status", "--porcelain"):
                    return ""
                if args[:2] == ("rev-parse", "--verify"):
                    return "base"
                if args[0] == "update-ref":
                    return ""
                return ""

            with (patch.object(flow, "control"), patch.object(flow, "git", side_effect=git),
                  patch("workflow.verify_check_command"), patch("workflow.command", return_value="ok"),
                  patch.object(flow, "next_task", return_value=(0, {"parked_increments": [], "parked_reasons": {}, "reopened_increments": []})),
                  patch.object(flow, "try_replenish", return_value=replenished)):
                result = flow.integrate(state)
            self.assertEqual(result["outcome"], "continue")
            self.assertEqual(result["increment"], 2)
            self.assertEqual(result["accepted_increments"], [1])


if __name__ == "__main__":
    unittest.main()
