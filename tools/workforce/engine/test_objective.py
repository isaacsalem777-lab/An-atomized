from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from muscular_objective import assignments
from objective import decompose


class ObjectiveTests(unittest.TestCase):
    def test_muscular_objective_yields_more_than_two_independently_bounded_tasks(self):
        tasks = assignments("Improve muscular lesson accessibility and persistence", Path("guard"), Path("scope"),
                            trusted=True)
        self.assertEqual(len(tasks), 5)
        self.assertEqual(len({task["title"] for task in tasks}), len(tasks))
        self.assertTrue(all(task["preflight"] == task["verification"][0] for task in tasks))
        self.assertTrue(all("--workers=1" in task["verification"][-1] for task in tasks if len(task["verification"]) > 1))
        self.assertEqual([len(task.get("trusted_regions", [])) for task in tasks], [1, 2, 1, 1, 0])

    def test_focused_objective_selects_only_the_matching_work(self):
        tasks = assignments("Improve the accessibility of anatomy sources", Path("guard"), Path("scope"))
        self.assertEqual([task["file"] for task in tasks], ["src/components/MuscularFactPanel.tsx"])

    def test_saved_result_objective_requires_unsaved_score_without_mastery(self):
        tasks = assignments(
            "Preserve completed muscular results when saving mastery fails.",
            Path("guard"),
            Path("scope"),
            trusted=True,
            focused=True,
        )
        matching = [task for task in tasks if task["title"] == "Show the completed score after storage failure without granting mastery"]
        self.assertEqual(len(matching), 1)
        task = matching[0]
        self.assertEqual(task["file"], "src/components/MuscularLessonView.tsx")
        self.assertNotIn("trusted_regions", task)
        self.assertTrue(any(
            step[-1].endswith("verify-unsaved-result.cjs")
            for step in task["verification"]
        ))

    def test_replay_label_objective_does_not_route_to_checkpoint_tasks(self):
        engine_root = Path(__file__).resolve().parent
        with TemporaryDirectory() as folder:
            workspace = Path(folder)
            result_view = workspace / "src/components/MuscularLessonView.tsx"
            result_view.parent.mkdir(parents=True)
            result_view.write_text(
                '              <button className="primary-button" type="button" onClick={restart}>Replay lesson</button>\n'
                '            </div>\n',
                encoding="utf-8",
            )
            tasks = assignments(
                "Clarify replay action for unmastered muscular results",
                engine_root / "verify-local-replacement.cjs",
                engine_root / "protected-transformations.json",
                trusted=True,
                focused=True,
                backlog=[engine_root / "muscular-backlog.json"],
                repo_root=workspace,
            )
        self.assertEqual(len(tasks), 1)
        self.assertEqual(tasks[0]["title"], "Clarify replay action for unmastered muscular results")
        self.assertEqual(tasks[0]["key"], "muscular-results-retry-label")

    def test_dependency_is_selected_before_the_dependent(self):
        tasks = decompose("Improve accessibility", [
            {"key": "feature", "topics": ("accessibility",), "after": ("basis",), "task": {"title": "feature"}},
            {"key": "basis", "topics": ("model",), "task": {"title": "basis"}},
        ])
        self.assertEqual(tasks, [{"title": "basis", "depends_on": []}, {"title": "feature", "depends_on": [1]}])

    def test_unknown_scope_and_cycles_are_rejected(self):
        with self.assertRaises(ValueError):
            assignments("Publish private files to production", Path("guard"), Path("scope"))
        with self.assertRaises(ValueError):
            decompose("cycle", [{"key": "cycle", "topics": ("cycle",), "after": ("cycle",), "task": {}}])


if __name__ == "__main__":
    unittest.main()
