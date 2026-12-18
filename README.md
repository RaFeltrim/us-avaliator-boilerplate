> **Status (2026-12-17):** demo/boilerplate offline de portfólio. **Mock:** os "agentes" são funções locais determinísticas (mock, sem LLM) e os exemplos são fictícios — sem chamadas reais de API, sem dados de cliente. Licença MIT já existente.

# us-avaliator

Offline multi-agent demo for evaluating fictional User Stories and generating Gherkin scenarios.

This boilerplate is designed as a public portfolio asset for Rafael Feltrim, positioned as a QA Pleno/SDET and AI-Augmented Engineer. It demonstrates how AI-style agent workflows can support requirements analysis without sending any data to external services.

## Problem

User Stories often reach QA with unclear actors, weak acceptance criteria, missing risk analysis, or no direct path to executable BDD scenarios. `us-avaliator` turns that review process into a compact, visible pipeline:

1. Parse the story structure.
2. Map QA risks.
3. Draft Gherkin.
4. Review quality and suggest next actions.

## Demo

The app runs fully offline in the browser after the static files are served locally.

```bash
python -m http.server 8080
```

Then open:

```text
http://localhost:8080/PROFISSIONAL_RAFEL_2026/06_boilerplates_forma_a/us-avaliator/
```

If you run the command from inside this folder, open:

```text
http://localhost:8080/
```

## Tests

Stdlib-only schema check for the mock data in `data/user-stories.json`
(see `data/README.md` — fictional examples, not real data):

```bash
python -m unittest discover -s tests -v
```

CI workflow (`.github/workflows/ci.yml`, same test on push/PR) is pending
application via the logged-in browser — the connector lacks workflows
permission (403).

## Stack

- Static HTML, CSS, and JavaScript.
- No build step.
- No package manager required.
- No real API calls.
- Fictional examples loaded from `data/user-stories.json`.

## Agent Pipeline

### Agent 1: Story Parser

Extracts:

- Actor
- Goal
- Benefit
- Acceptance criteria

### Agent 2: Risk Analyst

Maps deterministic QA risks across:

- Auth
- Edge cases
- Accessibility
- Data validation
- Performance

### Agent 3: Gherkin Writer

Generates a `Feature` block and scenarios using Given/When/Then. The output is intentionally simple, readable, and ready for manual refinement before automation.

### Agent 4: Quality Reviewer

Assigns a score and suggests improvements based on story completeness, acceptance criteria coverage, risk signals, and BDD readiness.

## QA Decisions

- The workflow is deterministic so the same input produces the same output.
- The UI exposes every stage, making the reasoning inspectable.
- Risk categories are explicit because QA review should not stop at happy paths.
- Generated Gherkin is treated as a draft, not an authoritative test suite.
- Accessibility feedback is included by default in generated scenarios.

## Privacy and Offline Use

This project uses only fictional data. It does not contain customer data, production stories, private repository content, credentials, or telemetry.

The `.env.example` file documents a possible future integration with a real Claude API, but the current demo does not use environment variables and does not call any external API.

See `docs/SANITIZATION.md` before publishing.

## Project Structure

```text
us-avaliator/
  index.html
  src/
    main.js
    styles.css
  data/
    README.md
    user-stories.json
  tests/
    test_user_stories_schema.py
  .github/workflows/
    ci.yml
  docs/
    PUBLISHING.md
    SANITIZATION.md
  .env.example
  README.md
```

## Public Repository Positioning

Suggested description:

```text
Offline multi-agent QA demo that evaluates fictional User Stories and generates Gherkin scenarios.
```

Suggested topics:

```text
qa sdet bdd gherkin user-stories ai-agents offline-demo javascript
```

## Limitations

- The "agents" are deterministic local functions, not autonomous LLM agents.
- The parser expects the common "As a..., I want..., so that..." format.
- The score is a heuristic intended for portfolio demonstration and QA conversation.
- Real project usage would require domain-specific prompts, review rules, test data strategy, and human approval.
