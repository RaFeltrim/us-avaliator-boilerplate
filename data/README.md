# data/ — mock data

`user-stories.json` contains **fictional example (mock) data** for the
offline demo only. It is not real customer, production, or personal
data, and no entry describes a real system or person.

Schema (validated by `tests/test_user_stories_schema.py`): a JSON list
of objects, each with non-empty string fields `id` (unique), `title`,
`domain`, and `story`; `story` includes an `Acceptance Criteria:`
section.
