from pathlib import Path
import tempfile
import unittest

from objective import decompose
from muscular_objective import assignments, derive_goals, specialization_for
from agent_memory import record, recall, context


class AutonomousDecompositionTests(unittest.TestCase):
    def test_goal_selects_task_without_topic_keyword(self):
        # "restore-clock" has no topic word in this objective, but naming the goal
        # key explicitly must still include it and its prerequisites.
        tasks = decompose("Do the thing", [
            {"key": "restore-clock", "topics": ("persistence",), "task": {"title": "Clock"}},
        ], goal=["restore-clock"])
        self.assertEqual([t["title"] for t in tasks], ["Clock"])

    def test_derived_goal_matches_objective_text_beyond_keywords(self):
        catalog = [
            {"key": "restore-clock", "topics": ("persistence",), "task": {"title": "Restore the clock exactly"}},
        ]
        # Objective shares no curated topic word but shares "clock" with the title.
        goals = derive_goals("Please fix the clock", catalog)
        self.assertIn("restore-clock", goals)

    def test_specialization_tags_tasks(self):
        tasks = assignments("Improve muscular checkpoint persistence", Path("guard"), Path("scope"), trusted=True)
        self.assertTrue(all("specialization" in t for t in tasks))
        self.assertEqual(specialization_for("restore-clock"), "persistence")
        self.assertEqual(specialization_for("fact-sources"), "accessibility")

    def test_unknown_goal_is_rejected(self):
        with self.assertRaises(ValueError):
            decompose("x", [{"key": "a", "topics": ("a",), "task": {}}], goal=["missing"])


class AgentMemoryTests(unittest.TestCase):
    def test_memory_survives_and_replays(self):
        with tempfile.TemporaryDirectory() as root:
            record(root, "3", {"turn": "patch-1-0", "model": "qwen2.5-coder:7b", "role": "implementer",
                               "objective": "o", "text": "did a thing"})
            record(root, "3", {"turn": "patch-1-1", "model": "qwen2.5-coder:14b", "role": "implementer",
                               "objective": "o", "text": "did another"})
            self.assertEqual(len(recall(root, "3")), 2)
            block = context(root, "3")
            self.assertIn("did a thing", block)
            self.assertIn("did another", block)

    def test_context_empty_for_unknown_agent(self):
        with tempfile.TemporaryDirectory() as root:
            self.assertEqual(context(root, "nope"), "")

    def test_synthesize_unfamiliar_objective_produces_actionable_task(self):
        from synthesize import synthesize
        files = ["src/components/MuscularFactPanel.tsx", "src/data/anatomy.ts"]
        tasks = synthesize("Improve the accessibility of the fact panel", "guard", "scope", files)
        self.assertEqual(len(tasks), 1)
        task = tasks[0]["task"]
        self.assertTrue(task["synthesized"])
        self.assertEqual(task["file"], "src/components/MuscularFactPanel.tsx")
        self.assertIn("Steps:", task["objective"])
        self.assertTrue(task["verification"])
        self.assertEqual(task["specialization"], "synthesized")

    def test_synthesize_out_of_scope_returns_empty(self):
        from synthesize import synthesize
        self.assertEqual(synthesize("Do something unrelated", "g", "c", []), [])

    def test_unfamiliar_objective_decomposes_via_assignments(self):
        tasks = assignments("Clarify the onboarding copy for new learners", Path("guard"), Path("scope"), allowed_files=["src/components/MuscularFactPanel.tsx"], repo_root=r"checkout/ Workforce\workspaces\an-atomized")
        self.assertTrue(any(t.get("synthesized") for t in tasks))

if __name__ == "__main__":
    unittest.main()
