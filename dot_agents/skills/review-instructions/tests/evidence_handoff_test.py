import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import unittest


SCRIPT = Path(__file__).resolve().parents[1] / "scripts/evidence_handoff.py"


class EvidenceHandoffTest(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name).resolve()
        for name in ("request", "failure", "criteria", "old", "candidate", "input", "old-output", "new-output"):
            (self.root / name).write_text(name + "\n")
        (self.root / "current").write_bytes((self.root / "candidate").read_bytes())
        self.manifest = {
            "kind": "repair",
            "request": "request",
            "original_failure": "failure",
            "criteria": {"path": "criteria", "sha256": self.digest("criteria")},
            "baseline": {"path": "old", "sha256": self.digest("old")},
            "candidate": {"path": "candidate", "sha256": self.digest("candidate")},
            "targets": ["model-a"],
            "runs": [{"target": "model-a", "harness": "recorded harness", "input": "input",
                      "baseline_output": "old-output", "candidate_output": "new-output"}],
        }

    def digest(self, name):
        return hashlib.sha256((self.root / name).read_bytes()).hexdigest()

    def make_removal(self):
        for name in ("control", "spread"):
            (self.root / name).write_text(name + "\n")
        self.manifest["kind"] = "removal"
        del self.manifest["original_failure"]
        self.manifest["governed"] = ["cache-removed", "commit-names-rejected"]
        self.manifest["runs"][0].update(positive_control="control", spread="spread")

    def make_taste(self):
        for name in ("spread", "significance"):
            (self.root / name).write_text(name + "\n")
        self.manifest["kind"] = "taste"
        del self.manifest["original_failure"]
        self.manifest["governed"] = ["no-trigger-rules", "fakes-over-mocks"]
        self.manifest["runs"][0].update(spread="spread", significance="significance")

    def run_handoff(self):
        path = self.root / "evidence.json"
        path.write_text(json.dumps(self.manifest))

        return subprocess.run(["python3", str(SCRIPT), str(path), str(self.root / "current")],
                              text=True, capture_output=True)

    def test_emits_the_required_repair_evidence_without_claiming_a_pass(self):
        result = self.run_handoff()

        self.assertEqual(result.returncode, 0, result.stderr)
        required = ("request", "failure", "criteria", "old", "candidate", "current", "input",
                    "old-output", "new-output", "evidence.json")
        words = {word.rstrip(".,") for word in result.stdout.split()}
        self.assertEqual({name for name in required if str(self.root / name) not in words}, set())
        self.assertIn("does not establish a behavioral pass", result.stdout)

    def test_accepts_an_explicit_new_convention_without_an_original_failure(self):
        self.manifest["kind"] = "convention"
        del self.manifest["original_failure"]

        result = self.run_handoff()

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("new convention", result.stdout)

    def test_emits_a_removal_with_its_governed_outcomes_control_and_spread(self):
        self.make_removal()

        result = self.run_handoff()

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn(str(self.root / "control"), result.stdout)
        self.assertIn(str(self.root / "spread"), result.stdout)
        self.assertIn("cache-removed, commit-names-rejected", result.stdout)
        self.assertIn("exceeds the recorded spread", result.stdout)

    def test_rejects_a_removal_run_without_its_positive_control(self):
        self.make_removal()
        del self.manifest["runs"][0]["positive_control"]

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("positive_control", result.stderr)

    def test_rejects_a_removal_run_without_its_spread(self):
        self.make_removal()
        del self.manifest["runs"][0]["spread"]

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("spread", result.stderr)

    def test_rejects_a_removal_that_names_no_governed_outcome(self):
        self.make_removal()
        self.manifest["governed"] = []

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("governed", result.stderr)

    def test_rejects_a_removal_that_names_a_governed_outcome_twice(self):
        self.make_removal()
        self.manifest["governed"] = ["cache-removed", "cache-removed"]

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("governed", result.stderr)

    def test_emits_a_taste_change_with_its_graded_taste_spread_and_significance(self):
        self.make_taste()

        result = self.run_handoff()

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn(str(self.root / "spread"), result.stdout)
        self.assertIn(str(self.root / "significance"), result.stdout)
        self.assertIn("no-trigger-rules, fakes-over-mocks", result.stdout)
        self.assertIn("p < 0.05", result.stdout)
        self.assertIn("A tie or a loss keeps the baseline", result.stdout)

    def test_rejects_a_taste_run_without_its_significance(self):
        self.make_taste()
        del self.manifest["runs"][0]["significance"]

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("significance", result.stderr)

    def test_rejects_a_taste_run_without_its_spread(self):
        self.make_taste()
        del self.manifest["runs"][0]["spread"]

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("spread", result.stderr)

    def test_rejects_a_taste_change_that_names_no_graded_taste(self):
        self.make_taste()
        self.manifest["governed"] = []

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("Unverified: governed", result.stderr)

    def test_rejects_a_repair_without_its_original_failure(self):
        del self.manifest["original_failure"]

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("original_failure", result.stderr)
        self.assertEqual(result.stdout, "")

    def test_rejects_outputs_missing_for_a_named_target(self):
        self.manifest["targets"].append("model-b")

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("model-b", result.stderr)

    def test_rejects_an_untested_candidate_edit(self):
        (self.root / "candidate").write_text("different instructions\n")

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("candidate", result.stderr)

    def test_rejects_current_instructions_changed_after_the_trial(self):
        (self.root / "current").write_text("an untested revision\n")

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("current instructions", result.stderr)

    def test_rejects_criteria_changed_after_the_trial(self):
        (self.root / "criteria").write_text("relaxed acceptance\n")

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("criteria", result.stderr)

    def test_rejects_an_empty_recorded_input(self):
        (self.root / "input").write_text("")

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("input", result.stderr)

    def test_rejects_a_missing_raw_output(self):
        (self.root / "old-output").unlink()

        result = self.run_handoff()

        self.assertEqual(result.returncode, 1)
        self.assertIn("baseline_output", result.stderr)


if __name__ == "__main__":
    unittest.main()
