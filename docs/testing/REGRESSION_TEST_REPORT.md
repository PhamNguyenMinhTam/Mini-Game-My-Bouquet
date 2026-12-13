# Regression test report

## Baseline

- Frontend tests: 5 passed before the refactor.
- Backend tests: could not start before dependency installation because `express` was not installed in the workspace.

## Refactored checks

The frontend test suite verifies all 3,125 letter mappings, 25 sprite definitions, answer/bouquet calculations, save normalization, local-date behavior, matching deployment-local flower data, and storage normalization.

The backend HTTP suite covers the existing root, hello, health, flower, and letter endpoints; valid/invalid letter combinations; CORS; unknown paths; and the frontend fetch wrapper.

## Results

- Frontend tests: 7 passed, 0 failed.
- Backend tests: 1 passed, 0 failed. The test starts an ephemeral HTTP server and checks the existing endpoint contracts.
- Frontend production build: passed with `VITE_API_URL` set to a valid example origin for build validation; no deployment was performed.
- Browser startup: the development page rendered after the component extraction fix. Full click-through gameplay was not completed in the browser session.
- `git diff --check`: passed.

Dependency installation reported npm audit advisories (2 high for frontend dependencies; 1 high and 1 moderate for backend dependencies). Dependency versions were not changed as part of this structural refactor.
