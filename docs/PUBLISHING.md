# Publishing Guide

Use these steps to publish `us-avaliator` as a clean public GitHub repository.

## 1. Final Local Review

From the `us-avaliator` folder:

```bash
python -m http.server 8080
```

Open `http://localhost:8080/` and verify:

- Example selection works.
- Story editing works.
- `Generate scenarios` renders all four agents.
- `Copy Gherkin` copies the generated BDD output.
- No external API request is required.

## 2. Sanitization Check

Read `docs/SANITIZATION.md` and run the suggested searches. Confirm:

- No secrets.
- No private names.
- No copied private User Stories.
- No production URLs.
- No client-specific data.

## 3. Create a Fresh Repository

Recommended repository name:

```text
us-avaliator
```

Suggested visibility:

```text
Public
```

Suggested description:

```text
Offline multi-agent QA demo that evaluates fictional User Stories and generates Gherkin scenarios.
```

Suggested topics:

```text
qa sdet bdd gherkin user-stories ai-agents offline-demo javascript
```

## 4. Initialize and Push

Run these commands only inside the copied `us-avaliator` folder:

```bash
git init
git add .
git commit -m "Initial public boilerplate"
git branch -M main
git remote add origin https://github.com/<your-user>/us-avaliator.git
git push -u origin main
```

## 5. Optional GitHub Pages

Because this is a static app, GitHub Pages can serve it directly:

1. Go to repository settings.
2. Open Pages.
3. Select the `main` branch and root folder.
4. Save and wait for the Pages URL.

## 6. Future Improvements

- Add Playwright smoke tests.
- Add a JSON export for generated analysis.
- Add tags for risk areas in the Gherkin output.
- Add an optional real LLM adapter behind an explicit environment flag.
