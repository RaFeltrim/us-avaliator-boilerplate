# Sanitization Guide

This boilerplate is intended for public release. It must stay generic, fictional, and free of sensitive material.

## Data Policy

- Use only fictional User Stories.
- Do not copy User Stories from employers, clients, private repositories, tickets, chat logs, documents, or academic submissions.
- Do not include real names, private product names, customer names, internal project names, credentials, tokens, endpoints, or production screenshots.
- Keep examples sector-level only, such as education, public service, business operations, or healthcare workflow.

## Current Data Sources

- `data/user-stories.json` contains handcrafted fictional examples.
- `src/main.js` contains one fallback fictional example for direct browser safety.
- The app makes no external requests except loading local static files.

## Pre-Publish Checklist

Run these checks before creating a public repository:

```bash
rg -n "api[_-]?key|secret|token|password|client|customer|internal|private" .
```

Review every match manually. Generic documentation matches can be acceptable, but no actual secret or private reference should remain.

Also search for any sensitive names known to the owner:

```bash
rg -n "replace_with_sensitive_terms_before_publish" .
```

Replace the placeholder above locally with the exact terms that must not appear in the public repository.

## Manual Review

1. Open `data/user-stories.json` and confirm every story is fictional.
2. Open `README.md` and confirm it describes only this demo.
3. Open `.env.example` and confirm it contains no real key.
4. Run the app locally and confirm no network request goes to an external host.
5. Confirm Git history does not include copied private files.

## Expected Result

The public repository should communicate QA, BDD, SDET, and AI-assisted engineering skills without exposing any private or sensitive source material.
