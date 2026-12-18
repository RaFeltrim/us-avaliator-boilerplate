"""Schema check for the mock data in data/user-stories.json.

Stdlib only (no paid/external dependency):
    python -m unittest discover -s tests -v
"""
import json
import unittest
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data" / "user-stories.json"
REQUIRED = ("id", "title", "domain", "story")


class UserStoriesSchemaTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.stories = json.loads(DATA.read_text(encoding="utf-8"))

    def test_is_non_empty_list(self):
        self.assertIsInstance(self.stories, list)
        self.assertGreater(len(self.stories), 0)

    def test_required_string_fields(self):
        for story in self.stories:
            self.assertIsInstance(story, dict)
            for field in REQUIRED:
                self.assertIn(field, story)
                self.assertIsInstance(story[field], str)
                self.assertTrue(story[field].strip(), f"empty {field}")

    def test_ids_are_unique(self):
        ids = [s["id"] for s in self.stories]
        self.assertEqual(len(ids), len(set(ids)))

    def test_story_has_acceptance_criteria(self):
        for story in self.stories:
            self.assertIn("Acceptance Criteria:", story["story"])


if __name__ == "__main__":
    unittest.main()
